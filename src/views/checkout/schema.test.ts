import { describe, expect, it } from 'vite-plus/test';

import { checkoutSchema } from './schema';

const messages = { required: 'required', email: 'email', phone: 'phone', number: 'number', pin: 'pin' };
const order = {
  name: 'Alexei Ward',
  email: 'alexei@mail.com',
  phone: '+1 202-555-0136',
  method: 'standard',
  wrap: false,
  note: '',
  address: '1137 Williams Avenue',
  zip: '10001',
  city: 'New York',
  country: 'United States',
  payment: 'e-money',
  number: '238521993',
  pin: '6891',
};
const problems = (change: object) =>
  checkoutSchema(messages)
    .safeParse({ ...order, ...change })
    .error?.issues.map((issue) => `${String(issue.path[0])}:${issue.message}`) ?? [];

describe('the checkout form', () => {
  it("takes the design's example", () => expect(problems({})).toEqual([]));
  it.each([
    [{ name: '  ' }, ['name:required']],
    [{ email: 'alexei@mail' }, ['email:email']],
    [{ phone: 'call me' }, ['phone:phone']],
    [{ number: '', pin: '12' }, ['number:required', 'pin:pin']],
  ])('refuses %j', (change, expected) => expect(problems(change)).toEqual(expected));
  it('asks where to send it, unless it is collected', () => {
    expect(problems({ address: '', city: ' ' })).toEqual(['address:required', 'city:required']);
    expect(problems({ address: '', zip: '', city: '', country: '', method: 'collect' })).toEqual([]);
  });
  it('asks for e-Money details only when paying that way', () => expect(problems({ payment: 'cash', number: '', pin: '' })).toEqual([]));
});
