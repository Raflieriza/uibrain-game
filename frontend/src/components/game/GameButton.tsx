import type { ButtonHTMLAttributes, ReactNode } from "react";
import { playClick, playHover } from "../../utils/sound";

type ButtonVariant = "teal" | "blue" | "lavender" | "rose";
type ButtonSize = "sm" | "md" | "lg" | "icon";

interface GameButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  children: ReactNode;
  onClick?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  playSoundOnClick?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  teal: "px-bevel-teal text-[#1d4f4c]",
  blue: "px-bevel-blue text-[#25326b]",
  lavender: "px-bevel-lavender text-[#361b61]",
  rose: "px-bevel-rose text-[#591a2b]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-[44px] w-auto min-w-[128px] px-5 py-1.5 text-[22px]",
  md: "min-h-[50px] w-full max-w-[280px] px-6 py-2 text-[26px]",
  lg: "min-h-[56px] w-full max-w-[290px] px-7 py-2.5 text-[30px]",
  icon: "h-11 w-11 min-h-[44px] min-w-[44px] p-0 text-base",
};

export function GameButton({
  children,
  onClick,
  variant = "teal",
  size = "md",
  playSoundOnClick = true,
  disabled = false,
  type = "button",
  className = "",
  onMouseEnter,
  ...rest
}: GameButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      onMouseEnter={(e) => {
        if (!disabled) playHover();
        onMouseEnter?.(e);
      }}
      onClick={() => {
        if (disabled) return;
        if (playSoundOnClick) {
          try {
            playClick();
          } catch {
            // Ignore audio failures so the action still runs.
          }
        }
        onClick?.();
      }}
      style={{ textShadow: "0 2px 0 rgba(255, 255, 255, 0.42)" }}
      className={`px-bevel font-arcade inline-flex items-center justify-center gap-2.5 whitespace-nowrap uppercase leading-none tracking-[0.08em] disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
