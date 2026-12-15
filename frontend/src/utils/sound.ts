import type { AudioSettings } from '../types/game';

export type BgmTrack = 'menu' | 'game';

const TRACK_URLS: Record<BgmTrack, string> = {
  menu: '/audio/bgm-menu.mp3',
  game: '/audio/bgm-game.mp3',
};
const CLICK_SFX_URL = '/audio/click.mp3';

let audioCtx: AudioContext | null = null;
let clickBuffer: AudioBuffer | null = null;
let clickLoadPromise: Promise<void> | null = null;
let activeTrack: BgmTrack = 'menu';
const bgmElements: Partial<Record<BgmTrack, HTMLAudioElement>> = {};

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

function getBgmAudio(track: BgmTrack): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  let el = bgmElements[track];
  if (!el) {
    el = new Audio(TRACK_URLS[track]);
    el.loop = true;
    el.preload = track === 'menu' ? 'auto' : 'none';
    bgmElements[track] = el;
  }
  return el;
}

function ensureClickBuffer(ctx: AudioContext): void {
  if (clickBuffer || clickLoadPromise) return;
  clickLoadPromise = fetch(CLICK_SFX_URL)
    .then((resp) => (resp.ok ? resp.arrayBuffer() : Promise.reject(new Error('click fetch failed'))))
    .then((buf) => ctx.decodeAudioData(buf))
    .then((decoded) => {
      clickBuffer = decoded;
    })
    .catch(() => {
      clickLoadPromise = null;
    });
}

function syncBgmPlayback(): void {
  const current = getBgmAudio(activeTrack);
  const otherTrack: BgmTrack = activeTrack === 'menu' ? 'game' : 'menu';
  const other = bgmElements[otherTrack];

  if (other && !other.paused) {
    other.pause();
    other.currentTime = 0;
  }

  if (!current) return;
  const effectiveVolume = settings.muted ? 0 : Math.max(0, Math.min(1, settings.bgmVolume));
  current.volume = effectiveVolume;
  current.muted = settings.muted;

  if (settings.muted || effectiveVolume <= 0.005) {
    if (!current.paused) {
      current.pause();
    }
    return;
  }

  if (current.paused) {
    // Browser autoplay policies may reject before the first user gesture.
    current.play().catch(() => {});
  }
}

export function applyAudioSettings(next: AudioSettings): void {
  settings = { ...next };
  syncBgmPlayback();
}

export function getAudioSettings(): AudioSettings {
  return { ...settings };
}

export function setBgmTrack(track: BgmTrack): void {
  const changed = activeTrack !== track;
  activeTrack = track;
  if (changed) {
    const nextAudio = getBgmAudio(track);
    if (nextAudio) {
      nextAudio.currentTime = 0;
    }
  }
  syncBgmPlayback();
}

export function startBgm(track?: BgmTrack): void {
  if (track) {
    setBgmTrack(track);
    return;
  }
  syncBgmPlayback();
}

export function stopBgm(): void {
  Object.values(bgmElements).forEach((el) => {
    if (el && !el.paused) {
      el.pause();
    }
  });
}

function playTone(
  freq: number,
  type: OscillatorType,
  duration: number,
  baseVolume: number
): void {
  if (settings.muted) return;
  const finalVol = baseVolume * settings.sfxVolume;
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
    // Ignore playback errors before the first user interaction.
  }
}

export function playClick(): void {
  if (typeof window === 'undefined' || settings.muted || settings.sfxVolume <= 0.005) return;
  const ctx = getContext();
  if (ctx) {
    ensureClickBuffer(ctx);
    if (clickBuffer) {
      try {
        const src = ctx.createBufferSource();
        const gain = ctx.createGain();
        src.buffer = clickBuffer;
        gain.gain.value = Math.max(0, Math.min(1, settings.sfxVolume));
        src.connect(gain);
        gain.connect(ctx.destination);
        src.start();
        return;
      } catch {
        // Fallback to synthetic click tone if buffer playback fails.
      }
    }
  }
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
  playTone(523.25, 'sine', 0.16, 0.16);
  window.setTimeout(() => playTone(659.25, 'sine', 0.18, 0.18), 75);
  window.setTimeout(() => playTone(783.99, 'triangle', 0.28, 0.2), 155);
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
