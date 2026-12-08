/**
 * Homescreen UIBrain — scene kuil 1024×576 + portal kiri + menu kanan.
 * Aset dekoratif diposisikan relatif terhadap wrapper scene (bukan cover terpisah).
 */
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type {
  AudioSettings,
  CardItem,
  LeaderboardEntry,
  PlayerProfile,
} from '../../types/game';
import { playClick } from '../../utils/sound';
import { HomeMenuButton } from '../cosmic/HomeMenuButton';
import { OrnateBanner } from '../cosmic/OrnateBanner';
import { OrnateButton } from '../cosmic/OrnateButton';

interface MainMenuScreenProps {
  cards: CardItem[];
  topFive: LeaderboardEntry[];
  profile: PlayerProfile;
  totalGamesPlayed: number;
  audio: AudioSettings;
  onToggleMute: () => void;
  onStart: () => void;
  onOptions: () => void;
  onGallery: () => void;
}

function PixelAvatar() {
  return (
    <svg
      className="home-screen__avatar"
      viewBox="0 0 40 40"
      width={40}
      height={40}
      aria-hidden="true"
    >
      <rect width="40" height="40" fill="#101029" />
      <rect x="12" y="8" width="16" height="14" fill="#F9A8D4" />
      <rect x="10" y="6" width="20" height="6" fill="#28134D" />
      <rect x="14" y="14" width="3" height="3" fill="#101029" />
      <rect x="23" y="14" width="3" height="3" fill="#101029" />
      <rect x="8" y="22" width="24" height="14" fill="#78E8F5" />
      <rect x="16" y="24" width="8" height="6" fill="#C5AAFF" />
    </svg>
  );
}

