/**
 * Screen 3 - Select Mode (Referensi Figma Frame 9).
 * Menampilkan judul "SELECT MODE" di langit aurora dan 3 kristal heksagonal mitis
 * dengan umpan balik kilau saat dipilih sebelum masuk ke Difficulty Level.
 */
import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  MODE_OPTIONS,
  type CardItem,
  type ModeOption,
  type ThemeKey,
} from '../../types/game';
import { HexModeCard } from '../cosmic/HexModeCard';
import { OrnateButton } from '../cosmic/OrnateButton';

interface SelectModeScreenProps {
  cards: CardItem[];
  selectedTheme: ThemeKey;
  unlockedIds: number[];
  onSelectMode: (theme: ThemeKey) => void;
  onBack: () => void;
}

export function SelectModeScreen({
  cards,
  selectedTheme,
  unlockedIds,
  onSelectMode,
  onBack,
}: SelectModeScreenProps) {
  const [confirmingKey, setConfirmingKey] = useState<ThemeKey | null>(null);

  const handlePick = (mode: ModeOption) => {
    if (confirmingKey) return;
    setConfirmingKey(mode.key);
    window.setTimeout(() => {
      onSelectMode(mode.key);
    }, 180);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-between px-5 py-6 sm:px-8 sm:py-9"
    >
      <header className="flex items-center justify-between gap-4">
        <OrnateButton variant="cosmic" size="sm" onClick={onBack}>
          Menu
        </OrnateButton>
        <span className="rounded-lg border border-[#b5cff9]/35 bg-[#0c1148]/85 px-3 py-1.5 font-mono-num text-xs font-bold text-[#f8f7fc]">
          Langkah 1 / 2
        </span>
      </header>

      <div className="my-4 text-center">
        <h1 className="font-display text-xl text-[#f8f7fc] drop-shadow-[0_3px_12px_rgba(8,10,48,0.9)] sm:text-3xl">
          SELECT MODE
        </h1>
        <p className="mt-2.5 text-sm font-semibold text-[#f8f7fc] drop-shadow-[0_2px_8px_rgba(8,10,48,0.95)]">
          Pilih kategori kartu pengenalan kampus Universitas Internasional Batam.
        </p>
      </div>

      {/* 3 Kristal Heksagonal Mitis (Frame 9) */}
      <div className="my-auto grid grid-cols-1 place-items-center gap-6 py-4 md:grid-cols-3 md:gap-5">
        {MODE_OPTIONS.map((mode, idx) => {
          const categoryCards = cards.filter((c) => c.theme === mode.key);
          const unlockedCount = categoryCards.filter((c) => unlockedIds.includes(c.id)).length;
          const previewImage =
            categoryCards[0]?.imagePixel || `/images/${mode.folder}/pixel-1.png`;

          return (
            <HexModeCard
              key={mode.key}
              mode={mode}
              previewImage={previewImage}
              index={idx}
              selected={(confirmingKey ?? selectedTheme) === mode.key}
              unlockedCount={unlockedCount}
              totalCount={categoryCards.length}
              onSelect={handlePick}
            />
          );
        })}
      </div>

      <p className="mt-3 text-center text-xs font-semibold text-[#f8f7fc] drop-shadow-[0_2px_6px_rgba(8,10,48,0.95)]">
        Ketuk kristal kategori untuk memilih tingkat kesulitan.
      </p>
    </motion.section>
  );
}
