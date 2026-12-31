import { useSyncExternalStore } from "react";

/**
 * All sound is synthesised in the browser, so there are no audio files to load.
 * Music: the opening of «Щедрик» (M. Leontovych, public domain) played on bells.
 * Most browsers only allow sound after the first tap; `unlockSound()` starts it as soon as it is allowed.
 */

export type Sfx =
  | "tap"
  | "move"
  | "drop"
  | "catch"
  | "miss"
  | "boing"
  | "whoosh"
  | "tick"
  | "twinkle"
  | "rattle"
  | "thud"
  | "skitter"
  | "pop"
  | "firework"
  | "ding"
  | "reveal"
  | "error"
  | "win"
  | "ok"
  | "lose"
  | "fanfare"
  | "hoho";

const STORAGE_KEY = "new-year-sound";
const MUSIC_VOLUME = 0.32;
const SFX_VOLUME = 0.9;

let ctx: AudioContext | null = null;
let master: GainNode;
let sfxOut: GainNode;
let musicOut: GainNode;
let noise: AudioBuffer;
let musicTimer: number | undefined;

let muted: boolean | null = null;
const listeners = new Set<() => void>();

function readMuted() {
  if (muted === null) {
    try {
      muted = window.localStorage.getItem(STORAGE_KEY) === "off";
    } catch {
      muted = false;
    }
  }
  return muted;
}

export const useMuted = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    readMuted,
    () => false,
  );

export function toggleMuted() {
  muted = !readMuted();
  try {
    window.localStorage.setItem(STORAGE_KEY, muted ? "off" : "on");
  } catch {
    // Not remembered, still works for this visit.
  }
  if (ctx) master.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.03);
  listeners.forEach((listener) => listener());
}

/** Call when the page opens and again on every tap or key press. Safe to call many times. */
export function unlockSound() {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = readMuted() ? 0 : 1;
    master.connect(ctx.destination);

    sfxOut = ctx.createGain();
    sfxOut.gain.value = SFX_VOLUME;
    sfxOut.connect(master);

    // Music goes through a soft echo, like bells in a big cold hall.
    musicOut = ctx.createGain();
    musicOut.gain.value = MUSIC_VOLUME;
    musicOut.connect(master);
    const echo = ctx.createDelay(1);
    echo.delayTime.value = BEAT * 1.5;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.28;
    const wet = ctx.createGain();
    wet.gain.value = 0.35;
    musicOut.connect(echo);
    echo.connect(feedback);
    feedback.connect(echo);
    echo.connect(wet);
    wet.connect(master);

    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) void ctx?.suspend();
      else void ctx?.resume();
    });
  }
  if (ctx.state === "suspended" && !document.hidden) void ctx.resume();
  startMusic();
}

// ---------- Instruments ----------

type ToneOptions = {
  at?: number;
  duration: number;
  type?: OscillatorType;
  gain?: number;
  /** Pitch glides to this frequency. */
  to?: number;
  /** Low-pass cutoff, for softer, darker sounds. */
  cutoff?: number;
};

function tone(frequency: number, { at = 0, duration, type = "sine", gain = 0.15, to, cutoff }: ToneOptions) {
  if (!ctx) return;
  const start = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, start + duration);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, start);
  env.gain.exponentialRampToValueAtTime(gain, start + 0.008);
  env.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  let node: AudioNode = osc;
  if (cutoff) {
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = cutoff;
    osc.connect(filter);
    node = filter;
  }
  node.connect(env);
  env.connect(sfxOut);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

function bell(frequency: number, at = 0, gain = 0.16, length = 1.1, out: AudioNode = sfxOut, absolute = false) {
  if (!ctx) return;
  const start = absolute ? at : ctx.currentTime + at;
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, start);
  env.gain.exponentialRampToValueAtTime(gain, start + 0.005);
  env.gain.exponentialRampToValueAtTime(0.0001, start + length);
  env.connect(out);
  for (const [ratio, level] of [
    [1, 1],
    [2.005, 0.35],
    [3.01, 0.12],
  ]) {
    const osc = ctx.createOscillator();
    osc.frequency.value = frequency * ratio;
    const partial = ctx.createGain();
    partial.gain.value = level;
    osc.connect(partial);
    partial.connect(env);
    osc.start(start);
    osc.stop(start + length + 0.02);
  }
}

function hiss(at: number, duration: number, frequency: number, gain: number, type: BiquadFilterType = "bandpass") {
  if (!ctx) return;
  const start = ctx.currentTime + at;
  const source = ctx.createBufferSource();
  source.buffer = noise;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = frequency;
  const env = ctx.createGain();
  env.gain.setValueAtTime(gain, start);
  env.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter);
  filter.connect(env);
  env.connect(sfxOut);
  source.start(start, Math.random() * 0.5);
  source.stop(start + duration + 0.02);
}