export function MainMenuScreen({
  topFive,
  profile,
  totalGamesPlayed,
  audio,
  onToggleMute,
  onStart,
  onOptions,
  onGallery,
}: MainMenuScreenProps) {
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!showLeaderboard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowLeaderboard(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showLeaderboard]);

  const displayName = profile.nama.trim() || 'Pemain UIB';
  const displayNpm = profile.npm.trim() || 'Atur NPM';

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28 }}
      className="home-screen"
      aria-label="Menu utama UIBrain"
    >
      <div className="home-screen__stage">
        <div className="home-screen__scene">
          {/* Latar kuil kosong — acuan koordinat seluruh konten desktop */}
          <img
            className="home-screen__scene-bg"
            src="/images/ui/home-temple-scene.jpg"
            alt=""
            aria-hidden="true"
            width={1024}
            height={576}
            draggable={false}
          />

          {/* Kolom kiri: portal + plakat + badge dalam satu aliran (tidak saling timpa) */}
          <div className="home-screen__left">
            <div className="home-screen__portal">
              <img
                className="home-screen__portal-img"
                src="/images/ui/home-characters.png"
                alt="Karakter UIBrain berkumpul di meja dengan deretan kartu memori"
                width={1024}
                height={768}
                fetchPriority="high"
                draggable={false}
              />
            </div>

            <div className="home-screen__left-copy">
              <div className="home-screen__plaque">
                <img
                  className="home-screen__plaque-frame"
                  src="/images/ui/home-plaque-trim.png"
                  alt=""
                  aria-hidden="true"
                  width={1008}
                  height={190}
                  draggable={false}
                />
                <div className="home-screen__plaque-text">
                  <p className="home-screen__desc-title">KENALI KAMPUSMU</p>
                  <p className="home-screen__desc-body">
                    Cocokkan kartu, temukan cerita, dan jelajahi dunia UIB.
                  </p>
                </div>
              </div>

              <div
                className="home-screen__session"
                aria-label={`${totalGamesPlayed} sesi dimainkan`}
              >
                <img
                  className="home-screen__session-frame"
                  src="/images/ui/home-session-badge-trim.png"
                  alt=""
                  aria-hidden="true"
                  width={974}
                  height={229}
                  draggable={false}
                />
                <span className="home-screen__session-text">
                  <svg aria-hidden="true" viewBox="0 0 14 14" width={12} height={12}>
                    <rect x="1" y="2" width="12" height="11" fill="none" stroke="currentColor" strokeWidth="1.5" />
                    <rect x="3" y="0" width="2" height="4" fill="currentColor" />
                    <rect x="9" y="0" width="2" height="4" fill="currentColor" />
                    <rect x="1" y="5" width="12" height="2" fill="currentColor" />
                  </svg>
                  {totalGamesPlayed} sesi dimainkan
                </span>
              </div>
            </div>
          </div>

          {/* Menu kanan di bukaan panel */}
          <aside className="home-screen__menu">
            <div className="home-screen__menu-stack">
              <motion.div
                initial={{ y: -6, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="home-screen__brand"
              >
                <h1 className="home-screen__wordmark">UIBrain</h1>
                <div className="home-screen__wordmark-line" aria-hidden="true" />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.06, duration: 0.3 }}
                className={`home-screen__mascot ${prefersReduced ? '' : 'is-animated'}`}
              >
                <img
                  src="/images/ui/mascot-loop-test.png"
                  alt="Maskot otak pink UIBrain"
                  width={148}
                  height={148}
                  fetchPriority="high"
                  draggable={false}
                />
              </motion.div>

              <p className="home-screen__tagline">
                Temukan Pasangannya,
                <br />
                Kenali Kampusmu.
              </p>

              <nav aria-label="Menu utama permainan" className="home-screen__nav">
                <HomeMenuButton variant="start" icon="play" onClick={onStart}>
                  START
                </HomeMenuButton>
                <HomeMenuButton variant="secondary" icon="gear" onClick={onOptions}>
                  OPTIONS
                </HomeMenuButton>
                <HomeMenuButton variant="secondary" icon="cards" onClick={onGallery}>
                  GALLERY
                </HomeMenuButton>
              </nav>

              <button
                type="button"
                onClick={() => {
                  playClick();
                  setShowLeaderboard(true);
                }}
                className="home-screen__rank"
              >
                <span className="inline-flex items-center gap-2">
                  <svg aria-hidden="true" viewBox="0 0 16 16" width={13} height={13}>
                    <path
                      d="M3 2 H13 V4 H14 V6 H12 V8 H11 V14 H5 V8 H4 V6 H2 V4 H3 Z M6 4 H10 V6 H6 Z"
                      fill="#F6D365"
                    />
                  </svg>
                  PERINGKAT TOP 5
                </span>
                <span aria-hidden="true">›</span>
              </button>

              <button type="button" onClick={onOptions} className="home-screen__profile">
                <PixelAvatar />
                <span className="min-w-0">
                  <span className="home-screen__profile-name block truncate">{displayName}</span>
                  <span className="home-screen__profile-npm block truncate">{displayNpm}</span>
                </span>
              </button>
            </div>
          </aside>

          <button
            type="button"
            onClick={() => {
              playClick();
              onToggleMute();
            }}
            aria-label={audio.muted ? 'Aktifkan suara' : 'Matikan suara'}
            aria-pressed={audio.muted}
            className="home-screen__mute"
          >
            {audio.muted ? (
              <svg aria-hidden="true" viewBox="0 0 24 24" width={16} height={16} fill="none">
                <path
                  d="M11 5 L6 9 H2 V15 H6 L11 19 Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="miter"
                />
                <path d="M16 9 L22 15 M22 9 L16 15" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
              </svg>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 24 24" width={16} height={16} fill="none">
                <path
                  d="M11 5 L6 9 H2 V15 H6 L11 19 Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="miter"
                />
                <path d="M15 9 H17 V15 H15 M19 7 H21 V17 H19" stroke="currentColor" strokeWidth="2" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {createPortal(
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
              className="px-overlay-scrim fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto p-4"
            >
              <motion.div
                initial={{ scale: 0.95, y: 10 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.96, y: 8 }}
                transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                onClick={(e) => e.stopPropagation()}
                className="cosmic-read-panel w-full max-w-md p-5 sm:p-6"
              >
                <OrnateBanner variant="gold" size="sm" className="-mt-2 mb-3">
                  <h2 id="menu-lb-title" className="text-[10px] text-[#241304] sm:text-xs">
                    TOP 5 UIBRAIN
                  </h2>
                </OrnateBanner>

                {topFive.length === 0 ? (
                  <p className="py-6 text-center font-body text-xs text-[#c9c3e6]">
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
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.04 }}
                          className="flex items-center justify-between border-[2px] border-[#b5cff9]/50 bg-[#0d1245] px-3.5 py-2.5 text-xs shadow-[2px_2px_0_#04031a]"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center font-mono-num text-sm font-extrabold ${badgeClass}`}
                            >
                              {entry.rank}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-body font-bold text-[#f8f7fc]">
                                {entry.playerName}
                                {entry.npm ? ` (${entry.npm})` : ''}
                              </p>
                              <p className="truncate font-body text-[11px] text-[#c9c3e6]">
                                {entry.theme}, {entry.difficulty}, {entry.formattedTime}
                              </p>
                            </div>
                          </div>
                          <span className="ml-2 shrink-0 font-mono-num text-base font-extrabold text-[#5eead4]">
                            {entry.scorePoints}
                          </span>
                        </motion.div>
                      );
                    })}
                  </div>
                )}

                <div className="mt-5 flex justify-center">
                  <OrnateButton variant="cosmic" size="sm" onClick={() => setShowLeaderboard(false)}>
                    Tutup
                  </OrnateButton>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </motion.section>
  );
}
