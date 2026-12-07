/**
 * Curved Difficulty Slider (Screen 4 - Referensi Figma Frame 10).
 * Menggunakan SVG Quadratic Bezier Path melengkung ke bawah dengan indikator berlian
 * yang meluncur mulus mengikuti garis lengkung + kemiringan tangen kurva,
 * mendukung geser pointer/sentuhan dan navigasi keyboard (Panah Kiri/Kanan/Home/End).
 *
 * Kurva: B(t) = (1-t)^2 * P0 + 2(1-t)t * P1 + t^2 * P2
 */
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useMotionValue, useMotionValueEvent, useReducedMotion, useSpring } from 'framer-motion';
import { DIFFICULTY_OPTIONS, type DifficultyKey } from '../../types/game';
import { playSliderTick } from '../../utils/sound';

interface CurvedDifficultySliderProps {
  value: DifficultyKey;
  onChange: (level: DifficultyKey) => void;
}

const P0 = { x: 60, y: 65 };
const P1 = { x: 300, y: 175 };
const P2 = { x: 540, y: 65 };

const ORDER: DifficultyKey[] = ['EASY', 'MEDIUM', 'HARD'];

const STOPS: Array<{ key: DifficultyKey; t: number }> = [
  { key: 'EASY', t: 0.15 },
  { key: 'MEDIUM', t: 0.5 },
  { key: 'HARD', t: 0.85 },
];

function getPointOnCurve(t: number): { x: number; y: number } {
  const u = 1 - t;
  return {
    x: u * u * P0.x + 2 * u * t * P1.x + t * t * P2.x,
    y: u * u * P0.y + 2 * u * t * P1.y + t * t * P2.y,
  };
}

/** Hitung sudut tangen kurva Bezier pada parameter t (dalam derajat, dibatasi lembut) */
function getCurveAngleDeg(t: number): number {
  const dx = 2 * (1 - t) * (P1.x - P0.x) + 2 * t * (P2.x - P1.x);
  const dy = 2 * (1 - t) * (P1.y - P0.y) + 2 * t * (P2.y - P1.y);
  return (Math.atan2(dy, dx) * 180) / Math.PI * 0.55;
}

