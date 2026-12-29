import { dashReact, type DashMood } from './dash';
let audioCtx: AudioContext | null = null;

export function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => undefined);
  }
  return audioCtx;
}

/** Lets the music engine lower its volume while a jingle or spoken text is playing. */
let duckHook: ((ms: number) => void) | null = null;
export function setDuckHook(fn: ((ms: number) => void) | null): void {
  duckHook = fn;
}

export type ToneType =
  | 'goal'
  | 'kick'
  | 'whistle'
  | 'save'
  | 'coin'
  | 'badge'
  | 'levelup'
  | 'fact'
  | 'unlock';

/** One soft musical note: a short envelope so it never clicks. */
function note(ctx: AudioContext, freq: number, start: number, dur: number, type: OscillatorType, vol: number): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(vol, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

const DASH_MOOD: Partial<Record<ToneType, DashMood>> = {
  goal: 'cheer',
  save: 'oops',
  badge: 'celebrate',
  levelup: 'celebrate',
};

export function playTone(type: ToneType, enabled: boolean, delaySec = 0): void {
  // Dash reacts even when sound is off, so the feedback still shows.
  const mood = DASH_MOOD[type];
  if (mood && delaySec === 0) dashReact(mood);
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delaySec;

  // Reward jingles
  if (type === 'badge') {
    // sparkly rising arpeggio: C5 E5 G5 C6 E6
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      note(ctx, f, now + i * 0.085, 0.4, 'triangle', 0.16);
      note(ctx, f * 2, now + i * 0.085, 0.25, 'sine', 0.05);
    });
    duckHook?.(1300 + delaySec * 1000);
    return;
  }

  if (type === 'levelup') {
    // fanfare: three quick notes, a held note, then a bright chord
    [392, 392, 392].forEach((f, i) => note(ctx, f, now + i * 0.13, 0.16, 'square', 0.1));
    note(ctx, 523.25, now + 0.42, 0.45, 'square', 0.1);
    [523.25, 659.25, 783.99, 1046.5].forEach((f) => note(ctx, f, now + 0.9, 0.9, 'triangle', 0.14));
    duckHook?.(2200 + delaySec * 1000);
    return;
  }

  if (type === 'fact') {
    // glassy "ta-da" chime
    [1318.5, 1568, 1975.5, 2637].forEach((f, i) => {
      note(ctx, f, now + i * 0.1, 0.7, 'sine', 0.1);
      note(ctx, f * 2.01, now + i * 0.1, 0.35, 'sine', 0.025);
    });
    duckHook?.(1400 + delaySec * 1000);
    return;
  }

  if (type === 'unlock') {
    // cha-ching: quick coins then a sparkle
    [988, 1319, 1319].forEach((f, i) => note(ctx, f, now + i * 0.07, 0.18, 'square', 0.07));
    [1568, 1976, 2349].forEach((f, i) => note(ctx, f, now + 0.28 + i * 0.07, 0.4, 'triangle', 0.1));
    duckHook?.(1000 + delaySec * 1000);
    return;
  }

  if (type === 'kick') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.11);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
    return;
  }

  if (type === 'goal') {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = now + i * 0.08;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.3);
    });
    return;
  }

  if (type === 'coin') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.setValueAtTime(1174.66, now + 0.07);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.23);
    return;
  }

  if (type === 'whistle') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2450, now);
    osc.frequency.setValueAtTime(2650, now + 0.06);
    osc.frequency.setValueAtTime(2400, now + 0.12);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.23);
    return;
  }

  if (type === 'save') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.linearRampToValueAtTime(220, now + 0.18);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.21);
  }
}

export function playFrequencyPreview(hz: number, volumePct: number, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(hz, now);
  const amp = Math.max(0.02, Math.min(0.25, (volumePct / 100) * 0.24));
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(amp, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.46);
}

export function speakText(text: string, enabled: boolean, rate = 0.94): void {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    duckHook?.(5000);
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const ukVoice = voices.find((v) => v.lang.toLowerCase().startsWith('en-gb')) ?? voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    if (ukVoice) {
      utterance.voice = ukVoice;
    }
    utterance.lang = 'en-GB';
    utterance.rate = rate;
    utterance.pitch = 1.02;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore if speech synthesis is blocked
  }
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}
