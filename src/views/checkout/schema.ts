import { z } from 'zod';

import type { PaymentMethod } from '@app-types';

export type CheckoutForm = {
  name: string;
  email: string;
  phone: string;
  address: string;
  zip: string;
  city: string;
  country: string;
  payment: PaymentMethod;
  number: string;
  pin: string;
};

export type CheckoutMessages = Record<'required' | 'email' | 'phone' | 'number' | 'pin', string>;

/** The same limits the database checks. The e-Money fields are checked here and go no further. */
export function checkoutSchema(messages: CheckoutMessages) {
  const text = (max: number) => z.string().trim().min(1, messages.required).max(max);

  return z
    .object({
      name: text(100),
      email: text(254).pipe(z.email(messages.email)),
      phone: text(30).regex(/^\+?[\d\s().-]{5,}$/, messages.phone),
      address: text(200),
      zip: text(12),
      city: text(100),
      country: text(100),
      payment: z.enum(['e-money', 'cash']),
      number: z.string().trim(),
      pin: z.string().trim(),
    })
    .superRefine(({ payment, number, pin }, context) => {
      if (payment !== 'e-money') return;
      const check = (path: 'number' | 'pin', value: string, digits: RegExp) => {
        if (!value) context.addIssue({ code: 'custom', path: [path], message: messages.required });
        else if (!digits.test(value)) context.addIssue({ code: 'custom', path: [path], message: messages[path] });
      };
      check('number', number, /^\d{9}$/);
      check('pin', pin, /^\d{4}$/);
    });
}
