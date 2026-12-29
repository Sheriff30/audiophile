/** The pieces are written out here as notes and played into a buffer by the browser: nothing is downloaded or borrowed. */
export const TRACKS = ['night', 'trio', 'strings'] as const;
export type Track = (typeof TRACKS)[number];

const BARS = 8;
const BEATS = 4;
const TEMPO: Record<Track, number> = { night: 104, trio: 132, strings: 72 };

export const lengthOf = (track: Track) => (BARS * BEATS * 60) / TEMPO[track];

/** A key's number, as on a MIDI keyboard, to its pitch. */
const pitch = (key: number) => 440 * 2 ** ((key - 69) / 12);

type Stage = { context: BaseAudioContext; out: AudioNode; hiss: AudioBuffer; waves: Map<string, PeriodicWave> };

function makeHiss(context: BaseAudioContext): AudioBuffer {
  const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const data = buffer.getChannelData(0);
  // A fixed seed: the same noise each time, so the two sides of a comparison differ only by the product.
  let seed = 7;
  for (let index = 0; index < data.length; index += 1) {
    seed = (seed * 16807) % 2147483647;
    data[index] = (seed / 2147483647) * 2 - 1;
  }
  return buffer;
}

type Sound = { at: number; length: number; loudness: number; side?: number };

/** Something that starts quickly and dies away, or swells and holds. */
function envelope({ context, out }: Stage, { at, length, loudness, side = 0 }: Sound, attack: number, isHeld = false): GainNode {
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.linearRampToValueAtTime(loudness, at + attack);
  if (isHeld) gain.gain.setValueAtTime(loudness, Math.max(at + attack, at + length - attack));
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  const pan = context.createStereoPanner();
  pan.pan.value = side;
  gain.connect(pan).connect(out);
  return gain;
}

function tone(stage: Stage, to: AudioNode, type: OscillatorType, frequency: number, { at, length }: Sound, detune = 0): OscillatorNode {
  const oscillator = stage.context.createOscillator();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  oscillator.detune.value = detune;
  oscillator.connect(to);
  oscillator.start(at);
  oscillator.stop(at + length + 0.05);
  return oscillator;
}

function filter({ context }: Stage, to: AudioNode, type: BiquadFilterType, frequency: number, q = 0.7): BiquadFilterNode {
  const node = context.createBiquadFilter();
  node.type = type;
  node.frequency.value = frequency;
  node.Q.value = q;
  node.connect(to);
  return node;
}

function noise(stage: Stage, sound: Sound, type: BiquadFilterType, frequency: number, q = 0.7): void {
  const source = stage.context.createBufferSource();
  source.buffer = stage.hiss;
  source.connect(filter(stage, envelope(stage, sound, 0.002), type, frequency, q));
  source.start(sound.at, (sound.at * 0.37) % 0.4);
  source.stop(sound.at + sound.length);
}

function kick(stage: Stage, at: number, loudness: number): void {
  const sound = { at, length: 0.42, loudness };
  const { frequency } = tone(stage, envelope(stage, sound, 0.003), 'sine', 140, sound);
  frequency.setValueAtTime(140, at);
  frequency.exponentialRampToValueAtTime(44, at + 0.11);
}

function snare(stage: Stage, at: number, loudness: number): void {
  noise(stage, { at, length: 0.19, loudness, side: 0.08 }, 'highpass', 1500);
  const body = { at, length: 0.12, loudness: loudness * 0.7 };
  tone(stage, envelope(stage, body, 0.002), 'triangle', 186, body);
}

/** The harmonics of a string or a key, each quieter than the one below, as one wave: far quicker to play than one by one. */
function makeWave({ context }: Stage, brightness: number, harmonics: number): PeriodicWave {
  const heights = Array.from({ length: harmonics + 1 }, (_, harmonic) => (harmonic ? brightness ** (harmonic - 1) : 0));
  return context.createPeriodicWave(new Float32Array(harmonics + 1), new Float32Array(heights), { disableNormalization: true });
}

