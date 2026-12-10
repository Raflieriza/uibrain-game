import { useEffect, useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Award, Crown, Medal, Trophy } from 'lucide-react';
import {
  DIFFICULTY_OPTIONS,
  MODE_OPTIONS,
  formatDuration,
  type GameResult,
  type LeaderboardEntry,
  type ScoreSubmitResponse,
} from '../../types/game';
import { MythicBadge } from '../cosmic/MythicBadge';
import { OrnateBanner } from '../cosmic/OrnateBanner';
import { OrnateButton } from '../cosmic/OrnateButton';

interface VictoryScreenProps {
  result: GameResult;
  boards: Record<string, LeaderboardEntry[]>;
  lastSavedScore: LeaderboardEntry | null;
  onScoreSaved?: (response: ScoreSubmitResponse) => void;
  onPlayAgain: () => void;
  onGoHome: () => void;
}

const STAR_BURST = [
  { id: 1, x: -165, y: -58, color: '#f6d365', size: 12, delay: 0.02 },
  { id: 2, x: -120, y: -92, color: '#5eead4', size: 10, delay: 0.06 },
  { id: 3, x: -58, y: -102, color: '#e8bcf5', size: 10, delay: 0.04 },
  { id: 4, x: 0, y: -112, color: '#fde68a', size: 14, delay: 0.01 },
  { id: 5, x: 64, y: -100, color: '#5eead4', size: 10, delay: 0.05 },
  { id: 6, x: 125, y: -88, color: '#f6d365', size: 12, delay: 0.03 },
  { id: 7, x: 170, y: -52, color: '#b5cff9', size: 10, delay: 0.07 },
  { id: 8, x: -180, y: 12, color: '#e8bcf5', size: 8, delay: 0.09 },
  { id: 9, x: 182, y: 14, color: '#f6d365', size: 8, delay: 0.08 },
];

