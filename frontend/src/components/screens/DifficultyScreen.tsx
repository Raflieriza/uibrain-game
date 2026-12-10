import { AnimatePresence, motion } from 'framer-motion';
import {
  DIFFICULTY_OPTIONS,
  MODE_OPTIONS,
  estimateScore,
  type DifficultyKey,
  type ThemeKey,
} from '../../types/game';
import { CurvedDifficultySlider } from '../cosmic/CurvedDifficultySlider';
import { MythicBadge } from '../cosmic/MythicBadge';
import { OrnateButton } from '../cosmic/OrnateButton';
import { playGameStart } from '../../utils/sound';

interface DifficultyScreenProps {
  theme: ThemeKey;
  difficulty: DifficultyKey;
  onChangeDifficulty: (level: DifficultyKey) => void;
  onStartGame: () => void;
  onBack: () => void;
}

export function DifficultyScreen({
  theme,
  difficulty,
  onChangeDifficulty,
  onStartGame,
  onBack,
}: DifficultyScreenProps) {
  const modeMeta = MODE_OPTIONS.find((m) => m.key === theme) ?? MODE_OPTIONS[0];
  const diffMeta = DIFFICULTY_OPTIONS[difficulty];
  const baseMaxScore = estimateScore(diffMeta.pairs, 0, difficulty);

  const handleLaunch = () => {
    playGameStart();
    onStartGame();
  };

  const panelBorder =
    difficulty === 'EASY'
      ? 'border-[#5eead4]'
      : difficulty === 'MEDIUM'
        ? 'border-[#e8bcf5]'
        : 'border-[#f6d365]';

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="mx-auto flex min-h-[100dvh] w-full max-w-[1440px] flex-col items-center justify-between px-14 py-7"
    >
      <header className="flex w-full flex-wrap items-center justify-between gap-3">
        <OrnateButton variant="gold" size="sm" onClick={onBack}>
          Ganti Mode
        </OrnateButton>

        <MythicBadge tone="cyan">Mode: {modeMeta.title}</MythicBadge>
      </header>

      <div className="mt-2 text-center">
        <h1 className="font-display text-2xl text-[#f8f7fc] drop-shadow-[3px_3px_0_#04031a]">
          DIFFICULTY LEVEL
        </h1>
        <p className="mt-2.5 font-body text-sm font-semibold text-[#eef2ff]">
          Geser berlian di sepanjang lengkungan untuk memilih ukuran papan kartu.
        </p>
      </div>

      <div className="my-1 flex w-full flex-col items-center justify-center px-2 py-1">
        <CurvedDifficultySlider value={difficulty} onChange={onChangeDifficulty} />
      </div>

      <div
        className={`cosmic-read-panel flex w-full max-w-4xl flex-row items-center justify-between gap-6 p-6 transition-colors duration-200 ${panelBorder}`}
      >
        <div className="flex shrink-0 flex-col items-center gap-2 border border-white/15 bg-[#0b0926]/85 px-4 py-3">
          <span className="font-pixel-soft text-sm tracking-wider text-[#d8d4f2] uppercase">
            Papan {diffMeta.gridLabel}
          </span>
          <AnimatePresence mode="wait">
            <motion.div
              key={difficulty}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.16 }}
              className="grid gap-1.5"
              style={{
                gridTemplateColumns: `repeat(${diffMeta.cols}, minmax(0, 1fr))`,
              }}
              aria-hidden="true"
            >
              {Array.from({ length: diffMeta.totalCards }).map((_, idx) => (
                <motion.span
                  key={idx}
                  initial={{ opacity: 0, scale: 0.75 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.012, duration: 0.14 }}
                  className="h-3.5 w-3.5 border"
                  style={{
                    borderColor: diffMeta.accent,
                    backgroundColor: 'rgba(255, 255, 255, 0.14)',
                  }}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex flex-1 flex-col items-start text-left">
          <div className="flex flex-wrap items-center justify-start gap-2 text-xs font-bold">
            <span
              className="px-2.5 py-1 font-pixel-soft text-sm text-[#120b2e]"
              style={{ backgroundColor: diffMeta.accent }}
            >
              {diffMeta.label}: {diffMeta.totalCards} Kartu
            </span>
            <span className="border border-[#7c5cff]/75 bg-[#0e0b2e] px-2.5 py-1 font-mono-num text-[#f8f7fc]">
              Waktu: {diffMeta.timeLimitSec} Detik
            </span>
            <span className="border border-[#f6d365]/65 bg-[#1b1442] px-2.5 py-1 font-mono-num text-[#fde68a]">
              Skor Maks: {baseMaxScore}
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.p
              key={difficulty}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="mt-2.5 font-body text-sm text-[#e8e6fa]"
            >
              {diffMeta.description}
            </motion.p>
          </AnimatePresence>

          <div className="mt-4 w-auto">
            <OrnateButton variant="green" size="lg" onClick={handleLaunch}>
              MULAI ARENA
            </OrnateButton>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
