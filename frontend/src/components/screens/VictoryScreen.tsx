/**
 * Screen 6 - Victory & Leaderboard (visual pixel, perilaku sama).
 */
import { useEffect, useState, type FormEvent } from 'react';
import { router } from '@inertiajs/react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  DIFFICULTY_OPTIONS,
  MODE_OPTIONS,
  type GameResult,
  type LeaderboardEntry,
  type PlayerProfile,
} from '../../types/game';
import { OrnateBanner } from '../cosmic/OrnateBanner';
import { OrnateButton } from '../cosmic/OrnateButton';

interface VictoryScreenProps {
  result: GameResult;
  topFive: LeaderboardEntry[];
  lastSavedScore: LeaderboardEntry | null;
  profile: PlayerProfile;
  onUpdateProfile: (next: PlayerProfile) => void;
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

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function VictoryScreen({
  result,
  topFive,
  lastSavedScore,
  profile,
  onUpdateProfile,
  onPlayAgain,
  onGoHome,
}: VictoryScreenProps) {
  const prefersReduced = useReducedMotion();
  const [nama, setNama] = useState(profile.nama);
  const [npm, setNpm] = useState(profile.npm);
  const [programStudi, setProgramStudi] = useState(profile.programStudi || 'Sistem Informasi');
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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = nama.trim();
    if (!cleanName) {
      setErrorMsg('Isi Nama Pemain terlebih dahulu sebelum menyimpan skor.');
      return;
    }

    setErrorMsg('');
    setSubmitting(true);

    onUpdateProfile({
      nama: cleanName,
      npm: npm.trim(),
      programStudi: programStudi.trim() || 'Sistem Informasi',
    });

    router.post(
      '/scores/',
      {
        playerName: cleanName,
        npm: npm.trim(),
        programStudi: programStudi.trim() || 'Sistem Informasi',
        theme: result.theme,
        difficulty: result.difficulty,
        moves: result.moves,
        timeSeconds: result.elapsedSeconds,
      },
      {
        preserveState: true,
        preserveScroll: true,
        onSuccess: () => {
          setSaved(true);
          setSubmitting(false);
        },
        onError: () => {
          setErrorMsg('Gagal menyimpan skor ke server Django. Coba lagi sebentar lagi.');
          setSubmitting(false);
        },
      }
    );
  };

  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28 }}
      className="mx-auto flex min-h-screen w-full max-w-5xl flex-col items-center justify-center px-5 py-5 sm:py-6"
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

        <p className="relative z-10 px-badge px-badge-cyan uppercase">
          {modeMeta.title} ({diffMeta.label} {diffMeta.gridLabel})
        </p>

        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 18 }}
          className="relative z-10 mt-2 w-full"
        >
          <OrnateBanner variant="gold" size="md">
            <h1 className="text-sm text-[#241304] sm:text-lg">YOU WIN!</h1>
          </OrnateBanner>
        </motion.div>
      </div>

      <div className="mt-5 grid w-full max-w-3xl grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: 'Waktu', value: formatDuration(result.elapsedSeconds), tone: 'border-[#5eead4] text-[#5eead4]' },
          { label: 'Langkah', value: String(result.moves), tone: 'border-[#b5cff9] text-[#e8bcf5]' },
          { label: 'Skor', value: String(displayScore), tone: 'border-[#f6d365] text-[#f6d365]' },
        ].map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 + idx * 0.05, type: 'spring', stiffness: 220, damping: 20 }}
            className={`border-[3px] bg-[#12103a] p-3.5 text-center shadow-[4px_4px_0_#04031a] px-corners-sm sm:p-4 ${stat.tone}`}
          >
            <p className="font-body text-xs font-bold text-[#d8d4f2]">{stat.label}</p>
            <p className="font-mono-num mt-1 text-xl font-extrabold sm:text-2xl">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="mt-5 grid w-full max-w-4xl grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="border-[3px] border-[#b5cff9] bg-[#12103a] p-5 shadow-[5px_5px_0_#04031a] px-corners sm:p-6">
          <h2 className="font-display text-[11px] text-[#f8f7fc] sm:text-xs">
            Simpan Skor ke Leaderboard UIB
          </h2>
          <p className="mt-2 font-body text-xs text-[#d8d4f2]">
            Skor dikirim ke Django melalui Inertia.js dan tersimpan di SQLite.
          </p>

          {saved ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              role="status"
              className="mt-5 border-[3px] border-[#2dd4bf] bg-[#134e4a]/60 p-5 text-center shadow-[3px_3px_0_#05352f]"
            >
              <p className="font-body text-sm font-extrabold text-[#99f6e4]">
                Skor berhasil disimpan ke SQLite!
              </p>
              <p className="mt-1 font-body text-xs text-[#f8f7fc]">
                {lastSavedScore
                  ? `${lastSavedScore.playerName} memperoleh ${lastSavedScore.scorePoints} poin.`
                  : 'Daftar Top 5 Leaderboard telah diperbarui.'}
              </p>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 space-y-3" noValidate>
              <div>
                <label htmlFor="victory-nama" className="mb-1 block font-body text-xs font-semibold text-[#f8f7fc]">
                  Nama Pemain (wajib)
                </label>
                <input
                  id="victory-nama"
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Nama lengkap Anda"
                  maxLength={80}
                  className="px-input"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                  variant="gold"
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

        <div className="border-[3px] border-[#f6d365] bg-[#12103a] p-5 shadow-[5px_5px_0_#3a2808] px-corners sm:p-6">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-display text-[11px] text-[#f6d365] sm:text-xs">Top 5 Leaderboard</h2>
            <span className="px-badge px-badge-cyan">SQLite Live</span>
          </div>

          {topFive.length === 0 ? (
            <p className="py-6 text-center font-body text-xs text-[#d8d4f2]">
              Belum ada skor tersimpan. Simpan skormu untuk mengisi peringkat pertama.
            </p>
          ) : (
            <div className="space-y-2">
              {topFive.map((entry, idx) => {
                const isNew = Boolean(saved && lastSavedScore && lastSavedScore.id === entry.id);
                const rankBadgeClass =
                  entry.rank === 1
                    ? 'bg-[#f6d365] text-[#241304]'
                    : entry.rank === 2
                      ? 'bg-[#b5cff9] text-[#0c1452]'
                      : entry.rank === 3
                        ? 'bg-[#e8bcf5] text-[#221048]'
                        : 'bg-[#241c63] text-[#f8f7fc]';
                return (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.08 + idx * 0.04, duration: 0.2 }}
                    className={`flex items-center justify-between border-[2px] px-3.5 py-2.5 text-xs shadow-[2px_2px_0_#04031a] ${
                      isNew
                        ? 'border-[#5eead4] bg-[#134e4a]/55'
                        : 'border-[#b5cff9]/40 bg-[#0d1245]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center font-mono-num text-sm font-extrabold ${rankBadgeClass}`}
                      >
                        {entry.rank}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-body font-bold text-[#f8f7fc]">
                          {entry.playerName}
                          {entry.npm ? ` (${entry.npm})` : ''}
                        </p>
                        <p className="truncate font-body text-[11px] text-[#d8d4f2]">
                          {entry.theme}, {entry.difficulty}, {entry.formattedTime}, {entry.moves} langkah
                        </p>
                      </div>
                    </div>
                    <span className="ml-2 shrink-0 font-mono-num text-base font-extrabold text-[#99f6e4]">
                      {entry.scorePoints}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-4 pb-2">
        <OrnateButton variant="lavender" size="lg" onClick={onPlayAgain}>
          MAIN LAGI
        </OrnateButton>
        <OrnateButton variant="cosmic" size="lg" onClick={onGoHome}>
          HOME
        </OrnateButton>
      </div>
    </motion.section>
  );
}
