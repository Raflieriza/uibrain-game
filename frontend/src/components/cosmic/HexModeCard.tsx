/**
 * Kartu mode heksagonal pixel mythic.
 */
import { motion } from 'framer-motion';
import type { ModeOption } from '../../types/game';
import { playClick, playHover } from '../../utils/sound';

interface HexModeCardProps {
  mode: ModeOption;
  previewImage: string;
  index: number;
  selected: boolean;
  unlockedCount: number;
  totalCount: number;
  onSelect: (mode: ModeOption) => void;
}

const CRYSTAL_ASSETS = {
  dosen: {
    frameSrc: '/images/ui/hex-crystal-dosen.svg',
    trim: '#f6d365',
    tagBg: '#3a2410',
    tagText: '#fde68a',
  },
  fasilitas: {
    frameSrc: '/images/ui/hex-crystal-fasilitas.svg',
    trim: '#99f6e4',
    tagBg: '#0b363a',
    tagText: '#99f6e4',
  },
  ukm: {
    frameSrc: '/images/ui/hex-crystal-ukm.svg',
    trim: '#e8bcf5',
    tagBg: '#2e1654',
    tagText: '#f5d0fe',
  },
};

export function HexModeCard({
  mode,
  previewImage,
  index,
  selected,
  unlockedCount,
  totalCount,
  onSelect,
}: HexModeCardProps) {
  const asset = CRYSTAL_ASSETS[mode.folder];

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 18 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: selected ? 1.04 : 1,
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
      className="group relative flex aspect-[240/390] w-full max-w-[248px] flex-col items-center justify-center"
    >
      <img
        src={asset.frameSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
        width={240}
        height={390}
        className="pointer-events-none absolute inset-0 h-full w-full object-contain pixelated transition-[filter] duration-200 group-hover:brightness-110"
        style={{
          filter: selected
            ? `brightness(1.15) drop-shadow(4px 4px 0 #04031a)`
            : 'drop-shadow(4px 4px 0 #04031a)',
        }}
      />

      {selected && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[8%] border-[3px]"
          style={{
            borderColor: asset.trim,
            clipPath: 'polygon(50% 2%, 95% 22%, 95% 78%, 50% 98%, 5% 78%, 5% 22%)',
          }}
        />
      )}

      <div className="relative z-10 flex h-full w-full flex-col items-center justify-between px-6 py-11 text-center sm:py-13">
        <span
          className="border-2 px-2 py-0.5 font-pixel-soft text-sm tracking-wider uppercase shadow-[2px_2px_0_#04031a]"
          style={{
            backgroundColor: asset.tagBg,
            borderColor: asset.trim,
            color: asset.tagText,
          }}
        >
          {mode.badge}
        </span>

        <div
          className="relative h-24 w-24 overflow-hidden border-[3px] bg-[#100c36] shadow-[3px_3px_0_#04031a] px-corners sm:h-28 sm:w-28"
          style={{ borderColor: asset.trim }}
        >
          <img
            src={previewImage}
            alt=""
            aria-hidden="true"
            width={112}
            height={112}
            className="pixelated h-full w-full object-cover"
          />
        </div>

        <div className="w-full border-[3px] border-white/25 bg-[#0e0c36]/95 px-3 py-2 shadow-[3px_3px_0_#04031a] px-corners-sm">
          <h2 className="font-display text-[10px] leading-relaxed text-[#f8f7fc] sm:text-[11px]">
            {mode.title}
          </h2>
          <p className="mt-1 font-body text-[11px] leading-snug text-[#d8d4f2]">
            {mode.subtitle}
          </p>
        </div>

        <span
          className="border-2 px-3 py-1 font-mono-num text-sm font-bold shadow-[2px_2px_0_#04031a]"
          style={{
            backgroundColor: '#0e0c36',
            borderColor: asset.trim,
            color: asset.trim,
          }}
        >
          {unlockedCount}/{totalCount} Terbuka
        </span>
      </div>
    </motion.button>
  );
}
