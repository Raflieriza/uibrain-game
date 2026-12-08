/**
 * Tombol menu utama homescreen — memakai frame pixel art (start cyan / secondary ungu).
 */
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { playClick, playHover } from '../../utils/sound';

interface HomeMenuButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'start' | 'secondary';
  icon?: 'play' | 'gear' | 'cards';
  className?: string;
}

function MenuIcon({ type }: { type: 'play' | 'gear' | 'cards' }) {
  if (type === 'play') {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" width={16} height={16} className="shrink-0">
        <path d="M4 2 H6 V4 H8 V6 H10 V8 H12 V10 H10 V12 H8 V14 H6 V16 H4 Z" fill="currentColor" />
      </svg>
    );
  }
  if (type === 'gear') {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" width={16} height={16} className="shrink-0">
        <path
          d="M6 0 H10 V2 H12 V4 H14 V6 H16 V10 H14 V12 H12 V14 H10 V16 H6 V14 H4 V12 H2 V10 H0 V6 H2 V4 H4 V2 H6 Z M6 5 H10 V6 H11 V10 H10 V11 H6 V10 H5 V6 H6 Z"
          fill="currentColor"
        />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" width={16} height={16} className="shrink-0">
      <rect x="1" y="3" width="8" height="10" fill="currentColor" opacity="0.9" />
      <rect x="7" y="2" width="8" height="10" fill="currentColor" />
      <rect x="8" y="3" width="6" height="2" fill="#28134D" />
    </svg>
  );
}

export function HomeMenuButton({
  children,
  onClick,
  variant = 'secondary',
  icon,
  className = '',
}: HomeMenuButtonProps) {
  const isStart = variant === 'start';

  return (
    <motion.button
      type="button"
      onMouseEnter={() => playHover()}
      onClick={() => {
        playClick();
        onClick?.();
      }}
      whileHover={{ y: -2 }}
      whileTap={{ y: 2 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      className={`home-menu-btn ${isStart ? 'home-menu-btn--start' : 'home-menu-btn--secondary'} ${className}`}
    >
      <img
        className="home-menu-btn__frame"
        src={isStart ? '/images/ui/home-btn-start-trim.png' : '/images/ui/home-btn-secondary-trim.png'}
        alt=""
        aria-hidden="true"
        width={961}
        height={isStart ? 239 : 240}
        draggable={false}
      />
      <span className="home-menu-btn__inner">
        {icon && (
          <span className="home-menu-btn__icon">
            <MenuIcon type={icon} />
          </span>
        )}
        <span className="home-menu-btn__label">{children}</span>
      </span>
    </motion.button>
  );
}
