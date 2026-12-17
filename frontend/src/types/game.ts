export type ScreenName =
  | "menu"
  | "loading"
  | "mode"
  | "difficulty"
  | "arena"
  | "victory"
  | "gallery"
  | "options";

export type ThemeKey = "LECTURER" | "LOCATION" | "CLUB";

export type DifficultyKey = "EASY" | "MEDIUM" | "HARD";

export interface CardItem {
  id: number;
  title: string;
  theme: ThemeKey;
  description: string;
  sortOrder: number;
  imagePixel: string;
  imageReal: string;
  imageCard?: string;
}

export interface DeckCard extends CardItem {
  pairKey: number;
  uid: string;
}

export interface LeaderboardEntry {
  id: number;
  rank: number;
  playerName: string;
  studentId: string;
  studyProgram: string;
  theme: ThemeKey;
  difficulty: DifficultyKey;
  moves: number;
  timeSeconds: number;
  formattedTime: string;
  scorePoints: number;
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
}

export interface ScoreSubmitResponse {
  status: string;
  savedScore: LeaderboardEntry;
  boards: Record<string, LeaderboardEntry[]>;
  totalGamesPlayed: number;
}

export interface GameAppProps {
  cards: CardItem[];
  boards: Record<string, LeaderboardEntry[]>;
  lastSavedScore: LeaderboardEntry | null;
  onScoreSaved?: (response: ScoreSubmitResponse) => void;
}

export interface ModeOption {
  key: ThemeKey;
  title: string;
  /** Short mobile blurb shown on the Select Mode list panels. */
  blurb: string;
  folder: "lecturers" | "locations" | "clubs";
  accent: string;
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
  accent: string;
}

export const MODE_OPTIONS: ModeOption[] = [
  {
    key: "LECTURER",
    title: "Lecturers",
    blurb: "Kenali dosen UIB",
    folder: "lecturers",
    accent: "#7ee0d2",
  },
  {
    key: "LOCATION",
    title: "Locations",
    blurb: "Jelajahi kampus UIB",
    folder: "locations",
    accent: "#94a8f3",
  },
  {
    key: "CLUB",
    title: "UKM",
    blurb: "Kenali organisasi kampus",
    folder: "clubs",
    accent: "#b893ea",
  },
];

export const MODE_BY_KEY: Record<ThemeKey, ModeOption> = {
  LECTURER: MODE_OPTIONS[0],
  LOCATION: MODE_OPTIONS[1],
  CLUB: MODE_OPTIONS[2],
};

export const DIFFICULTY_OPTIONS: Record<DifficultyKey, DifficultyOption> = {
  EASY: {
    key: "EASY",
    label: "Easy",
    gridLabel: "2×3",
    pairs: 3,
    totalCards: 6,
    cols: 3,
    rows: 2,
    timeLimitSec: 60,
    sliderT: 0.16,
    accent: "#7ee0d2",
  },
  MEDIUM: {
    key: "MEDIUM",
    label: "Medium",
    gridLabel: "3×4",
    pairs: 6,
    totalCards: 12,
    cols: 4,
    rows: 3,
    timeLimitSec: 120,
    sliderT: 0.5,
    accent: "#94a8f3",
  },
  HARD: {
    key: "HARD",
    label: "Hard",
    gridLabel: "4×4",
    pairs: 8,
    totalCards: 16,
    cols: 4,
    rows: 4,
    timeLimitSec: 180,
    sliderT: 0.84,
    accent: "#ea90a6",
  },
};

export function estimateScore(
  moves: number,
  elapsedSeconds: number,
  difficulty: DifficultyKey,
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
  const movePenalty = Math.max(0, moves - idealMovesMap[difficulty]) * 35;
  const timePenalty = Math.max(0, elapsedSeconds) * 8;
  return Math.max(150, baseMap[difficulty] - movePenalty - timePenalty);
}

export function formatDuration(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}
