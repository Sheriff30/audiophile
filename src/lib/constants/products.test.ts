import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vite-plus/test';

import ar from '../../locales/ar/catalogue.json';
import en from '../../locales/en/catalogue.json';
import { PRODUCTS } from './products';

const migration = readFileSync('supabase/migrations/20261225150000_audiophile_store.sql', 'utf8');

describe('the catalogue', () => {
  it.each(PRODUCTS.map((product) => [product.slug, product] as const))(
    '%s has its price in the database and its words in both languages',
    (slug, product) => {
      expect(migration).toContain(`('${slug}', '${product.category}', ${product.price})`);
      for (const texts of [en[slug], ar[slug]]) {
        expect(texts.includes).toHaveLength(product.quantities.length);
        expect(texts.features).toHaveLength(2);
        expect(texts.title.split('\n')).toHaveLength(2);
      }
      expect(product.others).not.toContain(slug);
    },
  );
});
