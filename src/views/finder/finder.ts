import type { Category, ProductForReadDto, ProductSlug, Trait } from '@app-types';

/** What each question can be answered with, in the order it is asked. */
export const QUESTIONS = {
  where: ['out', 'desk', 'room', 'travel'],
  who: ['alone', 'together'],
  matters: ['detail', 'bass', 'quiet', 'ease'],
  budget: ['small', 'middle', 'large', 'any'],
} as const;
export type Question = keyof typeof QUESTIONS;
export type Answers = { [Q in Question]?: (typeof QUESTIONS)[Q][number] };
export const QUESTION_NAMES = Object.keys(QUESTIONS) as Question[];

export type Reason =
  | 'out'
  | 'desk'
  | 'room'
  | 'travel'
  | 'alone'
  | 'together'
  | 'detail'
  | 'bass'
  | 'quiet'
  | 'ease'
  | 'budget'
  | 'value'
  | 'needsAmp'
  | 'needsWire'
  | 'overBudget'
  | 'opensOut';
export type Found = { slug: ProductSlug; score: number; reasons: Reason[]; warnings: Reason[] };

const LIMITS = { small: 250, middle: 900, large: 3000, any: Infinity } as const;
const LISTENED_TO: Category[] = ['headphones', 'earphones', 'speakers'];

const mean = (curve: readonly number[], from: number, to: number) =>
  curve.slice(from, to).reduce((sum, value) => sum + value, 0) / (to - from);

/** How far the line strays from level where music mostly is: the less, the more of the recording is left alone. */
const strays = (curve: readonly number[]) => mean(curve.map(Math.abs), 1, 10);

/** Weighs a product against the answers and keeps why, so the visitor is told more than a name. */
export function weigh(product: ProductForReadDto, answers: Answers, price = product.price): Found {
  const { slug, category, traits, curve } = product;
  const has = (trait: Trait) => traits.includes(trait);
  const isSpeaker = category === 'speakers';
  const found: Found = { slug, score: 0, reasons: [], warnings: [] };
  const good = (points: number, reason: Reason) => {
    found.score += points;
    found.reasons.push(reason);
  };
  const bad = (points: number, warning?: Reason) => {
    found.score -= points;
    if (warning) found.warnings.push(warning);
  };

  const limit = LIMITS[answers.budget ?? 'any'];
  if (price > limit * 1.15) return { ...found, score: -100 };
  if (price > limit) bad(3, 'overBudget');
  else if (limit !== Infinity) good(price < limit * 0.6 ? 1 : 2, price < limit * 0.4 ? 'value' : 'budget');

  if (answers.who === 'alone') {
    if (isSpeaker) bad(6);
    else good(3, 'alone');
  }
  if (answers.who === 'together') {
    if (isSpeaker) good(4, 'together');
    else bad(12);
  }

  if (answers.where === 'out') {
    if (has('waterproof')) good(4, 'out');
    else if (has('wireless') && !has('pair') && !has('multiroom')) good(2, 'out');
    else bad(8);
  }
  if (answers.where === 'travel') {
    if (has('noise-cancelling') || has('in-ear')) good(4, 'travel');
    else if (has('foldable') || has('portable')) good(3, 'travel');
    else bad(8);
  }
  if (answers.where === 'desk') {
    if (has('over-ear') || slug === 'zx5-bookshelf-speakers') good(3, 'desk');
    else if (has('waterproof') || (isSpeaker && price > 3000)) bad(4);
  }
  if (answers.where === 'room') {
    if (has('pair') || has('multiroom')) good(4, 'room');
    else if (has('open-back')) good(2, 'room');
    else if (has('foldable') || has('portable') || has('in-ear')) bad(4);
  }

  if (curve && answers.matters === 'detail') {
    if (strays(curve) < 0.8) good(4, 'detail');
    else if (strays(curve) < 1.1) good(2, 'detail');
    else bad(3);
  }
  if (curve && answers.matters === 'bass') {
    const lift = mean(curve, 0, 3) - mean(curve, 4, 7);
    if (lift >= 1.5) good(4, 'bass');
    else if (lift < 0) bad(4);
  }
  if (answers.matters === 'quiet') {
    if (has('noise-cancelling')) good(5, 'quiet');
    else if (has('in-ear') || has('closed-back')) good(3, 'quiet');
    else if (has('open-back')) bad(6);
  }
  if (answers.matters === 'ease') {
    if (has('wireless')) good(4, 'ease');
    else bad(4);
  }

  if (isSpeaker && has('wired')) bad(1, 'needsAmp');
  else if (has('wired') && answers.where !== 'desk') bad(0, 'needsWire');
  if (has('open-back')) found.warnings.push('opensOut');
  return found;
}

/** The three that fit best, with a different kind of thing among them when one is close enough. */
export function findFor(products: readonly ProductForReadDto[], answers: Answers, priceOf: (slug: ProductSlug) => number): Found[] {
  return products
    .filter(({ category, slug }) => LISTENED_TO.includes(category) && slug !== 'zx15-subwoofer')
    .map((product) => weigh(product, answers, priceOf(product.slug)))
    .filter(({ score }) => score > 0)
    .toSorted((a, b) => b.score - a.score || priceOf(a.slug) - priceOf(b.slug))
    .slice(0, 3);
}
