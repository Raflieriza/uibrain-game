/**
 * Tombol pixel mythic cosmic (utama / sekunder / kecil).
 * Variasi ice/gold/lavender/cosmic + opsi bingkai ice untuk menu utama.
 */
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { playClick, playHover } from '../../utils/sound';

interface OrnateButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'ice' | 'gold' | 'lavender' | 'cosmic';
  size?: 'sm' | 'md' | 'lg';
  useIceFrame?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit';
  className?: string;
}

const BUTTON_STYLES = {
  ice: {
    outer:
      'bg-[#67e8f9] border-[#e0f2fe] text-[#0b1042] shadow-[4px_4px_0_#053049]',
    gem: '#1a2cb0',
    highlight: 'bg-[#ecfeff]',
  },
  gold: {
    outer:
      'bg-[#f6d365] border-[#fff7d6] text-[#241304] shadow-[4px_4px_0_#3a2808]',
    gem: '#92400e',
    highlight: 'bg-[#fef9c3]',
  },
  lavender: {
    outer:
      'bg-[#d8b4fe] border-[#faf5ff] text-[#150b42] shadow-[4px_4px_0_#2e1654]',
    gem: '#581c87',
    highlight: 'bg-[#f3e8ff]',
  },
  cosmic: {
    outer:
      'bg-[#171c66] border-[#b5cff9] text-[#f8f7fc] shadow-[4px_4px_0_#04031a] hover:border-[#f6d365]',
    gem: '#f6d365',
    highlight: 'bg-[#2a328a]',
  },
};

const SIZE_CLASSES = {
  sm: 'min-h-[44px] px-4 py-2 text-[10px] sm:text-[11px]',
  md: 'min-h-[48px] px-5 py-2.5 text-[11px] sm:text-xs',
  lg: 'min-h-[54px] px-6 py-3 text-xs sm:text-sm',
};

function PixelGems({ color }: { color: string }) {
  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 12 12"
        width={10}
        height={10}
        className="shrink-0"
        style={{ color }}
      >
        <path d="M6 0 H8 V2 H10 V4 H12 V6 H10 V8 H8 V10 H6 V12 H4 V10 H2 V8 H0 V6 H2 V4 H4 V2 H6 Z" fill="currentColor" />
      </svg>
    </>
  );
}

export function OrnateButton({
  children,
  onClick,
  variant = 'ice',
  size = 'md',
  useIceFrame = false,
  disabled = false,
  type = 'button',
  className = '',
}: OrnateButtonProps) {
  const style = BUTTON_STYLES[useIceFrame ? 'ice' : variant];

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onMouseEnter={() => !disabled && playHover()}
      onClick={() => {
        if (disabled) return;
        playClick();
        onClick?.();
      }}
      whileHover={disabled ? undefined : { y: -2 }}
      whileTap={disabled ? undefined : { y: 2, x: 2 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      className={`group relative inline-flex w-full max-w-[280px] items-center justify-center border-[3px] font-display uppercase tracking-wider transition-[filter,box-shadow] disabled:opacity-50 px-corners ${style.outer} ${SIZE_CLASSES[size]} ${
        useIceFrame ? 'mx-auto aspect-[603/175] max-w-[268px]' : ''
      } ${className}`}
    >
      {useIceFrame && (
        <img
          src="/images/ui/frame-ice.png"
          alt=""
          aria-hidden="true"
          draggable={false}
          width={603}
          height={175}
          className="pointer-events-none absolute inset-0 h-full w-full object-contain opacity-95 pixelated"
        />
      )}

      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[4px] border-2 border-black/20 ${style.highlight} opacity-30`}
      />

      <span className="relative z-10 flex w-full items-center justify-center gap-2 text-center leading-tight sm:gap-3">
        <PixelGems color={style.gem} />
        <span className="inline-flex items-center justify-center whitespace-nowrap drop-shadow-[1px_1px_0_rgba(0,0,0,0.25)]">
          {children}
        </span>
        <span className="rotate-180">
          <PixelGems color={style.gem} />
        </span>
      </span>
    </motion.button>
  );
}