const C5 = 523.25;
const E5 = 659.25;
const G5 = 783.99;
const C6 = 1046.5;

const EFFECTS: Record<Sfx, (pitch?: number) => void> = {
  tap: () => tone(620, { duration: 0.07, to: 900, gain: 0.12 }),
  move: () => tone(1250, { duration: 0.04, type: "square", gain: 0.045 }),
  drop: () => tone(950, { duration: 0.1, to: 520, gain: 0.06 }),
  // `pitch` rises with every catch in a row.
  catch: (pitch = 1) => {
    tone(300, { duration: 0.07, to: 170, gain: 0.14 });
    [1318.5, 1760, 2093].forEach((note, index) => bell(note * pitch, index * 0.06, 0.12, 0.45));
  },
  whoosh: () => {
    hiss(0, 0.28, 700, 0.1);
    hiss(0.07, 0.3, 2200, 0.09);
    hiss(0.16, 0.26, 5200, 0.05, "highpass");
  },
  tick: () => tone(1700, { duration: 0.016, type: "square", gain: 0.018 }),
  twinkle: () => {
    bell(2093 + Math.random() * 700, 0, 0.05, 0.35);
    bell(3136 + Math.random() * 700, 0.05, 0.03, 0.3);
  },
  miss: () => {
    tone(420, { duration: 0.24, to: 120, gain: 0.12 });
    tone(130, { at: 0.24, duration: 0.14, to: 55, gain: 0.2 });
    hiss(0.24, 0.07, 500, 0.12, "lowpass");
  },
  boing: () => {
    tone(240, { duration: 0.13, to: 640, gain: 0.16 });
    tone(640, { at: 0.12, duration: 0.16, to: 360, gain: 0.12 });
  },
  pop: () => {
    hiss(0, 0.12, 1800, 0.18);
    tone(320, { duration: 0.09, to: 120, gain: 0.14 });
  },
  firework: () => {
    tone(1300, { duration: 0.25, to: 320, gain: 0.05 });
    hiss(0.05, 0.5, 5200, 0.07, "highpass");
  },
  ding: (pitch = G5) => bell(pitch, 0, 0.18, 1.4),
  // The box strains and rattles, the lid pops like a cork, then the sparkle and a "ta-da".
  reveal: () => {
    [0, 0.11, 0.2, 0.28, 0.35, 0.41, 0.46, 0.5].forEach((at) => hiss(at, 0.035, 2600, 0.12));
    tone(190, { duration: 0.52, to: 620, gain: 0.05 });
    tone(180, { at: 0.55, duration: 0.07, to: 1300, gain: 0.22 });
    hiss(0.55, 0.12, 2400, 0.26);
    [C5, E5, G5, C6, 1318.5, 1568].forEach((note, index) => bell(note, 0.63 + index * 0.06, 0.12, 0.8));
    [C5, E5, G5, C6].forEach((note) => bell(note, 1.05, 0.1, 2.2));
    hiss(0.63, 0.7, 6500, 0.04, "highpass");
  },
  // Something inside gets shaken, and squeaks.
  rattle: () => {
    [0, 0.05, 0.1, 0.15, 0.2].forEach((at) => hiss(at, 0.03, 2600, 0.14));
    tone(520, { at: 0.06, duration: 0.1, to: 1150, gain: 0.1 });
    tone(1150, { at: 0.16, duration: 0.12, to: 760, gain: 0.08 });
  },
  thud: (pitch = 140) => {
    tone(pitch, { duration: 0.13, to: pitch * 0.42, gain: 0.2 });
    hiss(0, 0.06, 450, 0.1, "lowpass");
  },
  // Little feet running away.
  skitter: () => {
    for (let i = 0; i < 14; i += 1) {
      tone(i % 2 ? 1150 : 900, { at: i * 0.055, duration: 0.03, type: "square", gain: 0.035 });
    }
  },
  error: () => {
    tone(196, { duration: 0.17, type: "square", gain: 0.07, cutoff: 1200 });
    tone(147, { at: 0.19, duration: 0.24, type: "square", gain: 0.07, cutoff: 1200 });
  },
  win: () => {
    [392, C5, E5, G5].forEach((note, index) => bell(note, index * 0.09, 0.14, 0.7));
    [C5, E5, G5, C6].forEach((note) => bell(note, 0.42, 0.1, 1.6));
  },
  ok: () => {
    bell(E5, 0, 0.14, 0.6);
    bell(G5, 0.12, 0.14, 0.9);
  },
  lose: () => {
    tone(392, { duration: 0.26, to: 370, type: "sawtooth", gain: 0.09, cutoff: 1100 });
    tone(349, { at: 0.28, duration: 0.26, to: 330, type: "sawtooth", gain: 0.09, cutoff: 1100 });
    tone(311, { at: 0.56, duration: 0.6, to: 220, type: "sawtooth", gain: 0.09, cutoff: 1100 });
  },
  fanfare: () => {
    [C5, C5, C5, E5, G5].forEach((note, index) => bell(note, index * 0.13, 0.14, 0.6));
    [C5, E5, G5, C6, 1568].forEach((note) => bell(note, 0.72, 0.1, 2.2));
    for (let i = 0; i < 8; i += 1) hiss(0.72 + i * 0.11, 0.07, 7000, 0.05, "highpass");
  },
  hoho: () => {
    tone(178, { duration: 0.2, to: 150, type: "sawtooth", gain: 0.2, cutoff: 520 });
    tone(165, { at: 0.26, duration: 0.2, to: 138, type: "sawtooth", gain: 0.2, cutoff: 520 });
    tone(150, { at: 0.52, duration: 0.34, to: 108, type: "sawtooth", gain: 0.2, cutoff: 520 });
  },
};

