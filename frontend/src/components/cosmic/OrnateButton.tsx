import type { ReactNode } from "react";
import { playClick, playHover } from "../../utils/sound";

interface OrnateButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: "ice" | "blue" | "green" | "gold" | "lavender" | "cosmic" | "rose";
  size?: "sm" | "md" | "lg";
  useIceFrame?: boolean;
  playSoundOnClick?: boolean;
  disabled?: boolean;
  type?: "button" | "submit";
  className?: string;
}

const BUTTON_STYLES = {
  ice: {
    sliceClass: "px-9slice-ice",
    text: "#1d4f4c",
    emboss: true,
  },
  blue: {
    sliceClass: "px-9slice-blue",
    text: "#25326b",
    emboss: true,
  },
  green: {
    sliceClass: "px-9slice-ice",
    text: "#1d4f4c",
    emboss: true,
  },
  gold: {
    sliceClass: "px-9slice-gold",
    text: "#4e2f0a",
    emboss: true,
  },
  lavender: {
    sliceClass: "px-9slice-lavender",
    text: "#361b61",
    emboss: true,
  },
  cosmic: {
    sliceClass: "px-9slice-blue",
    text: "#25326b",
    emboss: true,
  },
  rose: {
    sliceClass: "px-9slice-rose",
    text: "#591a2b",
    emboss: true,
  },
};

const SIZE_CLASSES = {
  sm: "min-h-[44px] w-auto min-w-[128px] px-5 py-1.5 text-[22px]",
  md: "min-h-[50px] w-full max-w-[280px] px-6 py-2 text-[26px]",
  lg: "min-h-[56px] w-full max-w-[290px] px-7 py-2.5 text-[30px]",
};

export function OrnateButton({
  children,
  onClick,
  variant = "ice",
  size = "md",
  useIceFrame = false,
  playSoundOnClick = true,
  disabled = false,
  type = "button",
  className = "",
}: OrnateButtonProps) {
  const activeKey = useIceFrame ? "ice" : variant;
  const style = BUTTON_STYLES[activeKey];

  return (
    <button
      type={type}
      disabled={disabled}
      onMouseEnter={() => !disabled && playHover()}
      onClick={() => {
        if (disabled) return;
        if (playSoundOnClick) playClick();
        onClick?.();
      }}
      style={{
        color: style.text,
        textShadow: style.emboss
          ? "0 2px 0 rgba(255, 255, 255, 0.42)"
          : undefined,
      }}
      className={`px-9slice font-arcade ${style.sliceClass} ${SIZE_CLASSES[size]} inline-flex items-center justify-center uppercase leading-none tracking-[0.08em] disabled:opacity-50 ${className}`}
    >
      <span className="inline-flex items-center justify-center whitespace-nowrap">
        {children}
      </span>
    </button>
  );
}
