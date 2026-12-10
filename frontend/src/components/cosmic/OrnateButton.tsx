import type { ReactNode } from 'react';
import { playClick, playHover } from '../../utils/sound';

interface OrnateButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'ice' | 'green' | 'gold' | 'lavender' | 'cosmic' | 'rose';
  size?: 'sm' | 'md' | 'lg';
  useIceFrame?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit';
  className?: string;
}

const BUTTON_STYLES = {
  ice: {
    sliceClass: 'px-9slice-ice',
    text: '#04446b',
    emboss: true,
  },
  green: {
    sliceClass: 'px-9slice-green',
    text: '#1d5706',
    emboss: true,
  },
  gold: {
    sliceClass: 'px-9slice-gold',
    text: '#5e2500',
    emboss: true,
  },
  lavender: {
    sliceClass: 'px-9slice-lavender',
    text: '#220845',
    emboss: true,
  },
  cosmic: {
    sliceClass: 'px-9slice-cosmic',
    text: '#f8f7fc',
    emboss: false,
  },
  rose: {
    sliceClass: 'px-9slice-rose',
    text: '#4f060e',
    emboss: true,
  },
};

const SIZE_CLASSES = {
  sm: 'min-h-[44px] w-auto min-w-[128px] px-5 py-1.5 text-[22px]',
  md: 'min-h-[50px] w-full max-w-[280px] px-6 py-2 text-[26px]',
  lg: 'min-h-[56px] w-full max-w-[290px] px-7 py-2.5 text-[30px]',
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
  const activeKey = useIceFrame ? 'ice' : variant;
  const style = BUTTON_STYLES[activeKey];

  return (
    <button
      type={type}
      disabled={disabled}
      onMouseEnter={() => !disabled && playHover()}
      onClick={() => {
        if (disabled) return;
        playClick();
        onClick?.();
      }}
      style={{
        color: style.text,
        textShadow: style.emboss ? '0 2px 0 rgba(255, 255, 255, 0.42)' : undefined,
      }}
      className={`px-9slice font-arcade ${style.sliceClass} ${SIZE_CLASSES[size]} inline-flex items-center justify-center uppercase leading-none tracking-[0.08em] disabled:opacity-50 ${className}`}
    >
      <span className="inline-flex items-center justify-center whitespace-nowrap">
        {children}
      </span>
    </button>
  );
}
