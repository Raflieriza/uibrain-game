import { motion } from "framer-motion";
import type { AudioSettings } from "../../types/game";
import { GameButton } from "../game/GameButton";
import { SettingsPanel } from "../game/SettingsPanel";

interface OptionsScreenProps {
  audio: AudioSettings;
  skipMatchReveal: boolean;
  onUpdateAudio: (next: AudioSettings) => void;
  onToggleSkipReveal: () => void;
  onBack: () => void;
}

export function OptionsScreen({
  audio,
  skipMatchReveal,
  onUpdateAudio,
  onToggleSkipReveal,
  onBack,
}: OptionsScreenProps) {
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="mx-auto flex min-h-[100dvh] w-full max-w-[1760px] flex-col px-4 py-6 lg:px-16 lg:py-10"
    >
      <header className="flex items-center justify-between gap-4">
        <GameButton variant="rose" size="sm" onClick={onBack}>
          Back
        </GameButton>
      </header>

      <div className="mt-4 text-center">
        <h1 className="font-display text-2xl text-[#f8f7fc] drop-shadow-[3px_3px_0_#04031a]">
          OPTIONS
        </h1>
      </div>

      <div className="my-auto mx-auto w-full max-w-xl py-6">
        <div className="px-panel px-panel-cyan p-4 sm:p-6 lg:p-7">
          <SettingsPanel
            audio={audio}
            skipMatchReveal={skipMatchReveal}
            onUpdateAudio={onUpdateAudio}
            onToggleSkipReveal={onToggleSkipReveal}
          />
        </div>
      </div>
    </motion.section>
  );
}
