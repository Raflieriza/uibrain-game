/**
 * Screen 4 - Difficulty Level (Referensi Figma Frame 10).
 * Menampilkan CurvedDifficultySlider melayang terbuka di atas langit kosmik,
 * pratinjau visual ukuran grid kartu animasi (2x3 / 3x4 / 4x4),
 * dan tombol MULAI ARENA emas.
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

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto flex min-h-screen w-full max-w-4xl flex-col items-center justify-between px-5 py-6 sm:px-8 sm:py-8"
    >
      <header className="flex w-full flex-wrap items-center justify-between gap-3">
        <OrnateButton variant="cosmic" size="sm" onClick={onBack}>
          Ganti Mode
        </OrnateButton>

        <span className="rounded-xl border border-[#c4b5fd]/50 bg-[#100c36]/90 px-3.5 py-2 text-xs font-bold text-[#99f6e4]">
          Mode: {modeMeta.title}
        </span>
      </header>

      <div className="mt-4 text-center">
        <h1 className="font-display text-xl text-[#f8f7fc] drop-shadow-[0_3px_12px_rgba(8,10,48,0.88)] sm:text-3xl">
          DIFFICULTY LEVEL
        </h1>
        <p className="mt-2 text-xs font-semibold text-[#eef2ff] drop-shadow-[0_2px_8px_rgba(8,10,48,0.92)] sm:text-sm">
          Geser berlian di sepanjang lengkungan untuk memilih ukuran papan kartu.
        </p>
      </div>

      {/* Curved Arc Slider melayang terbuka di atas langit kosmik (tanpa kotak gelap) */}
      <div className="my-2 flex w-full flex-col items-center justify-center px-2 py-2 sm:py-4">
        <CurvedDifficultySlider value={difficulty} onChange={onChangeDifficulty} />
      </div>

      {/* Ringkasan Level dengan pratinjau mini-grid animasi & nuansa warna sesuai tingkat kesulitan */}
      <div
        className={`flex w-full max-w-2xl flex-col items-center gap-5 rounded-2xl border-2 p-5 shadow-xl transition-colors duration-300 sm:flex-row sm:justify-between sm:p-6 ${
          difficulty === 'EASY'
            ? 'border-[#5eead4]/75 bg-gradient-to-br from-[#103848]/95 to-[#0d1e3b]/95'
            : difficulty === 'MEDIUM'
              ? 'border-[#e8bcf5]/75 bg-gradient-to-br from-[#231b63]/95 to-[#131248]/95'
              : 'border-[#f6d365]/80 bg-gradient-to-br from-[#33214d]/95 to-[#19123d]/95'
        }`}
      >
        {/* Pratinjau Mini-Grid Kartu (2x3 / 3x4 / 4x4) */}
        <div className="flex shrink-0 flex-col items-center gap-2 rounded-xl border border-white/15 bg-[#0c092a]/85 px-4 py-3">
          <span className="font-mono-num text-[10px] font-bold tracking-wider text-[#d8d4f2] uppercase">
            Papan {diffMeta.gridLabel}
          </span>
          <AnimatePresence mode="wait">
            <motion.div
              key={difficulty}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.22 }}
              className="grid gap-1.5"
              style={{
                gridTemplateColumns: `repeat(${diffMeta.cols}, minmax(0, 1fr))`,
              }}
              aria-hidden="true"
            >
              {Array.from({ length: diffMeta.totalCards }).map((_, idx) => (
                <motion.span
                  key={idx}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.015, duration: 0.18 }}
                  className="h-4 w-4 rounded-[4px] border"
                  style={{
                    borderColor: diffMeta.accent,
                    backgroundColor: 'rgba(255, 255, 255, 0.12)',
                  }}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Detail & Tombol Mulai */}
        <div className="flex flex-1 flex-col items-center text-center sm:items-start sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold sm:justify-start">
            <span
              className="rounded-md px-3 py-1 text-[#120b2e]"
              style={{ backgroundColor: diffMeta.accent }}
            >
              {diffMeta.label}: {diffMeta.totalCards} Kartu
            </span>
            <span className="rounded-md border border-[#7c5cff] bg-[#130b2e] px-3 py-1 font-mono-num text-[#f8f7fc]">
              Waktu: {diffMeta.timeLimitSec} Detik
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.p
              key={difficulty}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="mt-2.5 text-sm text-[#e8e6fa]"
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
