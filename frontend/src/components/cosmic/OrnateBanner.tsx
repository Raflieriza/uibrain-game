/**
 * Banner judul pixel mythic (bukan tombol).
 * Tetap memakai aset frame lokal sebagai ornamen, dibungkus gaya pixel.
 */
import type { ReactNode } from 'react';

interface OrnateBannerProps {
  children: ReactNode;
  variant?: 'gold' | 'cosmic' | 'ice' | 'lavender';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const BANNER_META = {
  gold: {
    src: '/images/ui/frame-gold.png',
    aspect: 'aspect-[616/245]',
    text: 'text-[#241304]',
    inset: 'px-[15%]',
    border: 'border-[#f6d365]',
  },
  cosmic: {
    src: '/images/ui/frame-cosmic.png',
    aspect: 'aspect-[600/240]',
    text: 'text-[#fde68a]',
    inset: 'px-[14%]',
    border: 'border-[#c4b5fd]',
  },
  ice: {
    src: '/images/ui/frame-ice.png',
    aspect: 'aspect-[603/160]',
    text: 'text-[#120b36]',
    inset: 'px-[12%]',
    border: 'border-[#99f6e4]',
  },
  lavender: {
    src: '/images/ui/frame-lavender-gold.png',
    aspect: 'aspect-[616/216]',
    text: 'text-[#140b38]',
    inset: 'px-[14%]',
    border: 'border-[#e8bcf5]',
  },
};

const WIDTH_CLASSES = {
  sm: 'w-full max-w-[300px]',
  md: 'w-full max-w-[380px]',
  lg: 'w-full max-w-[440px]',
};

export function OrnateBanner({
  children,
  variant = 'gold',
  size = 'md',
  className = '',
}: OrnateBannerProps) {
  const meta = BANNER_META[variant];

  return (
    <div
      className={`relative mx-auto flex items-center justify-center select-none px-corners ${WIDTH_CLASSES[size]} ${meta.aspect} ${className}`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 border-[3px] bg-[#12103a] shadow-[5px_5px_0_#04031a] ${meta.border}`}
      />
      <img
        src={meta.src}
        alt=""
        aria-hidden="true"
        draggable={false}
        width={616}
        height={245}
        className="pointer-events-none absolute inset-0 h-full w-full object-contain pixelated"
      />
      <div
        className={`relative z-10 flex h-full w-full items-center justify-center text-center font-display leading-tight ${meta.inset} ${meta.text}`}
      >
        {children}
      </div>
    </div>
  );
}