/** Struck or plucked: bright at first, and duller as it dies away. */
function struck(stage: Stage, key: number, sound: Sound, brightness: number, harmonics = 7): void {
  const name = `${brightness}/${harmonics}`;
  const wave = stage.waves.get(name) ?? makeWave(stage, brightness, harmonics);
  stage.waves.set(name, wave);
  const shape = filter(stage, envelope(stage, sound, 0.004), 'lowpass', pitch(key) * harmonics, 0.3);
  shape.frequency.setValueAtTime(Math.min(18000, pitch(key) * harmonics * 1.5), sound.at);
  shape.frequency.exponentialRampToValueAtTime(pitch(key) * 1.5, sound.at + sound.length);
  tone(stage, shape, 'sine', pitch(key), sound).setPeriodicWave(wave);
}

/** Bowed: a few slightly different saws, swelling in, with the edge taken off. */
function bowed(stage: Stage, key: number, sound: Sound, cutoff: number, attack = 0.18): void {
  const shape = filter(stage, envelope(stage, sound, attack, true), 'lowpass', cutoff, 0.4);
  for (const detune of [-7, 0, 6]) {
    const { detune: bend } = tone(stage, shape, 'sawtooth', pitch(key), sound, detune);
    const sway = stage.context.createOscillator();
    const depth = stage.context.createGain();
    sway.frequency.value = 5.1;
    depth.gain.value = 5;
    sway.connect(depth).connect(bend);
    sway.start(sound.at + 0.25);
    sway.stop(sound.at + sound.length);
  }
}

const NIGHT = [
  [45, 57, 60, 64, 67],
  [41, 57, 60, 64, 65],
  [48, 55, 60, 64, 67],
  [43, 55, 59, 62, 69],
];

function playNight(stage: Stage, beat: number): void {
  for (let bar = 0; bar < BARS; bar += 1) {
    const start = bar * BEATS * beat;
    const [root, ...chord] = NIGHT[bar % NIGHT.length];
    for (let step = 0; step < BEATS; step += 1) kick(stage, start + step * beat, 0.62);
    for (const step of [1, 3]) snare(stage, start + step * beat, 0.2);
    for (let step = 0; step < 16; step += 1) {
      const at = start + (step * beat) / 4;
      noise(stage, { at, length: step % 4 === 2 ? 0.16 : 0.045, loudness: step % 2 ? 0.05 : 0.085, side: 0.3 }, 'highpass', 7500);
      const key = chord[(step * 3) % chord.length] + (step % 8 > 5 ? 24 : 12);
      if (step % 3 !== 1) struck(stage, key, { at, length: 0.5, loudness: 0.075, side: step % 2 ? -0.5 : 0.5 }, 0.55, 6);
    }
    for (const step of [0, 1.5, 2.5, 3.25]) {
      const sound = { at: start + step * beat, length: beat * 0.62, loudness: 0.3 };
      const shape = filter(stage, envelope(stage, sound, 0.006), 'lowpass', 420, 2);
      tone(stage, shape, 'sawtooth', pitch(root - 12), sound);
      tone(stage, shape, 'sine', pitch(root - 12), sound);
    }
    for (const [index, key] of chord.entries()) {
      bowed(stage, key, { at: start, length: beat * BEATS, loudness: 0.028, side: index % 2 ? 0.6 : -0.6 }, 1700, 0.25);
    }
  }
}

const TRIO: { walk: number[]; chord: number[]; tune: [number, number][] }[] = [
  {
    walk: [38, 41, 45, 42],
    chord: [53, 60, 64],
    tune: [
      [0, 69],
      [1.67, 72],
      [2, 74],
      [3.67, 77],
    ],
  },
  {
    walk: [43, 47, 50, 49],
    chord: [53, 59, 64],
    tune: [
      [1, 76],
      [1.67, 74],
      [2.67, 71],
      [3, 69],
    ],
  },
  {
    walk: [36, 40, 43, 47],
    chord: [52, 59, 62],
    tune: [
      [0, 67],
      [1, 71],
      [2.67, 72],
      [3.67, 76],
    ],
  },
  {
    walk: [45, 43, 41, 39],
    chord: [55, 61, 64],
    tune: [
      [0.67, 73],
      [2, 69],
      [3, 67],
    ],
  },
];

