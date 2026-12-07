/**
 * Screen 6 - Victory & Leaderboard (Referensi Figma Frame 12).
 * Banner kemenangan "YOU WIN!" menggunakan frame emas transparan asli (frame-gold.png)
 * dengan ledakan bintang perayaan sekali jalan (one-shot), animasi count-up skor,
 * pengiriman skor ke Django via Inertia `router.post('/scores/')`,
 * serta Top 5 Leaderboard langsung dari SQLite.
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
  { id: 1, x: -165, y: -58, color: '#f6d365', size: 14, delay: 0.02 },
  { id: 2, x: -120, y: -92, color: '#5eead4', size: 11, delay: 0.06 },
  { id: 3, x: -58, y: -102, color: '#e8bcf5', size: 12, delay: 0.04 },
  { id: 4, x: 0, y: -112, color: '#fde68a', size: 15, delay: 0.01 },
  { id: 5, x: 64, y: -100, color: '#5eead4', size: 12, delay: 0.05 },
  { id: 6, x: 125, y: -88, color: '#f6d365', size: 13, delay: 0.03 },
  { id: 7, x: 170, y: -52, color: '#b5cff9', size: 11, delay: 0.07 },
  { id: 8, x: -180, y: 12, color: '#e8bcf5', size: 10, delay: 0.09 },
  { id: 9, x: 182, y: 14, color: '#f6d365', size: 10, delay: 0.08 },
  { id: 10, x: -135, y: 54, color: '#5eead4', size: 9, delay: 0.1 },
  { id: 11, x: 138, y: 52, color: '#e8bcf5', size: 9, delay: 0.11 },
  { id: 12, x: -82, y: -42, color: '#ffffff', size: 8, delay: 0.04 },
  { id: 13, x: 86, y: -40, color: '#ffffff', size: 8, delay: 0.06 },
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

  // Animasi count-up skor mulus 60fps saat memasuki layar kemenangan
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
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28 }}
      className="mx-auto flex min-h-screen w-full max-w-5xl flex-col items-center justify-center px-5 py-5 sm:py-6"
    >
      {/* Banner YOU WIN! dengan ledakan bintang perayaan sekali jalan (one-shot) */}
      <div className="relative flex w-full flex-col items-center text-center">
        {!prefersReduced && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 z-0 -translate-x-1/2 -translate-y-1/2"
          >
            {STAR_BURST.map((star) => (
              <motion.svg
                key={star.id}
                viewBox="0 0 24 24"
                width={star.size}
                height={star.size}
                initial={{ x: 0, y: 0, scale: 0, opacity: 0, rotate: 0 }}
                animate={{
                  x: star.x,
                  y: star.y,
                  scale: [0, 1.15, 0],
                  opacity: [0, 1, 0],
                  rotate: 90,
                }}
                transition={{
                  duration: 1.05,
                  delay: star.delay,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="absolute left-0 top-0"
              >
                <path
                  d="M12 0 L15 9 L24 12 L15 15 L12 24 L9 15 L0 12 L9 9 Z"
                  fill={star.color}
                />
              </motion.svg>
            ))}
          </div>
        )}

        <p className="relative z-10 rounded-lg border border-[#7c5cff]/40 bg-[#100c36]/85 px-3.5 py-1 text-xs font-bold tracking-wider text-[#99f6e4] uppercase">
          {modeMeta.title} ({diffMeta.label} {diffMeta.gridLabel})
        </p>

        <motion.div
          initial={{ scale: 0.88, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 18 }}
          className="relative z-10 mt-2 w-full"
        >
          <OrnateBanner variant="gold" size="md">
            <h1 className="font-display text-lg text-[#241304] sm:text-2xl">
              YOU WIN!
            </h1>
          </OrnateBanner>
        </motion.div>
      </div>

      {/* Ringkasan Statistik Sesi (Multi-Tone Cosmic Mythical: Mint, Periwinkle, Gold) */}
      <div className="mt-5 grid w-full max-w-3xl grid-cols-3 gap-3 sm:gap-4">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, type: 'spring', stiffness: 220, damping: 20 }}
          className="rounded-xl border-2 border-[#5eead4]/65 bg-gradient-to-b from-[#103848]/95 to-[#0c2338]/95 p-3.5 text-center shadow-lg sm:p-4"
        >
          <p className="text-xs font-bold text-[#a7f3d0]">Waktu</p>
          <p className="font-mono-num mt-1 text-xl font-extrabold text-[#5eead4] sm:text-2xl">
            {formatDuration(result.elapsedSeconds)}
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14, type: 'spring', stiffness: 220, damping: 20 }}
          className="rounded-xl border-2 border-[#b5cff9]/65 bg-gradient-to-b from-[#1c2670]/95 to-[#12164c]/95 p-3.5 text-center shadow-lg sm:p-4"
        >
          <p className="text-xs font-bold text-[#e0e7ff]">Langkah</p>
          <p className="font-mono-num mt-1 text-xl font-extrabold text-[#e8bcf5] sm:text-2xl">
            {result.moves}
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 220, damping: 20 }}
          className="rounded-xl border-2 border-[#f6d365]/80 bg-gradient-to-b from-[#33224a]/95 to-[#1f1338]/95 p-3.5 text-center shadow-lg sm:p-4"
        >
          <p className="text-xs font-bold text-[#fde68a]">Skor</p>
          <p className="font-mono-num mt-1 text-xl font-extrabold text-[#f6d365] sm:text-2xl">
            {displayScore}
          </p>
        </motion.div>
      </div>

      {/* Form Simpan Skor (Royal Indigo-Lilac) & Top 5 Leaderboard (Cobalt-Gold) */}
      <div className="mt-5 grid w-full max-w-4xl grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border-2 border-[#b5cff9]/55 bg-gradient-to-b from-[#171d63]/95 to-[#101042]/95 p-5 shadow-xl sm:p-6">
          <h2 className="text-base font-extrabold text-[#f8f7fc]">
            Simpan Skor ke Leaderboard UIB
          </h2>
          <p className="mt-1 text-xs text-[#d8d4f2]">
            Skor dikirim ke Django melalui Inertia.js dan tersimpan di SQLite.
          </p>

          {saved ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              role="status"
              className="mt-5 rounded-xl border-2 border-[#2dd4bf] bg-[#134e4a]/50 p-5 text-center"
            >
              <p className="text-sm font-extrabold text-[#99f6e4]">
                Skor berhasil disimpan ke SQLite!
              </p>
              <p className="mt-1 text-xs text-[#f8f7fc]">
                {lastSavedScore
                  ? `${lastSavedScore.playerName} memperoleh ${lastSavedScore.scorePoints} poin.`
                  : 'Daftar Top 5 Leaderboard telah diperbarui.'}
              </p>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 space-y-3" noValidate>
              <div>
                <label htmlFor="victory-nama" className="mb-1 block text-xs font-semibold text-[#f8f7fc]">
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
                  className="min-h-[44px] w-full rounded-xl border border-[#7c5cff]/70 bg-[#100c36] px-3.5 py-2 text-sm text-[#f8f7fc] placeholder-[#c9c3e6]/65 transition-colors focus:border-[#fde68a]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="victory-npm" className="mb-1 block text-xs font-semibold text-[#f8f7fc]">
                    NPM (opsional)
                  </label>
                  <input
                    id="victory-npm"
                    type="text"
                    value={npm}
                    onChange={(e) => setNpm(e.target.value)}
                    placeholder="Nomor NPM"
                    maxLength={30}
                    className="min-h-[44px] w-full rounded-xl border border-[#7c5cff]/70 bg-[#100c36] px-3.5 py-2 text-sm text-[#f8f7fc] placeholder-[#c9c3e6]/65 transition-colors focus:border-[#fde68a]"
                  />
                </div>
                <div>
                  <label htmlFor="victory-prodi" className="mb-1 block text-xs font-semibold text-[#f8f7fc]">
                    Program Studi
                  </label>
                  <input
                    id="victory-prodi"
                    type="text"
                    value={programStudi}
                    onChange={(e) => setProgramStudi(e.target.value)}
                    placeholder="Nama program studi"
                    maxLength={60}
                    className="min-h-[44px] w-full rounded-xl border border-[#7c5cff]/70 bg-[#100c36] px-3.5 py-2 text-sm text-[#f8f7fc] placeholder-[#c9c3e6]/65 transition-colors focus:border-[#fde68a]"
                  />
                </div>
              </div>

              {errorMsg && (
                <p role="alert" className="rounded-lg border border-rose-400 bg-rose-950/75 px-3 py-2 text-xs font-semibold text-rose-200">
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

        <div className="rounded-2xl border-2 border-[#f6d365]/65 bg-gradient-to-b from-[#1b1654]/95 to-[#0f103d]/95 p-5 shadow-xl sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#f6d365]">Top 5 Leaderboard</h2>
            <span className="rounded-md bg-[#134e4a] px-2.5 py-0.5 text-xs font-bold text-[#99f6e4]">
              SQLite Live
            </span>
          </div>

          {topFive.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#d8d4f2]">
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
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + idx * 0.05, duration: 0.24 }}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs ${
                      isNew
                        ? 'border-[#5eead4] bg-[#134e4a]/55'
                        : 'border-[#b5cff9]/30 bg-[#0d1245]/85'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono-num text-xs font-extrabold ${rankBadgeClass}`}
                      >
                        {entry.rank}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[#f8f7fc]">
                          {entry.playerName}
                          {entry.npm ? ` (${entry.npm})` : ''}
                        </p>
                        <p className="truncate text-[11px] text-[#d8d4f2]">
                          {entry.theme}, {entry.difficulty}, {entry.formattedTime}, {entry.moves} langkah
                        </p>
                      </div>
                    </div>
                    <span className="ml-2 shrink-0 font-mono-num text-sm font-extrabold text-[#99f6e4]">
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
