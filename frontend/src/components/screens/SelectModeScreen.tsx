import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  MODE_OPTIONS,
  type ModeOption,
  type ThemeKey,
} from '../../types/game';
import { HexModeCard } from '../cosmic/HexModeCard';
import { OrnateButton } from '../cosmic/OrnateButton';

interface SelectModeScreenProps {
  selectedTheme: ThemeKey;
  onSelectMode: (theme: ThemeKey) => void;
  onBack: () => void;
}

export function SelectModeScreen({
  selectedTheme,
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
      className="mx-auto flex h-[100dvh] w-full max-w-[1760px] flex-col justify-between overflow-hidden px-16 py-8"
    >
      <header className="flex items-center justify-start gap-4">
        <OrnateButton variant="rose" size="sm" onClick={onBack}>
          Menu
        </OrnateButton>
      </header>

      <div className="text-center">
        <h1 className="font-display text-3xl tracking-wider text-[#f8f7fc] drop-shadow-[4px_4px_0_#04031a]">
          SELECT MODE
        </h1>
        <p className="mx-auto mt-3 inline-block rounded border-2 border-[#0a0c2e] bg-[#0e1042]/85 px-4 py-1 font-body text-sm font-bold text-[#f8f7fc] shadow-[3px_3px_0_#04031a]">
          Choose a card portal to explore.
        </p>
      </div>

      <div className="my-auto mx-auto grid w-full max-w-6xl grid-cols-3 place-items-center gap-16 py-2">
        {MODE_OPTIONS.map((mode, idx) => (
          <HexModeCard
            key={mode.key}
            mode={mode}
            index={idx}
            selected={(confirmingKey ?? selectedTheme) === mode.key}
            onSelect={handlePick}
          />
        ))}
      </div>

      <div aria-hidden="true" className="h-4" />
    </motion.section>
  );
}
