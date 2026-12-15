import type { ReactNode } from 'react';

interface OrnateBannerProps {
  children: ReactNode;
  variant?: 'gold' | 'cosmic' | 'ice' | 'lavender';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const BANNER_META = {
  gold: {
    src: '/images/ui/banner-gold.png',
    aspect: 'aspect-[1030/263]',
    text: 'text-[#4a2112]',
    inset: 'px-[16%]',
    border: 'border-[#f6d57a]',
  },
  cosmic: {
    src: '/images/ui/banner-cosmic.png',
    aspect: 'aspect-[1176/306]',
    text: 'text-[#1f2964]',
    inset: 'px-[16%]',
    border: 'border-[#94a8f3]',
  },
  ice: {
    src: '/images/ui/banner-ice.png',
    aspect: 'aspect-[1178/232]',
    text: 'text-[#1d4f4c]',
    inset: 'px-[15%]',
    border: 'border-[#7ee0d2]',
  },
  lavender: {
    src: '/images/ui/banner-lavender.png',
    aspect: 'aspect-[1176/264]',
    text: 'text-[#2c1454]',
    inset: 'px-[16%]',
    border: 'border-[#b893ea]',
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
      className={`relative mx-auto flex items-center justify-center select-none drop-shadow-[0_6px_0_#04031a] ${WIDTH_CLASSES[size]} ${meta.aspect} ${className}`}
    >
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
