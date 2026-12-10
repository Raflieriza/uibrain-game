export type ScreenName =
  | 'menu'
  | 'loading'
  | 'mode'
  | 'difficulty'
  | 'arena'
  | 'victory'
  | 'gallery'
  | 'options';

export type ThemeKey = 'DOSEN' | 'FASILITAS' | 'ORGANISASI';

export type DifficultyKey = 'EASY' | 'MEDIUM' | 'HARD';

export interface CardItem {
  id: number;
  title: string;
  theme: ThemeKey;
  category: string;
  subtitle: string;
  description: string;
  accentColor: string;
  sortOrder: number;
  imagePixel: string;
  imageReal: string;
}

export interface DeckCard extends CardItem {
  pairKey: number;
  uid: string;
}

export interface LeaderboardEntry {
  id: number;
  rank: number;
  playerName: string;
  npm: string;
  programStudi: string;
  theme: ThemeKey;
  difficulty: DifficultyKey;
  moves: number;
  timeSeconds: number;
  formattedTime: string;
  scorePoints: number;
}

export interface CampusMeta {
  university: string;
  faculty: string;
  year: number;
  totalGamesPlayed: number;
}

export interface AudioSettings {
  bgmVolume: number;
  sfxVolume: number;
  muted: boolean;
}

export interface GameResult {
  theme: ThemeKey;
  difficulty: DifficultyKey;
  moves: number;
  elapsedSeconds: number;
  estimatedScore: number;
  unlockedIds: number[];
}

export interface ScoreSubmitResponse {
  status: string;
  savedScore: LeaderboardEntry;
  boards: Record<string, LeaderboardEntry[]>;
  totalGamesPlayed: number;
}

export interface GameIndexProps {
  cards: CardItem[];
  boards: Record<string, LeaderboardEntry[]>;
  lastSavedScore: LeaderboardEntry | null;
  campusMeta: CampusMeta;
  onScoreSaved?: (response: ScoreSubmitResponse) => void;
}

export interface ModeOption {
  key: ThemeKey;
  title: string;
  shortTitle: string;
  folder: 'dosen' | 'fasilitas' | 'ukm';
  subtitle: string;
  accent: string;
  badge: string;
}

export interface DifficultyOption {
  key: DifficultyKey;
  label: string;
  gridLabel: string;
  pairs: number;
  totalCards: number;
  cols: number;
  rows: number;
  timeLimitSec: number;
  sliderT: number;
  description: string;
  accent: string;
}

export const MODE_OPTIONS: ModeOption[] = [
  {
    key: 'DOSEN',
    title: 'Dosen UIB',
    shortTitle: 'Dosen',
    folder: 'dosen',
    subtitle: 'Kenali jajaran dosen & akademisi pengajar di UIB.',
    accent: '#4fd1c5',
    badge: 'KATEGORI 01',
  },
  {
    key: 'FASILITAS',
    title: 'Fasilitas & Gedung UIB',
    shortTitle: 'Fasilitas',
    folder: 'fasilitas',
    subtitle: 'Jelajahi gedung rektorat, lab komputer, hingga sport hall.',
    accent: '#38f2c7',
    badge: 'KATEGORI 02',
  },
  {
    key: 'ORGANISASI',
    title: 'UKM & HMPS UIB',
    shortTitle: 'UKM & HMPS',
    folder: 'ukm',
    subtitle: 'Temukan HMPS, BEM Universitas, serta beragam UKM aktif.',
    accent: '#81e6d9',
    badge: 'KATEGORI 03',
  },
];

export const DIFFICULTY_OPTIONS: Record<DifficultyKey, DifficultyOption> = {
  EASY: {
    key: 'EASY',
    label: 'Easy',
    gridLabel: '2×3',
    pairs: 3,
    totalCards: 6,
    cols: 3,
    rows: 2,
    timeLimitSec: 60,
    sliderT: 0.16,
    description: 'Grid 2×3 (6 kartu / 3 pasang). Cocok untuk pemanasan cepat!',
    accent: '#4fd1c5',
  },
  MEDIUM: {
    key: 'MEDIUM',
    label: 'Medium',
    gridLabel: '3×4',
    pairs: 6,
    totalCards: 12,
    cols: 4,
    rows: 3,
    timeLimitSec: 120,
    sliderT: 0.5,
    description: 'Grid 3×4 (12 kartu / 6 pasang). Tantangan memori seimbang.',
    accent: '#c084fc',
  },
  HARD: {
    key: 'HARD',
    label: 'Hard',
    gridLabel: '4×4',
    pairs: 8,
    totalCards: 16,
    cols: 4,
    rows: 4,
    timeLimitSec: 180,
    sliderT: 0.84,
    description: 'Grid 4×4 (16 kartu / 8 pasang). Uji fokus dan ketajaman ingatan!',
    accent: '#fbbf24',
  },
};

export function estimateScore(
  moves: number,
  elapsedSeconds: number,
  difficulty: DifficultyKey
): number {
  const baseMap: Record<DifficultyKey, number> = {
    EASY: 1000,
    MEDIUM: 2000,
    HARD: 3500,
  };
  const idealMovesMap: Record<DifficultyKey, number> = {
    EASY: 3,
    MEDIUM: 6,
    HARD: 8,
  };
  const base = baseMap[difficulty];
  const ideal = idealMovesMap[difficulty];
  const movePenalty = Math.max(0, moves - ideal) * 35;
  const timePenalty = Math.max(0, elapsedSeconds) * 8;
  return Math.max(150, base - movePenalty - timePenalty);
}

export function formatDuration(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
