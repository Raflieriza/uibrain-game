import { motion } from 'framer-motion';
import type { AudioSettings } from '../../types/game';
import { OrnateButton } from '../cosmic/OrnateButton';
import { SettingsPanel } from '../cosmic/SettingsPanel';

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
      className="mx-auto flex min-h-[100dvh] w-full max-w-[1440px] flex-col justify-between px-14 py-10"
    >
      <header className="flex items-center justify-between gap-4">
        <OrnateButton variant="rose" size="sm" onClick={onBack}>
          Kembali
        </OrnateButton>
      </header>

      <div className="my-5 text-center">
        <h1 className="font-display text-2xl text-[#f8f7fc] drop-shadow-[3px_3px_0_#04031a]">
          OPTIONS
        </h1>
        <p className="mt-3 font-body text-sm font-semibold text-[#eef2ff]">
          Atur volume audio dan mode animasi permainan.
        </p>
      </div>

      <div className="my-auto mx-auto w-full max-w-xl">
        <div className="cosmic-read-panel px-panel-cyan p-7">
          <SettingsPanel
            audio={audio}
            skipMatchReveal={skipMatchReveal}
            onUpdateAudio={onUpdateAudio}
            onToggleSkipReveal={onToggleSkipReveal}
          />
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <OrnateButton variant="green" size="md" onClick={onBack}>
          SELESAI
        </OrnateButton>
      </div>
    </motion.section>
  );
}