export function VictoryScreen({
  result,
  boards,
  lastSavedScore,
  onScoreSaved,
  onPlayAgain,
  onGoHome,
}: VictoryScreenProps) {
  const prefersReduced = useReducedMotion();
  const [nama, setNama] = useState('');
  const [npm, setNpm] = useState('');
  const [programStudi, setProgramStudi] = useState('Sistem Informasi');
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const targetScore = saved && lastSavedScore ? lastSavedScore.scorePoints : result.estimatedScore;
  const [displayScore, setDisplayScore] = useState(prefersReduced ? targetScore : 0);

  useEffect(() => {
    if (prefersReduced) {
      setDisplayScore(targetScore);
      return;
    }

    let rafId = 0;
    const duration = 680;
    const startVal = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(startVal + (targetScore - startVal) * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [targetScore, prefersReduced]);

  const modeMeta = MODE_OPTIONS.find((m) => m.key === result.theme) ?? MODE_OPTIONS[0];
  const diffMeta = DIFFICULTY_OPTIONS[result.difficulty];
  const boardKey = `${result.theme}:${result.difficulty}`;
  const currentTopFive = boards[boardKey] ?? [];
  const higherCount = currentTopFive.filter((entry) => entry.scorePoints > targetScore).length;
  const projectedRank = higherCount + 1;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = nama.trim();
    if (!cleanName) {
      setErrorMsg('Isi Nama Pemain terlebih dahulu sebelum menyimpan skor.');
      return;
    }

    setErrorMsg('');
    setSubmitting(true);

    try {
      const response = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerName: cleanName,
          npm: npm.trim(),
          programStudi: programStudi.trim() || 'Sistem Informasi',
          theme: result.theme,
          difficulty: result.difficulty,
          moves: result.moves,
          timeSeconds: result.elapsedSeconds,
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        const detail =
          typeof data?.detail === 'string'
            ? data.detail
            : Array.isArray(data?.detail) && data.detail[0]?.msg
              ? String(data.detail[0].msg)
              : 'Gagal menyimpan skor ke server. Coba lagi sebentar lagi.';
        setErrorMsg(detail);
        setSubmitting(false);
        return;
      }

      onScoreSaved?.(data as ScoreSubmitResponse);
      setSaved(true);
      setSubmitting(false);
    } catch {
      setErrorMsg('Gagal terhubung ke server FastAPI. Coba lagi sebentar lagi.');
      setSubmitting(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="mx-auto flex min-h-[100dvh] w-full max-w-[1440px] flex-col items-center justify-center px-14 py-6"
    >
      <div className="relative flex w-full flex-col items-center text-center">
        {!prefersReduced && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 z-0 -translate-x-1/2 -translate-y-1/2"
          >
            {STAR_BURST.map((star) => (
              <motion.svg
                key={star.id}
                viewBox="0 0 16 16"
                width={star.size}
                height={star.size}
                initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
                animate={{
                  x: star.x,
                  y: star.y,
                  scale: [0, 1, 0],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 0.95,
                  delay: star.delay,
                  ease: 'easeOut',
                }}
                className="absolute left-0 top-0"
              >
                <path
                  d="M6 0 H10 V2 H12 V4 H14 V6 H16 V10 H14 V12 H12 V14 H10 V16 H6 V14 H4 V12 H2 V10 H0 V6 H2 V4 H4 V2 H6 Z"
                  fill={star.color}
                />
              </motion.svg>
            ))}
          </div>
        )}

        <div className="relative z-10">
          <MythicBadge tone="cyan">
            <span className="uppercase">
              {modeMeta.title} ({diffMeta.label} {diffMeta.gridLabel})
            </span>
          </MythicBadge>
        </div>

        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 18 }}
          className="relative z-10 mt-2 w-full"
        >
          <OrnateBanner variant="gold" size="md">
            <h1 className="text-lg text-[#241304]">YOU WIN!</h1>
          </OrnateBanner>
        </motion.div>
      </div>

      <div className="mt-5 grid w-full max-w-4xl grid-cols-3 gap-5">
        {[
          { label: 'Waktu', value: formatDuration(result.elapsedSeconds), slice: 'px-9slice-cyan', text: '#5eead4' },
          { label: 'Langkah', value: String(result.moves), slice: 'px-9slice-cosmic', text: '#e8bcf5' },
          { label: 'Skor', value: String(displayScore), slice: 'px-9slice-gold-dark', text: '#f6d365' },
        ].map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 + idx * 0.05, type: 'spring', stiffness: 220, damping: 20 }}
            className={`px-9slice ${stat.slice} p-4 text-center`}
            style={{ color: stat.text }}
          >
            <p className="font-body text-xs font-bold text-[#d8d4f2]">{stat.label}</p>
            <p className="font-mono-num mt-1 text-2xl font-extrabold">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="mt-5 grid w-full max-w-6xl grid-cols-2 gap-6">
        <div className="cosmic-read-panel p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xs text-[#f8f7fc]">
              Simpan Skor ke Leaderboard UIB
            </h2>
            <MythicBadge tone="gold">
              {modeMeta.shortTitle} · {diffMeta.label}
            </MythicBadge>
          </div>
          <p className="mt-2 font-body text-xs text-[#d8d4f2]">
            {!saved && projectedRank <= 5
              ? `Skor ini berpotensi masuk Peringkat #${projectedRank} di Top 5 ${modeMeta.shortTitle} (${diffMeta.label}).`
              : `Gunakan nama unik Anda untuk dicatat di papan skor ${modeMeta.shortTitle} (${diffMeta.label} ${diffMeta.gridLabel}).`}
          </p>

          {saved ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              role="status"
              className="mt-5 border-[3px] border-[#2dd4bf] bg-[#134e4a]/60 p-5 text-center shadow-[3px_3px_0_#05352f]"
            >
              <p className="font-body text-sm font-extrabold text-[#99f6e4]">
                Skor berhasil dicatat ke Hall of Fame!
              </p>
              <p className="mt-1 font-body text-xs text-[#f8f7fc]">
                {lastSavedScore
                  ? `${lastSavedScore.playerName} menempati Peringkat #${lastSavedScore.rank} dengan ${lastSavedScore.scorePoints} poin.`
                  : 'Daftar Top 5 Leaderboard telah diperbarui.'}
              </p>
              <div className="mt-4 flex justify-center">
                <OrnateButton variant="green" size="sm" onClick={onPlayAgain}>
                  MAIN LAGI SEKARANG
                </OrnateButton>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 space-y-3" noValidate>
              <div>
                <label htmlFor="victory-nama" className="mb-1 block font-body text-xs font-semibold text-[#f8f7fc]">
                  Nama Pemain (wajib &amp; unik)
                </label>
                <input
                  id="victory-nama"
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => {
                    setNama(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Nama atau inisial unik Anda"
                  maxLength={80}
                  className="px-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="victory-npm" className="mb-1 block font-body text-xs font-semibold text-[#f8f7fc]">
                    NPM (opsional)
                  </label>
                  <input
                    id="victory-npm"
                    type="text"
                    value={npm}
                    onChange={(e) => setNpm(e.target.value)}
                    placeholder="Nomor NPM"
                    maxLength={30}
                    className="px-input"
                  />
                </div>
                <div>
                  <label htmlFor="victory-prodi" className="mb-1 block font-body text-xs font-semibold text-[#f8f7fc]">
                    Program Studi
                  </label>
                  <input
                    id="victory-prodi"
                    type="text"
                    value={programStudi}
                    onChange={(e) => setProgramStudi(e.target.value)}
                    placeholder="Nama program studi"
                    maxLength={60}
                    className="px-input"
                  />
                </div>
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  className="border-[3px] border-rose-400 bg-rose-950/80 px-3 py-2 font-body text-xs font-semibold text-rose-200 shadow-[2px_2px_0_#3a1020]"
                >
                  Peringatan: {errorMsg}
                </p>
              )}

              <div className="pt-1 text-center">
                <OrnateButton
                  type="submit"
                  variant="ice"
                  size="md"
                  disabled={submitting}
                  className="w-full"
                >
                  {submitting ? 'MENYIMPAN...' : 'SIMPAN SKOR'}
                </OrnateButton>
              </div>
            </form>
          )}
        </div>

        <div className="cosmic-read-panel px-panel-gold p-6">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-display text-xs text-[#f6d365]">Top 5 Leaderboard</h2>
            <MythicBadge tone="cyan">
              {modeMeta.shortTitle} · {diffMeta.label} {diffMeta.gridLabel}
            </MythicBadge>
          </div>

          {currentTopFive.length === 0 ? (
            <div className="border-[2px] border-[#5a66c9]/40 bg-[#0b1038]/80 px-4 py-8 text-center">
              <Trophy className="mx-auto mb-2 h-8 w-8 text-[#fde68a]/50" aria-hidden="true" />
              <p className="font-body text-xs font-bold text-[#e8e6fa]">
                Belum ada skor di {modeMeta.shortTitle} ({diffMeta.label} {diffMeta.gridLabel}).
              </p>
              <p className="mt-1 font-body text-[11px] text-[#b5cff9]">
                Simpan skormu untuk mengisi peringkat pertama!
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {currentTopFive.map((entry, idx) => {
                const isNew = Boolean(saved && lastSavedScore && lastSavedScore.id === entry.id);
                const isFirst = entry.rank === 1;
                const isSecond = entry.rank === 2;
                const isThird = entry.rank === 3;
                const rankBadgeClass = isFirst
                  ? 'bg-[#f6d365] text-[#241304] border-[#fff8c5]'
                  : isSecond
                    ? 'bg-[#b5cff9] text-[#0c1452] border-[#e0edff]'
                    : isThird
                      ? 'bg-[#f4b5ff] text-[#221048] border-[#fae8ff]'
                      : 'bg-[#241c63] text-[#f8f7fc] border-[#6f59c9]';
                const rowStyle = isNew
                  ? 'border-[#5eead4] bg-[#134e4a]/70 shadow-[0_0_16px_rgba(94,234,212,0.3)]'
                  : isFirst
                    ? 'border-[#f6d365] bg-gradient-to-r from-[#2c1f5e] via-[#1c1a58] to-[#261a44] shadow-[0_0_14px_rgba(246,211,101,0.22)]'
                    : isSecond
                      ? 'border-[#b5cff9]/75 bg-[#121958]'
                      : isThird
                        ? 'border-[#e8bcf5]/70 bg-[#181552]'
                        : 'border-[#b5cff9]/40 bg-[#0d1245]';

                return (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.08 + idx * 0.04, duration: 0.2 }}
                    className={`flex items-center justify-between border-[2px] px-3.5 py-2.5 text-xs shadow-[3px_3px_0_#04031a] ${rowStyle}`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center border-[2px] font-mono-num text-sm font-extrabold ${rankBadgeClass}`}
                      >
                        {isFirst ? (
                          <Crown className="h-4 w-4" aria-hidden="true" />
                        ) : isSecond ? (
                          <Medal className="h-4 w-4" aria-hidden="true" />
                        ) : isThird ? (
                          <Award className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          entry.rank
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="truncate font-body text-sm font-extrabold text-[#f8f7fc]">
                            {entry.playerName}
                          </p>
                          {entry.npm ? (
                            <span className="shrink-0 font-mono-num text-[11px] font-semibold text-[#b5cff9]">
                              ({entry.npm})
                            </span>
                          ) : null}
                          {isNew && (
                            <span className="shrink-0 border border-[#5eead4] bg-[#0f3f3c] px-1.5 py-0.5 font-pixel text-[8px] text-[#99f6e4]">
                              KAMU
                            </span>
                          )}
                        </div>
                        <p className="truncate font-body text-[11px] text-[#d8d4f2]">
                          {entry.programStudi || 'Mahasiswa UIB'} · {entry.formattedTime} · {entry.moves} langkah
                        </p>
                      </div>
                    </div>
                    <div className="ml-3 shrink-0 text-right">
                      <p
                        className={`font-mono-num text-lg font-extrabold leading-none ${
                          isFirst ? 'text-[#fde68a]' : 'text-[#99f6e4]'
                        }`}
                      >
                        {entry.scorePoints}
                      </p>
                      <p className="mt-0.5 font-pixel-soft text-[11px] tracking-wider text-[#b5cff9]">
                        PTS
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-4 pb-2">
        <OrnateButton variant="green" size="lg" onClick={onPlayAgain}>
          MAIN LAGI
        </OrnateButton>
        <OrnateButton variant="gold" size="lg" onClick={onGoHome}>
          HOME
        </OrnateButton>
      </div>
    </motion.section>
  );
}
