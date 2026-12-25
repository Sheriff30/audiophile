/** The design's way of writing a price: "$ 2,999". */
export const formatPrice = (value: number) => `$ ${value.toLocaleString('en-US')}`;
