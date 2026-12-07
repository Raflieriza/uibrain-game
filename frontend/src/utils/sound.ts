/**
 * Mesin Audio Offline (Web Audio API) untuk UIBrain.
 * Menghasilkan efek suara (SFX) dan musik latar kosmik (BGM) secara real-time
 * tanpa bergantung pada file MP3 eksternal atau koneksi internet.
 */
import type { AudioSettings } from '../types/game';

let audioCtx: AudioContext | null = null;
let bgmTimer: number | null = null;
let bgmStep = 0;

let settings: AudioSettings = {
  bgmVolume: 0.45,
  sfxVolume: 0.7,
  muted: false,
};

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function applyAudioSettings(next: AudioSettings): void {
  settings = { ...next };
  if (settings.muted || settings.bgmVolume <= 0.01) {
    stopBgm();
  }
}

export function getAudioSettings(): AudioSettings {
  return { ...settings };
}

function playTone(
  freq: number,
  type: OscillatorType,
  duration: number,
  baseVolume: number,
  isBgm = false
): void {
  if (settings.muted) return;
  const scale = isBgm ? settings.bgmVolume : settings.sfxVolume;
  const finalVol = baseVolume * scale;
  if (finalVol <= 0.002) return;

  try {
    const ctx = getContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(finalVol, ctx.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration + 0.02);
  } catch {
    // Abaikan jika browser belum mengizinkan audio sebelum interaksi pengguna
  }
}

/* ========================================================================= */
/* EFEK SUARA INTERAKTIF (SFX)                                               */
/* ========================================================================= */
export function playClick(): void {
  playTone(580, 'triangle', 0.09, 0.14);
}

export function playHover(): void {
  playTone(720, 'sine', 0.06, 0.05);
}

export function playSliderTick(): void {
  playTone(660, 'sine', 0.08, 0.12);
}

export function playCardFlip(): void {
  playTone(420, 'triangle', 0.11, 0.14);
}

export function playCardMatch(): void {
  playTone(523.25, 'sine', 0.16, 0.16); // C5
  window.setTimeout(() => playTone(659.25, 'sine', 0.18, 0.18), 75); // E5
  window.setTimeout(() => playTone(783.99, 'triangle', 0.28, 0.2), 155); // G5
}

export function playCardMismatch(): void {
  playTone(280, 'sawtooth', 0.14, 0.07);
  window.setTimeout(() => playTone(215, 'sawtooth', 0.18, 0.07), 110);
}

export function playGameStart(): void {
  playTone(440, 'triangle', 0.14, 0.15);
  window.setTimeout(() => playTone(554.37, 'triangle', 0.18, 0.16), 90);
  window.setTimeout(() => playTone(659.25, 'sine', 0.26, 0.18), 180);
}

export function playVictory(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    window.setTimeout(() => playTone(freq, 'triangle', 0.3, 0.2), idx * 115);
  });
}

export function playTimeUp(): void {
  const notes = [392.0, 349.23, 293.66];
  notes.forEach((freq, idx) => {
    window.setTimeout(() => playTone(freq, 'sawtooth', 0.25, 0.09), idx * 140);
  });
}

/* ========================================================================= */
/* MUSIK LATAR KOSMIK (AMBIENT BGM)                                          */
/* ========================================================================= */
const COSMIC_ARPEGGIO = [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 349.23];

export function startBgm(): void {
  if (typeof window === 'undefined') return;
  if (settings.muted || settings.bgmVolume <= 0.01) return;
  if (bgmTimer !== null) return;

  bgmTimer = window.setInterval(() => {
    if (settings.muted || settings.bgmVolume <= 0.01) return;
    const freq = COSMIC_ARPEGGIO[bgmStep % COSMIC_ARPEGGIO.length];
    bgmStep += 1;
    playTone(freq, 'sine', 0.65, 0.075, true);
  }, 720);
}

export function stopBgm(): void {
  if (bgmTimer !== null) {
    window.clearInterval(bgmTimer);
    bgmTimer = null;
  }
}
