import type { ProductSlug } from '@app-types';

/** The places in a system, in the order the music goes through them. */
export const SLOTS = ['source', 'amplifier', 'speakers', 'sub'] as const;
export type Slot = (typeof SLOTS)[number];
export type System = Record<Slot, ProductSlug | null>;

export const CHOICES: Record<Slot, readonly ProductSlug[]> = {
  source: ['tt1-turntable', 'tt5-turntable', 'sx1-streamer'],
  amplifier: ['ax1-amplifier', 'ax9-valve-amplifier'],
  speakers: ['zx5-bookshelf-speakers', 'zx12-floor-speakers', 'zx7-speaker', 'zx9-speaker'],
  sub: ['zx15-subwoofer'],
};

export const EMPTY_SYSTEM: System = { source: null, amplifier: null, speakers: null, sub: null };
export const READY_SYSTEMS = {
  first: { source: 'tt1-turntable', amplifier: 'ax1-amplifier', speakers: 'zx5-bookshelf-speakers', sub: null },
  quiet: { source: 'sx1-streamer', amplifier: null, speakers: 'zx7-speaker', sub: 'zx15-subwoofer' },
  dream: { source: 'tt5-turntable', amplifier: 'ax1-amplifier', speakers: 'zx12-floor-speakers', sub: null },
} as const satisfies Record<string, System>;
export type ReadySystem = keyof typeof READY_SYSTEMS;

/** Loudspeakers with no amplifier of their own, and how many watts they ask for. */
const PASSIVE: Partial<Record<ProductSlug, number>> = { 'zx5-bookshelf-speakers': 30, 'zx12-floor-speakers': 60 };
const WATTS: Partial<Record<ProductSlug, number>> = { 'ax1-amplifier': 100, 'ax9-valve-amplifier': 40 };
/** A turntable's signal is a thousandth of the others': something has to raise it first. */
const HAS_PHONO: readonly ProductSlug[] = ['ax1-amplifier'];
const HAS_OWN_PREAMP: readonly ProductSlug[] = ['tt1-turntable'];

export type Problem = 'noAmplifier' | 'noPhono' | 'tooLittlePower' | 'needlessAmplifier' | 'noSub';
export type Cable = 'rca' | 'phono' | 'speaker' | 'sub';
export type Verdict = {
  /** Won't play, or could be harmed. */
  problems: { slot: Slot; kind: Problem; fix: Partial<System> | null }[];
  /** Plays, but could be better spent. */
  remarks: { slot: Slot; kind: Problem; fix: Partial<System> | null }[];
  /** What joins each part to the next. */
  cables: { from: Slot; to: Slot; cable: Cable }[];
  isWhole: boolean;
};

/** Whether the parts play together, and what to change when they don't. */
export function judge(system: System): Verdict {
  const { source, amplifier, speakers, sub } = system;
  const verdict: Verdict = { problems: [], remarks: [], cables: [], isWhole: false };
  const needed = speakers ? PASSIVE[speakers] : undefined;
  const isTurntable = !!source?.startsWith('tt');

  if (speakers && needed && !amplifier)
    verdict.problems.push({ slot: 'amplifier', kind: 'noAmplifier', fix: { amplifier: 'ax1-amplifier' } });
  if (speakers && needed && amplifier && (WATTS[amplifier] ?? 0) < needed) {
    verdict.problems.push({ slot: 'speakers', kind: 'tooLittlePower', fix: { amplifier: 'ax1-amplifier' } });
  }
  if (
    source &&
    isTurntable &&
    !HAS_OWN_PREAMP.includes(source) &&
    (amplifier || speakers) &&
    !(amplifier && HAS_PHONO.includes(amplifier))
  ) {
    verdict.problems.push({ slot: 'source', kind: 'noPhono', fix: { amplifier: 'ax1-amplifier' } });
  }
  // The turntable that needs a phono input is a reason to keep one, even with speakers that don't.
  const isAmpForPhono = isTurntable && source && !HAS_OWN_PREAMP.includes(source);
  if (speakers && !needed && amplifier && !isAmpForPhono) {
    verdict.remarks.push({ slot: 'amplifier', kind: 'needlessAmplifier', fix: { amplifier: null } });
  }
  if (speakers === 'zx5-bookshelf-speakers' && !sub) verdict.remarks.push({ slot: 'sub', kind: 'noSub', fix: { sub: 'zx15-subwoofer' } });

  const usesPhono = !!source && isTurntable && !!amplifier && HAS_PHONO.includes(amplifier);
  if (source && amplifier) verdict.cables.push({ from: 'source', to: 'amplifier', cable: usesPhono ? 'phono' : 'rca' });
  if (amplifier && speakers) verdict.cables.push({ from: 'amplifier', to: 'speakers', cable: needed ? 'speaker' : 'rca' });
  if (source && !amplifier && speakers) verdict.cables.push({ from: 'source', to: 'speakers', cable: 'rca' });
  if (sub && (amplifier || speakers)) verdict.cables.push({ from: amplifier ? 'amplifier' : 'speakers', to: 'sub', cable: 'sub' });

  verdict.isWhole = !!source && !!speakers && !verdict.problems.length;
  return verdict;
}

export const partsOf = (system: System): ProductSlug[] => SLOTS.flatMap((slot) => system[slot] ?? []);

/** A system in the address, so it can be sent to someone. What doesn't belong in a slot is left out of it. */
export function readSystem(params: URLSearchParams): System {
  const pick = (slot: Slot) => CHOICES[slot].find((slug) => slug === params.get(slot)) ?? null;
  return { source: pick('source'), amplifier: pick('amplifier'), speakers: pick('speakers'), sub: pick('sub') };
}
export function writeSystem(system: System): URLSearchParams {
  const params = new URLSearchParams();
  for (const slot of SLOTS) if (system[slot]) params.set(slot, system[slot]);
  return params;
}
