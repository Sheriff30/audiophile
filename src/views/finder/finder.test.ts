import { describe, expect, it } from 'vite-plus/test';

import { findProduct, PRODUCTS } from '@constants';

import { type Answers, findFor, QUESTIONS } from './finder';

const priceOf = (slug: string) => findProduct(slug)?.price ?? 0;
const slugs = (answers: Answers) => findFor(PRODUCTS, answers, priceOf).map(({ slug }) => slug);

describe('the finder', () => {
  it.each<[Answers, string]>([
    [{ where: 'travel', who: 'alone', matters: 'quiet', budget: 'middle' }, 'xx40-headphones'],
    [{ where: 'out', who: 'together', matters: 'ease', budget: 'small' }, 'zx2-portable-speaker'],
    [{ where: 'desk', who: 'alone', matters: 'detail', budget: 'any' }, 'xx80-open-headphones'],
  ])('for %j has %s among its three', (answers, slug) => expect(slugs(answers)).toContain(slug));

  it('never offers what costs far more than was said, or headphones for a room full of people', () => {
    for (const where of QUESTIONS.where) {
      for (const matters of QUESTIONS.matters) {
        for (const slug of slugs({ where, matters, who: 'together', budget: 'small' })) {
          expect(priceOf(slug)).toBeLessThanOrEqual(250 * 1.15);
          expect(findProduct(slug)?.category).toBe('speakers');
        }
      }
    }
  });
  it('has something to say for each it offers, and warns about what else it needs', () => {
    const found = findFor(PRODUCTS, { where: 'room', who: 'together', matters: 'detail', budget: 'large' }, priceOf);
    expect(found.every(({ reasons }) => reasons.length > 1)).toBe(true);
    expect(found.find(({ slug }) => slug === 'zx5-bookshelf-speakers')?.warnings).toContain('needsAmp');
  });
});
