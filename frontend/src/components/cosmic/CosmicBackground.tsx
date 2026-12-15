import { Gradient } from '../ui/gradient';

interface CosmicBackgroundProps {
  variant?: 'default' | 'loading' | 'menu' | 'mode' | 'difficulty';
}

export const SHADCN_GRADIENT_COLORS = [
  '#2c34c8',
  '#ffffff',
  '#7df7e0',
  '#f4b5ff',
  '#ffffff',
  '#745be8',
  '#2c34c8',
];

export const SHADCN_FALLBACK_BG = [
  'radial-gradient(ellipse 68% 66% at 52% 62%, #7df7e0 0%, rgba(125,247,224,0) 64%)',
  'radial-gradient(ellipse 56% 52% at 62% 24%, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0) 62%)',
  'radial-gradient(ellipse 64% 62% at 14% 92%, #f4b5ff 0%, rgba(244,181,255,0) 68%)',
  '#2c34c8',
].join(', ');

export function CosmicBackground({ variant = 'default' }: CosmicBackgroundProps) {
  if (variant === 'loading') {
    return null;
  }

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#2c34c8]">
      <Gradient
        colors={SHADCN_GRADIENT_COLORS}
        angle={135}
        scale={1.85}
        warp={1.55}
        detail={0.75}
        flow={0.75}
        speed={0.85}
        softness={1}
        contrast={1.1}
        intensity={2}
        grain={0.06}
        quality={0.75}
        fallback={SHADCN_FALLBACK_BG}
        className="h-full w-full bg-[#2c34c8] dark:bg-[#2c34c8]"
      />
    </div>
  );
}
