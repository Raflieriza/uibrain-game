/**
 * Screen 4 - Difficulty Level (slider tetap, visual pixel).
 */
import { AnimatePresence, motion } from 'framer-motion';
import {
  DIFFICULTY_OPTIONS,
  MODE_OPTIONS,
  type DifficultyKey,
  type ThemeKey,
} from '../../types/game';
import { CurvedDifficultySlider } from '../cosmic/CurvedDifficultySlider';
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
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.28 }}
      className="mx-auto flex min-h-screen w-full max-w-4xl flex-col items-center justify-between px-5 py-6 sm:px-8 sm:py-8"
    >
      <header className="flex w-full flex-wrap items-center justify-between gap-3">
        <OrnateButton variant="cosmic" size="sm" onClick={onBack}>
          Ganti Mode
        </OrnateButton>

        <span className="px-badge px-badge-cyan">Mode: {modeMeta.title}</span>
      </header>

      <div className="mt-4 text-center">
        <h1 className="font-display text-base text-[#f8f7fc] drop-shadow-[3px_3px_0_#04031a] sm:text-2xl">
          DIFFICULTY LEVEL
        </h1>
        <p className="mt-3 font-body text-xs font-semibold text-[#eef2ff] sm:text-sm">
          Geser berlian di sepanjang lengkungan untuk memilih ukuran papan kartu.
        </p>
      </div>

      <div className="my-2 flex w-full flex-col items-center justify-center px-2 py-2 sm:py-4">
        <CurvedDifficultySlider value={difficulty} onChange={onChangeDifficulty} />
      </div>

      <div
        className={`flex w-full max-w-2xl flex-col items-center gap-5 border-[3px] bg-[#12103a]/95 p-5 shadow-[5px_5px_0_#04031a] transition-colors duration-200 sm:flex-row sm:justify-between sm:p-6 px-corners ${panelBorder}`}
      >
        <div className="flex shrink-0 flex-col items-center gap-2 border-[3px] border-white/20 bg-[#0c092a] px-4 py-3 shadow-[3px_3px_0_#04031a]">
          <span className="font-pixel-soft text-sm tracking-wider text-[#d8d4f2] uppercase">
            Papan {diffMeta.gridLabel}
          </span>
          <AnimatePresence mode="wait">
            <motion.div
              key={difficulty}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.18 }}
              className="grid gap-1.5"
              style={{
                gridTemplateColumns: `repeat(${diffMeta.cols}, minmax(0, 1fr))`,
              }}
              aria-hidden="true"
            >
              {Array.from({ length: diffMeta.totalCards }).map((_, idx) => (
                <motion.span
                  key={idx}
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.015, duration: 0.15 }}
                  className="h-4 w-4 border-2"
                  style={{
                    borderColor: diffMeta.accent,
                    backgroundColor: 'rgba(255, 255, 255, 0.12)',
                    boxShadow: '1px 1px 0 #04031a',
                  }}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex flex-1 flex-col items-center text-center sm:items-start sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold sm:justify-start">
            <span
              className="border-2 border-[#120b2e] px-3 py-1 font-pixel-soft text-sm text-[#120b2e] shadow-[2px_2px_0_#04031a]"
              style={{ backgroundColor: diffMeta.accent }}
            >
              {diffMeta.label}: {diffMeta.totalCards} Kartu
            </span>
            <span className="border-2 border-[#7c5cff] bg-[#130b2e] px-3 py-1 font-mono-num text-[#f8f7fc] shadow-[2px_2px_0_#04031a]">
              Waktu: {diffMeta.timeLimitSec} Detik
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.p
              key={difficulty}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="mt-2.5 font-body text-sm text-[#e8e6fa]"
            >
              {diffMeta.description}
            </motion.p>
          </AnimatePresence>

          <div className="mt-4 w-full sm:w-auto">
            <OrnateButton variant="gold" size="lg" onClick={handleLaunch}>
              MULAI ARENA
            </OrnateButton>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
