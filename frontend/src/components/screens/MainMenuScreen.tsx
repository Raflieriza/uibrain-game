/**
 * Screen 1 - Main Menu (Persis Struktur Figma Frame 7).
 * - Sisi Kiri (full-bleed tak terhalang): Ilustrasi pixel-art mahasiswa UIB & meja kartu kosmik
 *   dengan pita judul ramping di tepi bawah agar seluruh adegan kartu tetap terlihat utuh.
 * - Sisi Kanan: Command Rail Cosmic Mythical dengan Maskot + 3 tombol `frame-ice.png` asli
 *   (START, OPTIONS, GALLERY) + akses cepat Peringkat Top 5 (modal Escape-closable) & Profil Pemain.
 */
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { CardItem, LeaderboardEntry, PlayerProfile } from '../../types/game';
import { playClick } from '../../utils/sound';
import { OrnateBanner } from '../cosmic/OrnateBanner';
import { OrnateButton } from '../cosmic/OrnateButton';
import { UIBrainLogo } from '../cosmic/UIBrainLogo';

interface MainMenuScreenProps {
  cards: CardItem[];
  topFive: LeaderboardEntry[];
  profile: PlayerProfile;
  totalGamesPlayed: number;
  onStart: () => void;
  onOptions: () => void;
  onGallery: () => void;
}

export function MainMenuScreen({
  topFive,
  profile,
  totalGamesPlayed,
  onStart,
  onOptions,
  onGallery,
}: MainMenuScreenProps) {
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  useEffect(() => {
    if (!showLeaderboard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowLeaderboard(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showLeaderboard]);

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.99 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="grid min-h-screen w-full grid-cols-1 lg:grid-cols-[1.58fr_1fr]"
    >
      {/* SISI KIRI: Full-Bleed Pixel Art Hero Campus (tidak tertutup kotak bertumpuk) */}
      <div className="relative order-2 flex min-h-[340px] flex-col justify-end overflow-hidden bg-[#0e1147] lg:order-1 lg:min-h-screen">
        <motion.img
          src="/images/ui/hero-campus.jpg"
          alt="Ilustrasi pixel art mahasiswa Universitas Internasional Batam bermain kartu memori di kelas"
          width={1408}
          height={768}
          fetchPriority="high"
          initial={{ scale: 1.04, opacity: 0.85 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="pixelated absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Scrim tipis hanya di dasar bawah agar kartu di meja tetap terlihat penuh */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#090c38]/95 via-[#090c38]/55 to-transparent"
        />

        <div className="relative z-10 flex flex-wrap items-end justify-between gap-3 px-5 py-4 sm:px-7 sm:py-5">
          <div>
            <h1 className="font-display text-base text-[#f8f7fc] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] sm:text-xl">
              UIBRAIN
            </h1>
            <p className="mt-0.5 text-xs font-semibold text-[#e2e0f5] sm:text-sm">
              Permainan Memori Pengenalan Kampus Universitas Internasional Batam
            </p>
          </div>
          <span className="rounded-lg border border-[#5eead4]/45 bg-[#0a1045]/88 px-3 py-1.5 font-mono-num text-xs font-bold text-[#99f6e4]">
            {totalGamesPlayed} sesi dimainkan
          </span>
        </div>
      </div>

      {/* SISI KANAN: Command Rail Cosmic Mythical (Frame 7) */}
      <aside
        className="order-1 flex flex-col items-center justify-center border-b border-[#e8bcf5]/35 px-6 py-8 lg:order-2 lg:border-b-0 lg:border-l lg:px-10"
        style={{
          background:
            'radial-gradient(circle at 50% 22%, rgba(124, 92, 255, 0.25) 0%, transparent 52%), linear-gradient(175deg, rgba(12, 19, 92, 0.97) 0%, rgba(26, 20, 88, 0.96) 58%, rgba(16, 56, 78, 0.94) 100%)',
        }}
      >
        <motion.div
          initial={{ y: -14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <UIBrainLogo size="md" priority />
        </motion.div>

        <nav aria-label="Menu utama permainan" className="mt-6 flex w-full max-w-[272px] flex-col gap-3">
          {[
            { label: 'START', action: onStart },
            { label: 'OPTIONS', action: onOptions },
            { label: 'GALLERY', action: onGallery },
          ].map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{ x: 18, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.1 + idx * 0.07, duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            >
              <OrnateButton useIceFrame onClick={item.action}>
                {item.label}
              </OrnateButton>
            </motion.div>
          ))}
        </nav>

        {/* Aksi Sekunder Ringkas: Peringkat Top 5 & Identitas Pemain */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.32, duration: 0.35 }}
          className="mt-6 flex w-full max-w-[272px] flex-col gap-2.5"
        >
          <button
            type="button"
            onClick={() => {
              playClick();
              setShowLeaderboard(true);
            }}
            className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-[#f6d365]/55 bg-[#121652]/90 px-4 py-2 text-xs font-bold text-[#fde68a] transition-colors hover:border-[#f6d365] hover:bg-[#1b216b]"
          >
            <span>Peringkat Top 5 EXPO</span>
            <span className="font-mono-num text-[#99f6e4]">
              {topFive[0] ? `#1 ${topFive[0].scorePoints}` : 'Lihat'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOptions}
            className="min-h-[44px] w-full truncate rounded-xl border border-[#b5cff9]/40 bg-[#0b124a]/85 px-4 py-2 text-xs font-semibold text-[#f8f7fc] transition-colors hover:border-[#5eead4]"
          >
            {profile.nama ? (
              <span>
                Pemain: {profile.nama}
                {profile.npm ? ` (${profile.npm})` : ''}
              </span>
            ) : (
              <span>Atur Nama &amp; NPM Pemain</span>
            )}
          </button>
        </motion.div>
      </aside>

      {/* Modal Peringkat Top 5 (Closable via Escape) */}
      <AnimatePresence>
        {showLeaderboard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowLeaderboard(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="menu-lb-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#070826]/82 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.93, y: 14 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 8 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="cosmic-read-panel w-full max-w-md rounded-2xl p-5 sm:p-6"
            >
              <OrnateBanner variant="gold" size="sm" className="-mt-2 mb-3">
                <h2 id="menu-lb-title" className="font-display text-xs text-[#241304] sm:text-sm">
                  TOP 5 UIBRAIN
                </h2>
              </OrnateBanner>

              {topFive.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#c9c3e6]">
                  Belum ada skor tersimpan di SQLite. Tekan START untuk menjadi pemain pertama.
                </p>
              ) : (
                <div className="space-y-2">
                  {topFive.map((entry, idx) => {
                    const badgeClass =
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
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="flex items-center justify-between rounded-xl border border-[#b5cff9]/30 bg-[#0d1245]/90 px-3.5 py-2.5 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono-num text-xs font-extrabold ${badgeClass}`}
                          >
                            {entry.rank}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-bold text-[#f8f7fc]">
                              {entry.playerName}
                              {entry.npm ? ` (${entry.npm})` : ''}
                            </p>
                            <p className="truncate text-[11px] text-[#c9c3e6]">
                              {entry.theme}, {entry.difficulty}, {entry.formattedTime}
                            </p>
                          </div>
                        </div>
                        <span className="ml-2 shrink-0 font-mono-num text-sm font-extrabold text-[#5eead4]">
                          {entry.scorePoints}
                        </span>
                      </motion.div>
                    );
                  })}
                </div>
              )}

              <div className="mt-5 text-center">
                <OrnateButton
                  variant="cosmic"
                  size="sm"
                  onClick={() => setShowLeaderboard(false)}
                >
                  Tutup
                </OrnateButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