/** Sub-kurva Bezier eksak dari P0 hingga parameter t menggunakan algoritma De Casteljau */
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
  const springT = useSpring(targetT, { stiffness: 320, damping: 28, mass: 0.65 });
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
  const thumbTilt = getCurveAngleDeg(renderT);
  const activeMeta = DIFFICULTY_OPTIONS[value];

  const clientXToT = useCallback((clientX: number): number => {
    const svg = svgRef.current;
    if (!svg) return 0.5;
    const rect = svg.getBoundingClientRect();
    const viewX = ((clientX - rect.left) / rect.width) * 600;
    const rawT = (viewX - P0.x) / (P2.x - P0.x);
    return Math.min(0.85, Math.max(0.15, rawT));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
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
    <div className="w-full max-w-2xl select-none">
      <svg
        ref={svgRef}
        tabIndex={0}
        viewBox="0 0 600 220"
        className={`h-auto w-full touch-none overflow-visible rounded-xl ${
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
            <stop offset="0%" stopColor="#2c226b" />
            <stop offset="100%" stopColor="#140d3a" />
          </linearGradient>
        </defs>

        {/* Garis konstelasi tipis di atas lengkungan (referensi Frame 10) */}
        <path
          d="M 105 54 Q 165 34 225 54 T 345 54 T 465 54"
          fill="none"
          stroke="rgba(216, 212, 242, 0.35)"
          strokeWidth="1.8"
          strokeDasharray="4 6"
          strokeLinecap="round"
        />

        {/* Bingkai luar rel lengkung */}
        <path
          d={`M ${P0.x} ${P0.y} Q ${P1.x} ${P1.y} ${P2.x} ${P2.y}`}
          fill="none"
          stroke="rgba(181, 207, 249, 0.35)"
          strokeWidth="32"
          strokeLinecap="round"
        />

        {/* Lapisan dasar trek lengkung */}
        <path
          d={`M ${P0.x} ${P0.y} Q ${P1.x} ${P1.y} ${P2.x} ${P2.y}`}
          fill="none"
          stroke="url(#arcCasingGrad)"
          strokeWidth="26"
          strokeLinecap="round"
        />

        {/* Rel redup penuh */}
        <path
          d={`M ${P0.x} ${P0.y} Q ${P1.x} ${P1.y} ${P2.x} ${P2.y}`}
          fill="none"
          stroke="rgba(196, 181, 253, 0.22)"
          strokeWidth="7"
          strokeLinecap="round"
        />

        {/* Lintasan aktif bercahaya mengikuti posisi berlian */}
        <path
          d={getActiveSubCurvePath(renderT)}
          fill="none"
          stroke="url(#arcTrackGrad)"
          strokeWidth="8"
          strokeLinecap="round"
        />

        {/* 3 Titik Pemberhentian: Easy, Medium, Hard */}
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
              {isCurrent && (
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r="16"
                  fill={meta.accent}
                  opacity="0.22"
                />
              )}
              <circle
                cx={pos.x}
                cy={pos.y}
                r={isCurrent ? 10 : 7}
                fill={isCurrent ? meta.accent : '#130b2e'}
                stroke="#f8f7fc"
                strokeWidth="2.5"
              />

              <text
                x={pos.x}
                y={pos.y + 48}
                textAnchor="middle"
                fill={isCurrent ? '#f8f7fc' : '#d8d4f2'}
                fontSize={isCurrent ? '18' : '15'}
                fontWeight={isCurrent ? '800' : '600'}
                style={{ textShadow: '0 2px 8px rgba(8, 10, 48, 0.9)' }}
              >
                {meta.label}
              </text>
              <text
                x={pos.x}
                y={pos.y + 68}
                textAnchor="middle"
                fill={isCurrent ? meta.accent : '#c9c3e6'}
                fontSize="12"
                fontWeight="700"
                className="font-mono-num"
              >
                {meta.gridLabel}
              </text>
            </g>
          );
        })}

        {/* Diamond / Crystal Thumb yang meluncur mulus dan miring mengikuti tangen lengkungan */}
        <g
          transform={`translate(${thumbPos.x}, ${thumbPos.y - 24}) rotate(${thumbTilt.toFixed(1)}) scale(${
            isDragging ? 1.12 : 1
          })`}
          style={{ filter: `drop-shadow(0 0 12px ${activeMeta.accent})` }}
        >
          <polygon
            points="0,-24 16,0 0,24 -16,0"
            fill={activeMeta.accent}
            stroke="#f8f7fc"
            strokeWidth="2.5"
          />
          <polygon points="0,-13 8,0 0,13 -8,0" fill="#f8f7fc" opacity="0.52" />
          <circle cx="0" cy="-4" r="2.5" fill="#ffffff" />
        </g>
      </svg>

      {/* Tombol Pilihan Langsung (target sentuh >= 44px untuk HP & aksesibilitas) */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        {STOPS.map((stop) => {
          const meta = DIFFICULTY_OPTIONS[stop.key];
          const isCurrent = value === stop.key;
          return (
            <button
              key={stop.key}
              type="button"
              onClick={() => selectStop(stop.key)}
              aria-pressed={isCurrent}
              className={`min-h-[44px] rounded-xl border-2 px-4 py-2 text-xs font-extrabold transition-all duration-200 ${
                isCurrent
                  ? 'scale-[1.03] border-[#f6d365] bg-[#1e1756] text-[#f8f7fc] shadow-[0_6px_16px_rgba(8,10,48,0.45)]'
                  : 'border-[#7c5cff]/55 bg-[#120e3d]/90 text-[#d8d4f2] hover:border-[#c4b5fd] hover:text-[#f8f7fc]'
              }`}
            >
              {meta.label} ({meta.gridLabel})
            </button>
          );
        })}
      </div>
    </div>
  );
}
