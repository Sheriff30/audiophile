import type { ProductForReadDto } from '@app-types';

/** What the shop sells, in the order the pages show it. The database holds the same prices, and its own are the ones charged. */
export const PRODUCTS: readonly ProductForReadDto[] = [
  {
    slug: 'xx99-mark-two-headphones',
    category: 'headphones',
    isNew: true,
    price: 2999,
    quantities: [1, 2, 1, 1, 1],
    others: ['xx99-mark-one-headphones', 'xx59-headphones', 'zx9-speaker'],
  },
  {
    slug: 'xx99-mark-one-headphones',
    category: 'headphones',
    isNew: false,
    price: 1750,
    quantities: [1, 2, 1, 1],
    others: ['xx99-mark-two-headphones', 'xx59-headphones', 'zx9-speaker'],
  },
  {
    slug: 'xx59-headphones',
    category: 'headphones',
    isNew: false,
    price: 899,
    quantities: [1, 2, 1, 1],
    others: ['xx99-mark-two-headphones', 'xx99-mark-one-headphones', 'zx9-speaker'],
  },
  {
    slug: 'zx9-speaker',
    category: 'speakers',
    isNew: true,
    price: 4500,
    quantities: [2, 2, 1, 1, 1],
    others: ['zx7-speaker', 'xx99-mark-one-headphones', 'xx59-headphones'],
  },
  {
    slug: 'zx7-speaker',
    category: 'speakers',
    isNew: false,
    price: 3500,
    quantities: [2, 2, 1, 1, 1],
    others: ['zx9-speaker', 'xx99-mark-one-headphones', 'xx59-headphones'],
  },
  {
    slug: 'yx1-earphones',
    category: 'earphones',
    isNew: true,
    price: 599,
    quantities: [2, 6, 1, 1, 1],
    others: ['xx99-mark-one-headphones', 'xx59-headphones', 'zx9-speaker'],
  },
];

export const findProduct = (slug: string | undefined): ProductForReadDto | undefined => PRODUCTS.find((product) => product.slug === slug);
