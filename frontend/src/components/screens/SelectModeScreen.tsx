import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  MODE_OPTIONS,
  type CardItem,
  type ModeOption,
  type ThemeKey,
} from '../../types/game';
import { HexModeCard } from '../cosmic/HexModeCard';
import { MythicBadge } from '../cosmic/MythicBadge';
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
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="mx-auto flex min-h-[100dvh] w-full max-w-[1440px] flex-col justify-between px-14 py-7"
    >
      <header className="flex items-center justify-between gap-4">
        <OrnateButton variant="gold" size="sm" onClick={onBack}>
          Menu
        </OrnateButton>
        <MythicBadge tone="cyan">Langkah 1 / 2</MythicBadge>
      </header>

      <div className="my-4 text-center">
        <h1 className="font-display text-2xl text-[#f8f7fc] drop-shadow-[3px_3px_0_#04031a]">
          SELECT MODE
        </h1>
        <p className="mt-3 font-body text-sm font-semibold text-[#f8f7fc]">
          Pilih kategori kartu pengenalan kampus Universitas Internasional Batam.
        </p>
      </div>

      <div className="my-auto mx-auto grid w-full max-w-6xl grid-cols-3 place-items-center gap-8 py-4">
        {MODE_OPTIONS.map((mode, idx) => {
          const categoryCards = cards.filter((c) => c.theme === mode.key);
          const unlockedCount = categoryCards.filter((c) => unlockedIds.includes(c.id)).length;

          return (
            <HexModeCard
              key={mode.key}
              mode={mode}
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
