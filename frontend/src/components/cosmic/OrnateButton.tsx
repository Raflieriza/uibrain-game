/**
 * OrnateButton (Cosmic Mythical Button UI).
 * - `useIceFrame` untuk START, OPTIONS, GALLERY di Main Menu menggunakan aset asli `frame-ice.png`
 *   pada rasio aspek alaminya dengan kilau hover lembut.
 * - Tombol lebar dinamis (SIMPAN SKOR, MULAI ARENA, LANJUTKAN) menggunakan bingkai bevel mitis
 *   dengan sapuan kilau cahaya saat di-hover dan umpan balik tekan yang renyah.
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
      'bg-gradient-to-b from-[#99f6e4] via-[#67e8f9] to-[#a5b4fc] border-[#e0f2fe] text-[#0b1042] shadow-[0_6px_18px_rgba(8,16,99,0.45),inset_0_2px_0_rgba(255,255,255,0.85)]',
    innerRing: 'border-[#0b1042]/20',
    gem: '#1a2cb0',
  },
  gold: {
    outer:
      'bg-gradient-to-b from-[#fef08a] via-[#f6d365] to-[#dfa135] border-[#fffbeb] text-[#241304] shadow-[0_6px_18px_rgba(8,16,99,0.48),inset_0_2px_0_rgba(255,255,255,0.85)]',
    innerRing: 'border-[#78350f]/25',
    gem: '#92400e',
  },
  lavender: {
    outer:
      'bg-gradient-to-b from-[#f5d0fe] via-[#d8b4fe] to-[#a78bfa] border-[#faf5ff] text-[#150b42] shadow-[0_6px_18px_rgba(8,16,99,0.45),inset_0_2px_0_rgba(255,255,255,0.78)]',
    innerRing: 'border-[#3b0764]/20',
    gem: '#581c87',
  },
  cosmic: {
    outer:
      'bg-gradient-to-b from-[#1e2a8a] via-[#171c66] to-[#0f1147] border-[#b5cff9] text-[#f8f7fc] shadow-[0_6px_18px_rgba(8,16,99,0.52),inset_0_1px_0_rgba(255,255,255,0.28)] hover:border-[#f6d365]',
    innerRing: 'border-[#b5cff9]/30',
    gem: '#f6d365',
  },
};

const SIZE_CLASSES = {
  sm: 'min-h-[44px] px-5 py-2 text-xs',
  md: 'min-h-[48px] px-7 py-2.5 text-sm',
  lg: 'min-h-[54px] px-8 py-3 text-sm sm:text-base',
};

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
  if (useIceFrame) {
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
        whileHover={disabled ? undefined : { scale: 1.04, y: -2 }}
        whileTap={disabled ? undefined : { scale: 0.96, y: 1 }}
        transition={{ type: 'spring', stiffness: 360, damping: 22 }}
        className={`group relative mx-auto flex aspect-[603/175] w-full max-w-[268px] items-center justify-center font-extrabold tracking-widest text-[#100c36] uppercase transition-opacity disabled:opacity-50 ${className}`}
      >
        <img
          src="/images/ui/frame-ice.png"
          alt=""
          aria-hidden="true"
          draggable={false}
          width={603}
          height={175}
          className="pointer-events-none absolute inset-0 h-full w-full object-contain drop-shadow-[0_8px_18px_rgba(8,16,99,0.52)] transition-[filter] duration-200 group-hover:brightness-110"
        />
        <span className="relative z-10 flex items-center justify-center text-center text-sm leading-none sm:text-base">
          {children}
        </span>
      </motion.button>
    );
  }

  const style = BUTTON_STYLES[variant];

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
      whileHover={disabled ? undefined : { y: -2, scale: 1.015 }}
      whileTap={disabled ? undefined : { y: 1, scale: 0.975 }}
      transition={{ type: 'spring', stiffness: 380, damping: 24 }}
      className={`group relative inline-flex items-center justify-center overflow-hidden rounded-xl border-2 font-extrabold tracking-widest uppercase transition-colors disabled:opacity-50 ${style.outer} ${SIZE_CLASSES[size]} ${className}`}
    >
      {/* Sapuan kilau diagonal saat hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-20 bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-500 ease-out group-hover:translate-x-[320%]"
      />

      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[3px] rounded-lg border ${style.innerRing}`}
      />

      <span className="relative z-10 flex w-full items-center justify-center gap-3 text-center leading-none">
        <svg
          aria-hidden="true"
          viewBox="0 0 14 14"
          width={10}
          height={10}
          className="shrink-0 transition-transform duration-200 group-hover:rotate-45"
          style={{ color: style.gem }}
        >
          <path d="M7 0 L14 7 L7 14 L0 7 Z" fill="currentColor" />
        </svg>

        <span className="inline-flex items-center justify-center gap-2 whitespace-nowrap">
          {children}
        </span>

        <svg
          aria-hidden="true"
          viewBox="0 0 14 14"
          width={10}
          height={10}
          className="shrink-0 transition-transform duration-200 group-hover:-rotate-45"
          style={{ color: style.gem }}
        >
          <path d="M7 0 L14 7 L7 14 L0 7 Z" fill="currentColor" />
        </svg>
      </span>
    </motion.button>
  );
}
