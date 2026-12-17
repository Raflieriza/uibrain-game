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
  const handlePick = (mode: ModeOption) => {
    onSelectMode(mode.key);
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="mx-auto flex min-h-full w-full max-w-[1760px] flex-col justify-between overflow-x-clip px-4 py-5 sm:px-8 sm:py-6 md:h-full md:overflow-hidden lg:px-16 lg:py-8"
    >
      <header className="flex items-center justify-start gap-4">
        <GameButton variant="rose" size="sm" onClick={onBack}>
          Menu
        </GameButton>
      </header>

      <div className="mt-4 text-center lg:mt-0">
        <h1 className="font-display text-xl tracking-wider text-[#f8f7fc] drop-shadow-[4px_4px_0_#04031a] sm:text-2xl lg:text-3xl">
          SELECT MODE
        </h1>
        <p className="mx-auto mt-3 inline-block rounded border-2 border-[#0a0c2e] bg-[#b25cf9] px-3.5 py-1.5 font-body text-xs font-bold text-[#f8f7fc] shadow-[3px_3px_0_#04031a] sm:px-4 sm:text-sm">
          Choose a card portal to explore.
        </p>
      </div>

      <div className="my-auto mx-auto grid w-full max-w-6xl grid-cols-1 place-items-center gap-6 py-6 sm:grid-cols-3 sm:gap-6 md:gap-10 lg:gap-16 lg:py-2">
        {MODE_OPTIONS.map((mode, idx) => (
          <ModePortalCard
            key={mode.key}
            mode={mode}
            index={idx}
            selected={selectedTheme === mode.key}
            onSelect={handlePick}
          />
        ))}
      </div>

      <div aria-hidden="true" className="hidden h-4 lg:block" />
    </motion.section>
  );
}
