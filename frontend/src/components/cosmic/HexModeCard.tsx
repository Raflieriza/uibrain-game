import { motion } from 'framer-motion';
import type { ModeOption } from '../../types/game';
import { playClick, playHover } from '../../utils/sound';
import { MythicBadge } from './MythicBadge';

interface HexModeCardProps {
  mode: ModeOption;
  index: number;
  selected: boolean;
  unlockedCount: number;
  totalCount: number;
  onSelect: (mode: ModeOption) => void;
}

const SELECTOR_ASSETS = {
  dosen: {
    bgSrc: '/images/ui/mode-selector-dosen.png',
    logoSrc: '/images/ui/card-back-dosen.png',
    badgeTone: 'gold' as const,
  },
  fasilitas: {
    bgSrc: '/images/ui/mode-selector-fasilitas.png',
    logoSrc: '/images/ui/card-back-fasilitas.png',
    badgeTone: 'cyan' as const,
  },
  ukm: {
    bgSrc: '/images/ui/mode-selector-organisasi.png',
    logoSrc: '/images/ui/card-back-organisasi.png',
    badgeTone: 'lavender' as const,
  },
};

export function HexModeCard({
  mode,
  index,
  selected,
  unlockedCount,
  totalCount,
  onSelect,
}: HexModeCardProps) {
  const asset = SELECTOR_ASSETS[mode.folder];

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 14 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: selected ? 1.03 : 1,
      }}
      transition={{ delay: selected ? 0 : index * 0.08, type: 'spring', stiffness: 210, damping: 20 }}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.97 }}
      onMouseEnter={() => playHover()}
      onClick={() => {
        playClick();
        onSelect(mode);
      }}
      aria-pressed={selected}
      className="group relative flex aspect-[130/190] w-full max-w-[272px] flex-col items-center justify-center"
    >
      <img
        src={asset.bgSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
        width={260}
        height={380}
        className="pixelated pointer-events-none absolute inset-0 h-full w-full object-contain transition-[filter] duration-200 group-hover:brightness-110"
        style={{
          filter: selected
            ? 'brightness(1.12) drop-shadow(5px 5px 0 #04031a)'
            : 'drop-shadow(5px 5px 0 #04031a)',
        }}
      />

      <div className="relative z-10 flex h-full w-full flex-col items-center justify-between px-6 py-7 text-center">
        <MythicBadge tone={asset.badgeTone}>{mode.badge}</MythicBadge>

        <div className="relative flex h-32 w-32 shrink-0 items-center justify-center transition-transform duration-200 group-hover:scale-105">
          <img
            src={asset.logoSrc}
            alt={mode.title}
            width={160}
            height={213}
            draggable={false}
            className="pixelated h-full w-full object-contain drop-shadow-[0_6px_12px_rgba(4,3,26,0.8)]"
          />
        </div>

        <div className="w-full rounded border-2 border-[#c4b5fd]/30 bg-[#0b092e]/85 px-3 py-2 shadow-[2px_2px_0_#04031a]">
          <h2 className="font-display text-[11px] leading-relaxed text-[#f8f7fc]">
            {mode.title}
          </h2>
          <p className="mt-1 font-body text-[11px] leading-snug text-[#d8d4f2]">
            {mode.subtitle}
          </p>
        </div>

        <MythicBadge tone={asset.badgeTone}>
          <span className="font-mono-num">
            {unlockedCount}/{totalCount} Terbuka
          </span>
        </MythicBadge>
      </div>
    </motion.button>
  );
}
