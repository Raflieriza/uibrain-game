import type { ReactNode } from "react";

interface RibbonBannerProps {
  children: ReactNode;
  size?: "sm" | "md";
  className?: string;
}

const WIDTH_CLASSES = {
  sm: "w-full max-w-[248px] sm:max-w-[300px]",
  md: "w-full max-w-[290px] sm:max-w-[380px]",
};

export function RibbonBanner({
  children,
  size = "md",
  className = "",
}: RibbonBannerProps) {
  return (
    <div
      className={`relative mx-auto flex aspect-[1178/232] select-none items-center justify-center drop-shadow-[0_6px_0_#04031a] ${WIDTH_CLASSES[size]} ${className}`}
    >
      <img
        src="/images/ui/banner-ice.png"
        alt=""
        aria-hidden="true"
        draggable={false}
        width={760}
        height={150}
        className="pixelated pointer-events-none absolute inset-0 h-full w-full object-contain"
      />
      <div className="relative z-10 flex h-full w-full items-center justify-center px-[15%] text-center font-display leading-tight text-[#1d4f4c]">
        {children}
      </div>
    </div>
  );
}
