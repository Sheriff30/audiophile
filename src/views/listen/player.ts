import { evenOut, FREQUENCIES } from './curve';
import { record, type Track } from './tracks';

export type Side = 'a' | 'b';
/** What a side plays through; null is the recording as it is. */
export type Sound = readonly number[] | null;

export type Player = {
  play: (track: Track) => Promise<void>;
  pause: () => void;
  /** Changes what a side is, without a break. */
  setSound: (side: Side, sound: Sound) => void;
  /** Changes sides without losing the place. */
  listenTo: (side: Side) => void;
  /** How far through the piece, from 0 to 1. */
  progress: () => number;
  /** What is sounding now, low to high, 0 to 255 each. */
  readSpectrum: (into: Uint8Array<ArrayBuffer>) => void;
  close: () => void;
};

const FLAT = FREQUENCIES.map(() => 0);
const FADE = 0.03;

/** One filter for each point of the curve, in a row, and what evens out the loudness. */
function makeChain(context: AudioContext, input: AudioNode, output: AudioNode) {
  const filters = FREQUENCIES.map((frequency, index) => {
    const filter = context.createBiquadFilter();
    const isEnd = index === 0 || index === FREQUENCIES.length - 1;
    filter.type = isEnd ? (index ? 'highshelf' : 'lowshelf') : 'peaking';
    filter.frequency.value = frequency;
    // Neighbours are an octave apart and overlap: this wide, together they come to about the curve.
    filter.Q.value = 1.4;
    return filter;
  });
  const level = context.createGain();
  const door = context.createGain();
  let last = input;
  for (const filter of filters) {
    last.connect(filter);
    last = filter;
  }
  last.connect(level).connect(door).connect(output);

  return {
    door,
    set: (sound: Sound) => {
      const curve = sound ?? FLAT;
      for (const [index, filter] of filters.entries()) filter.gain.setTargetAtTime(curve[index], context.currentTime, FADE);
      level.gain.setTargetAtTime(10 ** (evenOut(curve) / 20), context.currentTime, FADE);
    },
  };
}

/** Plays one piece through two products at once and lets one of them be heard, so changing over is instant. */
export function createPlayer(): Player {
  const context = new AudioContext();
  const input = context.createGain();
  const analyser = context.createAnalyser();
  analyser.fftSize = 2048;
  analyser.smoothingTimeConstant = 0.82;
  // Catches a peak that a strong curve would push past the top.
  const guard = context.createDynamicsCompressor();
  guard.threshold.value = -3;
  guard.ratio.value = 20;
  guard.attack.value = 0.002;
  const chains = { a: makeChain(context, input, analyser), b: makeChain(context, input, analyser) };
  chains.b.door.gain.value = 0;
  analyser.connect(guard).connect(context.destination);

  const recorded = new Map<Track, Promise<AudioBuffer>>();
  let source: AudioBufferSourceNode | null = null;
  let startedAt = 0;
  let from = 0;
  let playing: Track | null = null;
  let request = 0;

  const place = () => {
    const length = source?.buffer?.duration;
    return length ? (from + context.currentTime - startedAt) % length : from;
  };
  const stop = () => {
    source?.stop();
    source?.disconnect();
    source = null;
  };

  return {
    play: async (track) => {
      request += 1;
      const mine = request;
      const isSame = track === playing;
      // Started inside the press itself: browsers keep a page silent until it is touched.
      void context.resume();
      const buffer = recorded.get(track) ?? record(track, context.sampleRate);
      recorded.set(track, buffer);
      const ready = await buffer;
      // Pressed again, or gone, while it was being played in.
      if (mine !== request || context.state === 'closed') return;
      from = isSame ? place() : 0;
      stop();
      playing = track;
      source = context.createBufferSource();
      source.buffer = ready;
      source.loop = true;
      source.connect(input);
      startedAt = context.currentTime;
      source.start(0, from);
    },
    pause: () => {
      request += 1;
      from = place();
      stop();
    },
    setSound: (side, sound) => chains[side].set(sound),
    listenTo: (side) => {
      chains.a.door.gain.setTargetAtTime(side === 'a' ? 1 : 0, context.currentTime, FADE / 2);
      chains.b.door.gain.setTargetAtTime(side === 'b' ? 1 : 0, context.currentTime, FADE / 2);
    },
    progress: () => (source?.buffer ? place() / source.buffer.duration : 0),
    readSpectrum: (into) => analyser.getByteFrequencyData(into),
    close: () => {
      request += 1;
      stop();
      if (context.state !== 'closed') void context.close();
    },
  };
}
