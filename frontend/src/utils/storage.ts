import type { AudioSettings } from "../types/game";

const DEFAULT_AUDIO: AudioSettings = {
  bgmVolume: 0.45,
  sfxVolume: 0.7,
  muted: false,
};

export function getDefaultAudioSettings(): AudioSettings {
  return { ...DEFAULT_AUDIO };
}
