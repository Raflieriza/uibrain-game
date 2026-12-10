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
    stud: '#5eead4',
  },
  gold: {
    sliceClass: 'px-9slice-gold-dark',
    text: '#fde68a',
    stud: '#f6d365',
  },
  lavender: {
    sliceClass: 'px-9slice-cosmic',
    text: '#f5ebff',
    stud: '#e8bcf5',
  },
  locked: {
    sliceClass: 'px-9slice-locked',
    text: '#c4b5fd',
    stud: '#8b74e8',
  },
};

export function MythicBadge({ children, tone = 'cyan', className = '' }: MythicBadgeProps) {
  const palette = TONE_META[tone];

  return (
    <span
      className={`px-9slice inline-flex min-h-[30px] items-center justify-center px-3 py-1 font-pixel-soft text-sm tracking-wider ${palette.sliceClass} ${className}`}
      style={{ color: palette.text }}
    >
      <span className="inline-flex items-center gap-2 whitespace-nowrap">
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 shrink-0"
          style={{ backgroundColor: palette.stud }}
        />
        <span>{children}</span>
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 shrink-0"
          style={{ backgroundColor: palette.stud }}
        />
      </span>
    </span>
  );
}
