/**
 * Screen 3 - Select Mode pixel mythic.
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
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.28 }}
      className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-between px-5 py-6 sm:px-8 sm:py-9"
    >
      <header className="flex items-center justify-between gap-4">
        <OrnateButton variant="cosmic" size="sm" onClick={onBack}>
          Menu
        </OrnateButton>
        <span className="px-badge px-badge-cyan">Langkah 1 / 2</span>
      </header>

      <div className="my-4 text-center">
        <h1 className="font-display text-base text-[#f8f7fc] drop-shadow-[3px_3px_0_#04031a] sm:text-2xl">
          SELECT MODE
        </h1>
        <p className="mt-3 font-body text-sm font-semibold text-[#f8f7fc]">
          Pilih kategori kartu pengenalan kampus Universitas Internasional Batam.
        </p>
      </div>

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

      <p className="mt-3 text-center font-body text-xs font-semibold text-[#f8f7fc]">
        Ketuk kristal kategori untuk memilih tingkat kesulitan.
      </p>
    </motion.section>
  );
}
