/**
 * Penyimpanan Lokal Browser (localStorage) untuk UIBrain.
 * Menyimpan identitas pemain (Nama & NPM), pengaturan volume audio,
 * dan daftar ID kartu yang sudah berhasil dibuka (Gallery).
 */
import type { AudioSettings, PlayerProfile } from '../types/game';

const PROFILE_KEY = 'uibrain_player_profile_v1';
const AUDIO_KEY = 'uibrain_audio_settings_v1';
const UNLOCKED_KEY = 'uibrain_unlocked_cards_v1';

const DEFAULT_PROFILE: PlayerProfile = {
  nama: '',
  npm: '',
  programStudi: 'Sistem Informasi',
};

const DEFAULT_AUDIO: AudioSettings = {
  bgmVolume: 0.45,
  sfxVolume: 0.7,
  muted: false,
};

export function loadPlayerProfile(): PlayerProfile {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return { ...DEFAULT_PROFILE };
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    return {
      nama: typeof parsed.nama === 'string' ? parsed.nama : '',
      npm: typeof parsed.npm === 'string' ? parsed.npm : '',
      programStudi:
        typeof parsed.programStudi === 'string' && parsed.programStudi.trim()
          ? parsed.programStudi
          : 'Sistem Informasi',
    };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

export function savePlayerProfile(profile: PlayerProfile): void {
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Abaikan jika browser memblokir storage (mode incognito ketat)
  }
}

export function loadAudioSettings(): AudioSettings {
  try {
    const raw = window.localStorage.getItem(AUDIO_KEY);
    if (!raw) return { ...DEFAULT_AUDIO };
    const parsed = JSON.parse(raw) as Partial<AudioSettings>;
    return {
      bgmVolume: typeof parsed.bgmVolume === 'number' ? parsed.bgmVolume : DEFAULT_AUDIO.bgmVolume,
      sfxVolume: typeof parsed.sfxVolume === 'number' ? parsed.sfxVolume : DEFAULT_AUDIO.sfxVolume,
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : DEFAULT_AUDIO.muted,
    };
  } catch {
    return { ...DEFAULT_AUDIO };
  }
}

export function saveAudioSettings(audio: AudioSettings): void {
  try {
    window.localStorage.setItem(AUDIO_KEY, JSON.stringify(audio));
  } catch {
    // Abaikan error storage
  }
}

export function loadUnlockedCards(): number[] {
  try {
    const raw = window.localStorage.getItem(UNLOCKED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is number => typeof id === 'number');
  } catch {
    return [];
  }
}

export function addUnlockedCards(existing: number[], newlyUnlocked: number[]): number[] {
  const merged = Array.from(new Set([...existing, ...newlyUnlocked]));
  try {
    window.localStorage.setItem(UNLOCKED_KEY, JSON.stringify(merged));
  } catch {
    // Abaikan error storage
  }
  return merged;
}
