import { motion } from "framer-motion";
import type { AudioSettings } from "../../types/game";
import { OrnateButton } from "../cosmic/OrnateButton";
import { SettingsPanel } from "../cosmic/SettingsPanel";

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
      className="mx-auto flex min-h-[100dvh] w-full max-w-[1760px] flex-col px-16 py-10"
    >
      <header className="flex items-center justify-between gap-4">
        <OrnateButton variant="rose" size="sm" onClick={onBack}>
          Back
        </OrnateButton>
      </header>

      <div className="mt-4 text-center">
        <h1 className="font-display text-2xl text-[#f8f7fc] drop-shadow-[3px_3px_0_#04031a]">
          OPTIONS
        </h1>
        <p className="mx-auto mt-3 inline-block rounded border-2 border-[#0a0c2e] bg-[#0e1042]/85 px-4 py-1 font-body text-sm font-bold text-[#f8f7fc] shadow-[3px_3px_0_#04031a]">
          Adjust audio volume and card reveal animation settings.
        </p>
      </div>

      <div className="my-auto mx-auto w-full max-w-xl py-6">
        <div className="cosmic-read-panel px-panel-cyan p-7">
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
