import { useState } from "react";
import { motion } from "framer-motion";
import { MODE_OPTIONS, type ModeOption, type ThemeKey } from "../../types/game";
import { GameButton } from "../game/GameButton";
import { ModePortalCard } from "../game/ModePortalCard";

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
    if (confirmingKey === mode.key) return;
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
      aria-label="Select Mode"
      className="px-select-mode flex min-h-[100svh] w-full flex-col overflow-x-clip overflow-y-auto px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-5 lg:px-16 lg:pb-6 lg:pt-6"
    >
      <header className="relative z-10 flex shrink-0 items-center justify-start">
        <GameButton
          variant="rose"
          size="sm"
          onClick={onBack}
          className="min-h-[44px] min-w-[44px]"
        >
          MENU
        </GameButton>
      </header>

      <div className="relative z-10 mt-3 shrink-0 text-center lg:mt-2">
        <h1 className="font-display text-[clamp(1.35rem,5.2vw,1.875rem)] tracking-wider text-[#f8f7fc] drop-shadow-[4px_4px_0_#04031a] lg:text-3xl">
          SELECT MODE
        </h1>
        <p className="mx-auto mt-3 inline-block max-w-[min(100%,22rem)] rounded border-2 border-[#0a0c2e] bg-[#7ee0d2] px-3.5 py-1.5 font-body text-[13px] font-bold text-[#1d4f4c] shadow-[3px_3px_0_#04031a] sm:px-4 sm:text-sm">
          Choose a card portal to explore.
        </p>
      </div>

      <div className="relative z-10 mx-auto mt-5 flex w-full max-w-6xl flex-1 flex-col gap-3.5 pb-2 lg:my-auto lg:mt-6 lg:grid lg:grid-cols-3 lg:place-items-center lg:gap-16 lg:py-2">
        {MODE_OPTIONS.map((mode, idx) => (
          <ModePortalCard
            key={mode.key}
            mode={mode}
            index={idx}
            selected={(confirmingKey ?? selectedTheme) === mode.key}
            onSelect={handlePick}
          />
        ))}
      </div>
    </motion.section>
  );
}
