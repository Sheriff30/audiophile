import { existsSync, readdirSync, readFileSync } from 'node:fs';

import { describe, expect, it } from 'vite-plus/test';

import ar from '../../locales/ar/catalogue.json';
import en from '../../locales/en/catalogue.json';
import { findProduct, PRODUCTS } from './products';

const FOLDER = 'supabase/migrations';
const migrations = readdirSync(FOLDER)
  .map((name) => readFileSync(`${FOLDER}/${name}`, 'utf8'))
  .join('\n');

describe.each(PRODUCTS.map((product) => [product.slug, product] as const))('%s', (slug, product) => {
  it('has its price and its colours in the database', () => {
    expect(migrations).toMatch(
      new RegExp(`\\('${slug}', '${product.category}', ${product.price}(, ${product.was ?? 'null'}, ${product.rank})?\\)`),
    );
    for (const colour of product.colours) expect(migrations).toContain(`('${slug}', '${colour}', `);
  });
  it('has its words in both languages', () => {
    for (const texts of [en[slug], ar[slug]]) {
      expect(texts.includes).toHaveLength(product.quantities.length);
      expect(texts.features).toHaveLength(2);
      expect(texts.title.replace('\n', ' ')).toBe(texts.name);
    }
  });
  it('points only at others that are sold', () => {
    for (const other of [...product.others, ...product.goesWith]) expect(findProduct(other)).toBeDefined();
    expect([...product.others, ...product.goesWith]).not.toContain(slug);
  });
  it.skipIf(product.isFeatured)('has every picture its page shows', () => {
    const names = [
      ...product.colours.flatMap((colour) => [colour, `${colour}-s`]),
      'close',
      ...(product.hasSpin ? ['spin-00', 'spin-23'] : []),
    ];
    expect(names.filter((name) => !existsSync(`public/assets/products/${slug}-${name}.webp`))).toEqual([]);
  });
});
