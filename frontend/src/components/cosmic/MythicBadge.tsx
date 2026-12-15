import type { ReactNode } from 'react';

interface MythicBadgeProps {
  children: ReactNode;
  tone?: 'cyan' | 'gold' | 'lavender' | 'locked';
  className?: string;
}

const TONE_META = {
  cyan: {
    sliceClass: 'px-9slice-cyan',
    text: '#ccfbf1',
  },
  gold: {
    sliceClass: 'px-9slice-gold-dark',
    text: '#fde68a',
  },
  lavender: {
    sliceClass: 'px-9slice-cosmic',
    text: '#f5ebff',
  },
  locked: {
    sliceClass: 'px-9slice-locked',
    text: '#c4b5fd',
  },
};

export function MythicBadge({ children, tone = 'cyan', className = '' }: MythicBadgeProps) {
  const palette = TONE_META[tone];

  return (
    <span
      className={`px-9slice inline-flex min-h-[30px] items-center justify-center px-3.5 py-1 font-pixel-soft text-sm tracking-wider whitespace-nowrap ${palette.sliceClass} ${className}`}
      style={{ color: palette.text }}
    >
      {children}
    </span>
  );
}
