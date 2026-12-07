/**
 * OrnateBanner (Banner UI khusus Judul & Header, BUKAN tombol).
 * Merender aset banner transparan asli pengguna (frame-gold.png, frame-cosmic.png, dll.)
 * dengan rasio aspek alami yang terkunci (tanpa distorsi / stretching)
 * dan teks diposisikan tepat di titik tengah bidang dalam banner.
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
    // Geser vertikal 0px karena ornamen atas & bawah simetris
    inset: 'px-[15%]',
  },
  cosmic: {
    src: '/images/ui/frame-cosmic.png',
    aspect: 'aspect-[600/240]',
    text: 'text-[#fde68a]',
    inset: 'px-[14%]',
  },
  ice: {
    src: '/images/ui/frame-ice.png',
    aspect: 'aspect-[603/160]',
    text: 'text-[#120b36]',
    inset: 'px-[12%]',
  },
  lavender: {
    src: '/images/ui/frame-lavender-gold.png',
    aspect: 'aspect-[616/216]',
    text: 'text-[#140b38]',
    inset: 'px-[14%]',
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
      className={`relative mx-auto flex items-center justify-center select-none ${WIDTH_CLASSES[size]} ${meta.aspect} ${className}`}
    >
      <img
        src={meta.src}
        alt=""
        aria-hidden="true"
        draggable={false}
        width={616}
        height={245}
        className="pointer-events-none absolute inset-0 h-full w-full object-contain drop-shadow-[0_10px_22px_rgba(9,6,34,0.5)]"
      />
      <div
        className={`relative z-10 flex h-full w-full items-center justify-center text-center leading-none ${meta.inset} ${meta.text}`}
      >
        {children}
      </div>
    </div>
  );
}