function playTrio(stage: Stage, beat: number): void {
  for (let bar = 0; bar < BARS; bar += 1) {
    const start = bar * BEATS * beat;
    const { walk, chord, tune } = TRIO[bar % TRIO.length];
    for (const [step, key] of walk.entries()) struck(stage, key, { at: start + step * beat, length: beat * 1.1, loudness: 0.34 }, 0.42, 6);
    // The cymbal's "ding, ding-a-ding": the third of three on the second and last beats.
    for (const step of [0, 1, 1.67, 2, 3, 3.67]) {
      const at = start + step * beat;
      noise(stage, { at, length: 0.36, loudness: step % 1 ? 0.045 : 0.08, side: 0.4 }, 'bandpass', 9000, 1.2);
      const bell = { at, length: 0.7, loudness: 0.008, side: 0.4 };
      tone(stage, envelope(stage, bell, 0.002), 'square', 3150, bell);
    }
    for (const step of [1, 3]) noise(stage, { at: start + step * beat, length: 0.07, loudness: 0.1, side: 0.25 }, 'highpass', 6000);
    for (const step of bar % 2 ? [0.67, 2.67] : [0, 1.67]) {
      for (const key of chord) struck(stage, key, { at: start + step * beat, length: 1.3, loudness: 0.075, side: -0.35 }, 0.5);
    }
    if (bar % 4 !== 3) {
      for (const [step, key] of tune) struck(stage, key, { at: start + step * beat, length: 1.5, loudness: 0.17, side: -0.2 }, 0.5);
    }
  }
}

const STRINGS = [
  [36, 55, 60, 64, 76],
  [35, 55, 59, 62, 74],
  [33, 52, 60, 64, 72],
  [40, 52, 59, 64, 71],
  [41, 53, 60, 65, 69],
  [36, 52, 60, 64, 67],
  [38, 53, 57, 62, 74],
  [43, 53, 59, 62, 71],
];

function playStrings(stage: Stage, beat: number): void {
  for (const [bar, chord] of STRINGS.entries()) {
    const start = bar * BEATS * beat;
    const [bass, ...upper] = chord;
    bowed(stage, bass, { at: start, length: beat * BEATS, loudness: 0.17, side: 0.35 }, 700, 0.22);
    for (const [index, key] of upper.entries()) {
      const isTop = index === upper.length - 1;
      const sound = { at: start, length: beat * (isTop ? 3 : BEATS), loudness: isTop ? 0.075 : 0.045, side: [0.3, 0, -0.3, -0.5][index] };
      bowed(stage, key, sound, isTop ? 5200 : 2600);
    }
    bowed(stage, upper[3] + (bar % 2 ? -2 : 3), { at: start + beat * 3, length: beat, loudness: 0.06, side: -0.5 }, 5200, 0.08);
    // A harp climbs through the chord, where the highest notes and the room are.
    for (let step = 0; step < 8; step += 1) {
      const key = upper[step % upper.length] + 12 * Math.floor(step / 4) + 12;
      struck(stage, key, { at: start + (step * beat) / 2, length: 1.6, loudness: 0.055, side: 0.6 - step * 0.05 }, 0.45, 5);
    }
  }
}

const PLAY: Record<Track, (stage: Stage, beat: number) => void> = { night: playNight, trio: playTrio, strings: playStrings };

/** Plays a piece into a buffer, much faster than it sounds. */
export async function record(track: Track, sampleRate: number): Promise<AudioBuffer> {
  const seconds = lengthOf(track);
  const context = new OfflineAudioContext(2, Math.round(seconds * sampleRate), sampleRate);
  PLAY[track]({ context, out: context.destination, hiss: makeHiss(context), waves: new Map() }, 60 / TEMPO[track]);
  const buffer = await context.startRendering();

  // As loud as each other to the ear, with a little room left above the highest peak.
  const channels = [buffer.getChannelData(0), buffer.getChannelData(1)];
  let peak = 0;
  let power = 0;
  for (const data of channels) {
    for (const sample of data) {
      peak = Math.max(peak, Math.abs(sample));
      power += sample * sample;
    }
  }
  const level = Math.min(0.11 / Math.sqrt(power / (buffer.length * 2)), 0.85 / peak);
  for (const data of channels) for (let index = 0; index < data.length; index += 1) data[index] *= level;
  return buffer;
}
