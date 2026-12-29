import { z } from 'zod';

import type { DeliveryMethod, PaymentMethod } from '@app-types';

export type CheckoutForm = {
  name: string;
  email: string;
  phone: string;
  method: DeliveryMethod;
  address: string;
  zip: string;
  city: string;
  country: string;
  wrap: boolean;
  note: string;
  payment: PaymentMethod;
  number: string;
  pin: string;
};

/** The fields that are typed into, as `CheckoutField` draws them. */
export type CheckoutText = Exclude<keyof CheckoutForm, 'method' | 'wrap' | 'payment'>;

export type CheckoutMessages = Record<'required' | 'email' | 'phone' | 'number' | 'pin', string>;

/** Where an order waits when it is collected; the order keeps it as its address. */
export const SHOWROOM = { address: '1137 Williams Avenue', zip: '10001', city: 'New York', country: 'United States' } as const;
const ADDRESS = ['address', 'zip', 'city', 'country'] as const;

/** The same limits the database checks. The e-Money fields are checked here and go no further. */
export function checkoutSchema(messages: CheckoutMessages) {
  const text = (max: number) => z.string().trim().min(1, messages.required).max(max);

  return z
    .object({
      name: text(100),
      email: text(254).pipe(z.email(messages.email)),
      phone: text(30).regex(/^\+?[\d\s().-]{5,}$/, messages.phone),
      method: z.enum(['standard', 'express', 'collect']),
      address: z.string().trim().max(200),
      zip: z.string().trim().max(12),
      city: z.string().trim().max(100),
      country: z.string().trim().max(100),
      wrap: z.boolean(),
      note: z.string().trim().max(200),
      payment: z.enum(['e-money', 'cash']),
      number: z.string().trim(),
      pin: z.string().trim(),
    })
    .superRefine((form, context) => {
      if (form.method === 'collect') return;
      for (const path of ADDRESS) if (!form[path]) context.addIssue({ code: 'custom', path: [path], message: messages.required });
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
