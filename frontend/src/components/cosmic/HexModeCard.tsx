/**
 * Kartu Mode Heksagonal Kristal Mitis (Screen 3 - Referensi Figma Frame 9).
 * Mengimpor aset bingkai kristal sebagai file gambar terpisah (`/images/ui/hex-crystal-*.svg`)
 * sesuai praktik standar industri game web (design-first, export asset, lalu import ke UI).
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
    glow: 'rgba(246, 211, 101, 0.5)',
    tagBg: '#3a2410',
    tagText: '#fde68a',
  },
  fasilitas: {
    frameSrc: '/images/ui/hex-crystal-fasilitas.svg',
    trim: '#99f6e4',
    glow: 'rgba(94, 234, 212, 0.55)',
    tagBg: '#0b363a',
    tagText: '#99f6e4',
  },
  ukm: {
    frameSrc: '/images/ui/hex-crystal-ukm.svg',
    trim: '#e8bcf5',
    glow: 'rgba(232, 188, 245, 0.5)',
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
      initial={{ opacity: 0, y: 22 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: selected ? 1.045 : 1,
      }}
      transition={{ delay: selected ? 0 : index * 0.08, type: 'spring', stiffness: 210, damping: 20 }}
      whileHover={{ y: -8, scale: 1.035 }}
      whileTap={{ scale: 0.965 }}
      onMouseEnter={() => playHover()}
      onClick={() => {
        playClick();
        onSelect(mode);
      }}
      aria-pressed={selected}
      className="group relative flex aspect-[240/390] w-full max-w-[248px] flex-col items-center justify-center rounded-2xl"
    >
      {/* Aset Bingkai Kristal Heksagonal Diimpor dari /images/ui/ */}
      <img
        src={asset.frameSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
        width={240}
        height={390}
        className="pointer-events-none absolute inset-0 h-full w-full object-contain transition-[filter,transform] duration-300 group-hover:brightness-110"
        style={{
          filter: selected
            ? `brightness(1.2) drop-shadow(0 0 22px ${asset.glow}) drop-shadow(0 14px 22px rgba(8,10,48,0.65))`
            : 'drop-shadow(0 14px 22px rgba(8,10,48,0.58))',
        }}
      />

      {/* Kilau Diagonal Kristal saat Hover (terpotong rapi mengikuti bentuk heksagon) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          clipPath: 'polygon(50% 2%, 95% 22%, 95% 78%, 50% 98%, 5% 78%, 5% 22%)',
        }}
      >
        <span
          className="absolute -inset-y-6 -left-full w-3/4 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:left-[125%] group-hover:opacity-100"
        />
      </span>

      {/* Konten Interaktif di Atas Aset Kristal */}
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-between px-6 py-11 text-center sm:py-13">
        <span
          className="rounded-md border px-2.5 py-0.5 font-mono-num text-[10px] font-extrabold tracking-widest uppercase transition-transform duration-300 group-hover:-translate-y-0.5"
          style={{
            backgroundColor: asset.tagBg,
            borderColor: asset.trim,
            color: asset.tagText,
          }}
        >
          {mode.badge}
        </span>

        <div
          className="relative h-24 w-24 overflow-hidden rounded-2xl border-2 bg-[#100c36] shadow-[0_8px_18px_rgba(8,10,48,0.55)] transition-transform duration-300 group-hover:scale-105 sm:h-28 sm:w-28"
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

        <div className="w-full rounded-xl border border-white/15 bg-[#0e0c36]/90 px-3 py-2.5 transition-colors duration-300 group-hover:border-white/30">
          <h2 className="text-sm font-extrabold leading-tight text-[#f8f7fc] sm:text-base">
            {mode.title}
          </h2>
          <p className="mt-1 text-[11px] leading-snug text-[#d8d4f2]">
            {mode.subtitle}
          </p>
        </div>

        <span
          className="rounded-full border px-3 py-1 font-mono-num text-[11px] font-bold transition-transform duration-300 group-hover:scale-105"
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