/** Plays a sound effect. Silent until the visitor has tapped something. */
export function playSound(name: Sfx, pitch?: number) {
  if (!ctx || ctx.state !== "running" || readMuted()) return;
  EFFECTS[name](pitch);
}

// ---------- Music ----------

const BEAT = 0.34;
const BARS = 16;

const G4 = 392;
const A4 = 440;
const B4 = 466.16; // B flat
const D5 = 587.33;
const BASS = [196, 174.61, 155.56, 146.83];

/** `frequency: 0` is a shake of the sleigh bells. */
type Note = { beat: number; frequency: number; gain: number; length: number };

/** «Щедрик»: the four-note pattern, then a falling bass, a voice above, and a high echo. */
const SONG: Note[] = (() => {
  const notes: Note[] = [];
  const pattern = (bar: number, pitches: number[], gain: number) => {
    [0, 1, 1.5, 2].forEach((offset, index) => {
      notes.push({ beat: bar * 3 + offset, frequency: pitches[index], gain, length: 0.9 });
    });
  };
  for (let bar = 0; bar < BARS; bar += 1) {
    pattern(bar, [B4, A4, B4, G4], 0.5);
    if (bar >= 4) notes.push({ beat: bar * 3, frequency: BASS[bar % 4], gain: 0.55, length: 2.4 });
    if (bar >= 8 && bar < 12) pattern(bar, [D5, C5, D5, B4], 0.3);
    if (bar >= 12) pattern(bar, [B4 * 2, A4 * 2, B4 * 2, G4 * 2], 0.22);
    if (bar >= 4) {
      [0, 1, 2].forEach((offset) => {
        notes.push({ beat: bar * 3 + offset, frequency: 0, gain: offset === 0 ? 0.5 : 0.28, length: 0.09 });
      });
    }
  }
  return notes.sort((a, b) => a.beat - b.beat);
})();

/** Sleigh bells: two quick bright shakes. */
function jingle(start: number, gain: number, length: number) {
  if (!ctx) return;
  for (const offset of [0, 0.045]) {
    const source = ctx.createBufferSource();
    source.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 7200;
    filter.Q.value = 6;
    const env = ctx.createGain();
    env.gain.setValueAtTime(gain, start + offset);
    env.gain.exponentialRampToValueAtTime(0.0001, start + offset + length);
    source.connect(filter);
    filter.connect(env);
    env.connect(musicOut);
    source.start(start + offset, Math.random() * 0.5);
    source.stop(start + offset + length + 0.02);
  }
}

function startMusic() {
  if (!ctx || musicTimer !== undefined) return;
  let index = 0;
  let loopStart = ctx.currentTime + 0.15;
  musicTimer = window.setInterval(() => {
    if (!ctx || ctx.state !== "running") return;
    // After a long pause, pick the song up from now instead of rushing to catch up.
    if (loopStart + SONG[index].beat * BEAT < ctx.currentTime - 0.2) {
      loopStart = ctx.currentTime + 0.1 - SONG[index].beat * BEAT;
    }
    while (loopStart + SONG[index].beat * BEAT < ctx.currentTime + 0.4) {
      const { beat, frequency, gain, length } = SONG[index];
      if (frequency === 0) jingle(loopStart + beat * BEAT, gain * 0.16, length);
      else bell(frequency, loopStart + beat * BEAT, gain * 0.3, length, musicOut, true);
      index += 1;
      if (index === SONG.length) {
        index = 0;
        loopStart += BARS * 3 * BEAT;
      }
    }
  }, 120);
}
