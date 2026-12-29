import type { ReactNode } from 'react';

/** Draws something out of a value, when there is one. `Conditional` can't: what is inside it is made whether it shows or not. */
export const Given = <T,>({ value, children }: { value: T | null | undefined | false | ''; children: (value: T) => ReactNode }) => {
  if (value === null || value === undefined || value === false || value === '') return null;
  return children(value);
};
