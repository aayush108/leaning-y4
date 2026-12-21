import { getAudioContext, setDuckHook } from './audio';

/**
 * Background music, generated live with the Web Audio API.
 * No audio files: it works offline, has no licensing issues, and stays tiny.
 *
 * A gentle 8-bar loop in C major (C - G - Am - F - C - G - F - G) with a bass line,
 * a plucky arpeggio and soft drums. It is deliberately quiet so that it never
 * competes with reading the questions.
 */

const BPM = 112;
const STEP = 60 / BPM / 2; // one eighth note, in seconds
const STEPS_PER_BAR = 8;
const LOOK_AHEAD = 0.25; // seconds scheduled in advance
const MASTER_VOLUME = 0.55;
const DUCKED_VOLUME = 0.16;

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

// Chords as close-voiced MIDI notes, plus the bass root for each bar
const BARS: { chord: number[]; bass: number }[] = [
  { chord: [60, 64, 67], bass: 36 }, // C
  { chord: [59, 62, 67], bass: 43 }, // G
  { chord: [57, 60, 64], bass: 45 }, // Am
  { chord: [57, 60, 65], bass: 41 }, // F
  { chord: [60, 64, 67], bass: 36 }, // C
  { chord: [59, 62, 67], bass: 43 }, // G
  { chord: [57, 60, 65], bass: 41 }, // F
  { chord: [59, 62, 67], bass: 43 }, // G (leads back to C)
];

// Which chord note (0-5 = three notes, then the same three an octave up) to play on each eighth
const ARP_A = [0, 2, 4, 2, 1, 3, 5, 3];
const ARP_B = [0, 2, 4, 5, 4, 2, 3, 1];

let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
let timer: number | null = null;
let nextTime = 0;
let step = 0;
let wanted = false; // the player wants music on
let running = false;
let duckTimer: number | null = null;
let unlockArmed = false;

function note(ctx: AudioContext, freq: number, start: number, dur: number, type: OscillatorType, vol: number, lowpass?: number): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(vol, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  let tail: AudioNode = osc;
  if (lowpass) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    osc.connect(filter);
    tail = filter;
  }
  tail.connect(gain);
  gain.connect(master!);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

function kick(ctx: AudioContext, start: number): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(130, start);
  osc.frequency.exponentialRampToValueAtTime(45, start + 0.12);
  gain.gain.setValueAtTime(0.22, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
  osc.connect(gain);
  gain.connect(master!);
  osc.start(start);
  osc.stop(start + 0.18);
}

function hat(ctx: AudioContext, start: number, vol: number): void {
  if (!noise) return;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 7000;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.05);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master!);
  src.start(start);
  src.stop(start + 0.06);
}

function scheduleStep(ctx: AudioContext, stepIndex: number, time: number): void {
  const bar = Math.floor(stepIndex / STEPS_PER_BAR) % BARS.length;
  const inBar = stepIndex % STEPS_PER_BAR;
  const { chord, bass } = BARS[bar];

  // Bass: root on beats 1 and 3, with a little bounce
  if (inBar === 0) note(ctx, mtof(bass), time, STEP * 3.6, 'triangle', 0.2);
  if (inBar === 3) note(ctx, mtof(bass + 12), time, STEP * 1.2, 'triangle', 0.09);
  if (inBar === 4) note(ctx, mtof(bass), time, STEP * 3.2, 'triangle', 0.17);
  if (inBar === 6) note(ctx, mtof(bass + 7), time, STEP * 1.5, 'triangle', 0.09);

  // Plucky arpeggio (every other bar gets a slightly different shape)
  const tones = [...chord, ...chord.map((n) => n + 12)];
  const pattern = bar % 2 === 0 ? ARP_A : ARP_B;
  note(ctx, mtof(tones[pattern[inBar]]), time, STEP * 1.7, 'square', 0.045, 2600);

  // Soft drums
  if (inBar === 0 || inBar === 4) kick(ctx, time);
  hat(ctx, time, inBar % 2 === 1 ? 0.05 : 0.025);
}

function tick(): void {
  const ctx = getAudioContext();
  if (!ctx || !running) return;
  while (nextTime < ctx.currentTime + LOOK_AHEAD) {
    scheduleStep(ctx, step, Math.max(nextTime, ctx.currentTime));
    step = (step + 1) % (BARS.length * STEPS_PER_BAR);
    nextTime += STEP;
  }
}

function makeNoise(ctx: AudioContext): AudioBuffer {
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.1), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function begin(): void {
  const ctx = getAudioContext();
  if (!ctx || running) return;
  if (!master) {
    master = ctx.createGain();
    master.connect(ctx.destination);
  }
  if (!noise) noise = makeNoise(ctx);
  const now = ctx.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(0.0001, now);
  master.gain.linearRampToValueAtTime(MASTER_VOLUME, now + 1.2); // gentle fade-in
  running = true;
  nextTime = now + 0.1;
  tick();
  timer = window.setInterval(tick, 40);
}

function halt(): void {
  const ctx = getAudioContext();
  if (timer !== null) {
    window.clearInterval(timer);
    timer = null;
  }
  running = false;
  if (ctx && master) {
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0.0001, now + 0.35);
  }
}

/** Browsers only allow sound after a tap or key press, so wait for the first one. */
function armUnlock(): void {
  if (unlockArmed || typeof window === 'undefined') return;
  unlockArmed = true;
  const unlock = () => {
    const ctx = getAudioContext(); // also resumes a suspended context
    if (ctx && wanted && !running) begin();
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock);
}

function onVisibility(): void {
  if (document.hidden) {
    if (running) halt();
  } else if (wanted && !running) {
    begin();
  }
}

/** Turn the background music on (safe to call repeatedly). */
export function startMusic(): void {
  if (typeof window === 'undefined') return;
  wanted = true;
  armUnlock();
  document.removeEventListener('visibilitychange', onVisibility);
  document.addEventListener('visibilitychange', onVisibility);
  if (!document.hidden) begin();
}

/** Fade the music out and stop scheduling notes. */
export function stopMusic(): void {
  wanted = false;
  if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVisibility);
  halt();
}

export function isMusicRunning(): boolean {
  return running;
}

/** Briefly lower the music so jingles and spoken text can be heard clearly. */
export function duckMusic(ms: number): void {
  const ctx = getAudioContext();
  if (!ctx || !master || !running) return;
  const now = ctx.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setTargetAtTime(DUCKED_VOLUME, now, 0.05);
  if (duckTimer !== null) window.clearTimeout(duckTimer);
  duckTimer = window.setTimeout(() => {
    duckTimer = null;
    const c = getAudioContext();
    if (c && master && running) {
      master.gain.cancelScheduledValues(c.currentTime);
      master.gain.setTargetAtTime(MASTER_VOLUME, c.currentTime, 0.4);
    }
  }, ms);
}

setDuckHook(duckMusic);
