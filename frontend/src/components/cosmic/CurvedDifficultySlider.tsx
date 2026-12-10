import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring } from 'framer-motion';
import { DIFFICULTY_OPTIONS, type DifficultyKey } from '../../types/game';
import { playSliderTick } from '../../utils/sound';

interface CurvedDifficultySliderProps {
  value: DifficultyKey;
  onChange: (level: DifficultyKey) => void;
}

const P0 = { x: 64, y: 58 };
const P1 = { x: 300, y: 162 };
const P2 = { x: 536, y: 58 };

const ORDER: DifficultyKey[] = ['EASY', 'MEDIUM', 'HARD'];

const STOPS: Array<{ key: DifficultyKey; t: number }> = ORDER.map((key) => ({
  key,
  t: DIFFICULTY_OPTIONS[key].sliderT,
}));

function getPointOnCurve(t: number): { x: number; y: number } {
  const u = 1 - t;
  return {
    x: u * u * P0.x + 2 * u * t * P1.x + t * t * P2.x,
    y: u * u * P0.y + 2 * u * t * P1.y + t * t * P2.y,
  };
}

function getActiveSubCurvePath(t: number): string {
  const clamped = Math.min(1, Math.max(0, t));
  const q0x = P0.x + clamped * (P1.x - P0.x);
  const q0y = P0.y + clamped * (P1.y - P0.y);
  const end = getPointOnCurve(clamped);
  return `M ${P0.x} ${P0.y} Q ${q0x.toFixed(2)} ${q0y.toFixed(2)} ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

function getNearestDifficulty(t: number): DifficultyKey {
  let best = STOPS[0];
  let bestDist = Math.abs(t - best.t);
  for (const stop of STOPS) {
    const dist = Math.abs(t - stop.t);
    if (dist < bestDist) {
      best = stop;
      bestDist = dist;
    }
  }
  return best.key;
}

export function CurvedDifficultySlider({ value, onChange }: CurvedDifficultySliderProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const prefersReduced = useReducedMotion();
  const [isDragging, setIsDragging] = useState(false);
  const lastSnapRef = useRef<DifficultyKey>(value);

  const initialT = DIFFICULTY_OPTIONS[value].sliderT;
  const targetT = useMotionValue(initialT);
  const springT = useSpring(targetT, { stiffness: 310, damping: 28, mass: 0.65 });
  const [renderT, setRenderT] = useState(initialT);

  useMotionValueEvent(springT, 'change', (latest) => {
    setRenderT(latest);
  });

  useEffect(() => {
    if (!isDragging) {
      const next = DIFFICULTY_OPTIONS[value].sliderT;
      if (prefersReduced) {
        targetT.jump(next);
        springT.jump(next);
        setRenderT(next);
      } else {
        targetT.set(next);
      }
    }
  }, [value, isDragging, prefersReduced, targetT, springT]);

  const thumbPos = getPointOnCurve(renderT);
  const activeMeta = DIFFICULTY_OPTIONS[value];

  const clientXToT = useCallback((clientX: number): number => {
    const svg = svgRef.current;
    if (!svg) return 0.5;
    const rect = svg.getBoundingClientRect();
    const viewX = ((clientX - rect.left) / rect.width) * 600;
    const rawT = (viewX - P0.x) / (P2.x - P0.x);
    return Math.min(0.84, Math.max(0.16, rawT));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    const nextT = clientXToT(e.clientX);
    targetT.jump(nextT);
    springT.jump(nextT);
    setRenderT(nextT);
    const snapped = getNearestDifficulty(nextT);
    if (snapped !== lastSnapRef.current) {
      lastSnapRef.current = snapped;
      playSliderTick();
      onChange(snapped);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDragging) return;
    const nextT = clientXToT(e.clientX);
    targetT.jump(nextT);
    springT.jump(nextT);
    setRenderT(nextT);
    const snapped = getNearestDifficulty(nextT);
    if (snapped !== lastSnapRef.current) {
      lastSnapRef.current = snapped;
      playSliderTick();
      onChange(snapped);
    }
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    const snapped = getNearestDifficulty(renderT);
    setIsDragging(false);
    lastSnapRef.current = snapped;
    const snapT = DIFFICULTY_OPTIONS[snapped].sliderT;
    if (prefersReduced) {
      targetT.jump(snapT);
      springT.jump(snapT);
      setRenderT(snapT);
    } else {
      targetT.set(snapT);
    }
    onChange(snapped);
  };

  const selectStop = (key: DifficultyKey) => {
    if (key !== value) {
      playSliderTick();
    }
    lastSnapRef.current = key;
    setIsDragging(false);
    onChange(key);
  };

  const handleKeyDown = (e: KeyboardEvent<SVGSVGElement>) => {
    const idx = ORDER.indexOf(value);
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      selectStop(ORDER[Math.min(ORDER.length - 1, idx + 1)]);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      selectStop(ORDER[Math.max(0, idx - 1)]);
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectStop('EASY');
    } else if (e.key === 'End') {
      e.preventDefault();
      selectStop('HARD');
    }
  };

  return (
    <div className="flex w-full max-w-2xl flex-col items-center select-none">
      <svg
        ref={svgRef}
        tabIndex={0}
        viewBox="0 0 600 205"
        className={`h-auto w-full touch-none select-none overflow-visible outline-none focus:outline-none focus-visible:outline-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        role="slider"
        aria-label="Pilih tingkat kesulitan permainan"
        aria-valuemin={1}
        aria-valuemax={3}
        aria-valuenow={ORDER.indexOf(value) + 1}
        aria-valuetext={`${activeMeta.label} ${activeMeta.gridLabel}`}
      >
        <defs>
          <linearGradient id="arcTrackGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#5eead4" />
            <stop offset="50%" stopColor="#c4b5fd" />
            <stop offset="100%" stopColor="#f6d365" />
          </linearGradient>
          <linearGradient id="arcCasingGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#261d5c" />
            <stop offset="100%" stopColor="#120c36" />
          </linearGradient>
        </defs>

        <path
          d={`M ${P0.x} ${P0.y} Q ${P1.x} ${P1.y} ${P2.x} ${P2.y}`}
          fill="none"
          stroke="rgba(181, 207, 249, 0.35)"
          strokeWidth="28"
          strokeLinecap="round"
        />

        <path
          d={`M ${P0.x} ${P0.y} Q ${P1.x} ${P1.y} ${P2.x} ${P2.y}`}
          fill="none"
          stroke="url(#arcCasingGrad)"
          strokeWidth="22"
          strokeLinecap="round"
        />

        <path
          d={`M ${P0.x} ${P0.y} Q ${P1.x} ${P1.y} ${P2.x} ${P2.y}`}
          fill="none"
          stroke="rgba(196, 181, 253, 0.2)"
          strokeWidth="6"
          strokeLinecap="round"
        />

        <path
          d={getActiveSubCurvePath(renderT)}
          fill="none"
          stroke="url(#arcTrackGrad)"
          strokeWidth="7"
          strokeLinecap="round"
        />

        {STOPS.map((stop) => {
          const pos = getPointOnCurve(stop.t);
          const meta = DIFFICULTY_OPTIONS[stop.key];
          const isCurrent = value === stop.key;

          return (
            <g
              key={stop.key}
              onClick={(ev) => {
                ev.stopPropagation();
                selectStop(stop.key);
              }}
              className="cursor-pointer"
            >
              {/* Expand hit area without altering the rendered stop crystal. */}
              <circle cx={pos.x} cy={pos.y} r="30" fill="transparent" />

              {isCurrent && (
                <polygon
                  points={`${pos.x},${pos.y - 16} ${pos.x + 16},${pos.y} ${pos.x},${pos.y + 16} ${pos.x - 16},${pos.y}`}
                  fill={meta.accent}
                  opacity="0.22"
                />
              )}

              <polygon
                points={`${pos.x},${pos.y - (isCurrent ? 10 : 7)} ${pos.x + (isCurrent ? 10 : 7)},${pos.y} ${pos.x},${pos.y + (isCurrent ? 10 : 7)} ${pos.x - (isCurrent ? 10 : 7)},${pos.y}`}
                fill={isCurrent ? meta.accent : '#130b2e'}
                stroke="#f8f7fc"
                strokeWidth="2"
              />

              <text
                x={pos.x}
                y={pos.y + 40}
                textAnchor="middle"
                fill={isCurrent ? '#f8f7fc' : '#d8d4f2'}
                fontSize={isCurrent ? '17' : '15'}
                fontWeight={isCurrent ? '800' : '600'}
                style={{
                  fontFamily: 'var(--font-body)',
                  textShadow: '0 2px 6px rgba(4, 3, 26, 0.9)',
                }}
              >
                {meta.label}
              </text>
              <text
                x={pos.x}
                y={pos.y + 58}
                textAnchor="middle"
                fill={isCurrent ? meta.accent : '#c9c3e6'}
                fontSize="14"
                fontWeight="700"
                className="font-mono-num"
              >
                {meta.gridLabel}
              </text>
            </g>
          );
        })}

        <g
          transform={`translate(${thumbPos.x}, ${thumbPos.y}) scale(${isDragging ? 1.12 : 1})`}
          style={{ filter: 'drop-shadow(2px 3px 0 #04031a)' }}
        >
          <polygon
            points="0,-20 15,0 0,20 -15,0"
            fill={activeMeta.accent}
            stroke="#f8f7fc"
            strokeWidth="2.5"
          />
          <polygon points="0,-11 8,0 0,11 -8,0" fill="#f8f7fc" opacity="0.48" />
          <rect x="-2" y="-2" width="4" height="4" fill="#ffffff" />
        </g>
      </svg>

      <div
        role="group"
        aria-label="Pilihan cepat tingkat kesulitan"
        className="px-9slice px-9slice-cosmic mt-2 inline-flex flex-wrap items-center justify-center gap-1.5 p-1.5"
      >
        {STOPS.map((stop) => {
          const meta = DIFFICULTY_OPTIONS[stop.key];
          const isCurrent = value === stop.key;
          return (
            <button
              key={stop.key}
              type="button"
              onClick={() => selectStop(stop.key)}
              aria-pressed={isCurrent}
              className={`relative z-10 min-h-[44px] px-4 py-2 font-body text-xs font-extrabold transition-colors ${
                isCurrent ? 'text-[#fde68a]' : 'text-[#d8d4f2] hover:text-[#f8f7fc]'
              }`}
            >
              {isCurrent && (
                <motion.span
                  layoutId="difficulty-active-chip"
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 border-2 border-[#f6d365] bg-[#291b4c] shadow-[inset_0_2px_0_rgba(254,240,138,0.22)]"
                />
              )}
              <span className="relative z-10">
                {meta.label}{' '}
                <span className="font-mono-num text-[13px] opacity-90">({meta.gridLabel})</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
