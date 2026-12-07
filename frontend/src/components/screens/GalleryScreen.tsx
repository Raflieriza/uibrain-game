/**
 * Screen 7A - Gallery Koleksi Kartu UIB.
 * Menampilkan kartu Dosen, Fasilitas, dan UKM/HMPS dengan tab filter geser mulus (`layoutId`).
 * Saat diklik, menampilkan perbandingan Pixel Art vs Foto Asli UIB bersampingan
 * lengkap dengan deskripsi edukasi kampus.
 */
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { CardItem, ThemeKey } from '../../types/game';
import { playClick } from '../../utils/sound';
import { OrnateButton } from '../cosmic/OrnateButton';

interface GalleryScreenProps {
  cards: CardItem[];
  unlockedIds: number[];
  onBack: () => void;
}

type FilterKey = 'ALL' | ThemeKey;

const FILTERS: Array<{ key: FilterKey; label: string }> = [
  { key: 'ALL', label: 'Semua' },
  { key: 'DOSEN', label: 'Dosen UIB' },
  { key: 'FASILITAS', label: 'Fasilitas' },
  { key: 'ORGANISASI', label: 'UKM & HMPS' },
];

export function GalleryScreen({ cards, unlockedIds, onBack }: GalleryScreenProps) {
  const [filter, setFilter] = useState<FilterKey>('ALL');
  const [previewAll, setPreviewAll] = useState(false);
  const [activeCard, setActiveCard] = useState<CardItem | null>(null);

  useEffect(() => {
    if (!activeCard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveCard(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCard]);

  const visibleCards =
    filter === 'ALL' ? cards : cards.filter((card) => card.theme === filter);

  const totalUnlocked = cards.filter((c) => unlockedIds.includes(c.id)).length;

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-5 py-6 sm:px-8 sm:py-8"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <OrnateButton variant="cosmic" size="sm" onClick={onBack}>
          Menu
        </OrnateButton>

        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-xl border border-[#7c5cff]/40 bg-[#100c36]/88 px-3.5 py-2 font-mono-num text-xs font-bold text-[#99f6e4]">
            Terbuka: {totalUnlocked}/{cards.length}
          </span>

          <button
            type="button"
            onClick={() => {
              playClick();
              setPreviewAll((prev) => !prev);
            }}
            aria-pressed={previewAll}
            className={`min-h-[44px] rounded-xl border-2 px-4 py-2 text-xs font-extrabold transition-colors ${
              previewAll
                ? 'border-[#f6d365] bg-[#f6d365] text-[#1a1103]'
                : 'border-[#c4b5fd]/60 bg-[#100c36]/90 text-[#f8f7fc] hover:border-[#f6d365]'
            }`}
          >
            {previewAll ? 'Mode Preview EXPO: Aktif' : 'Preview Semua Kartu'}
          </button>
        </div>
      </header>

      <div className="mt-5 text-center">
        <h1 className="font-display text-xl text-[#f8f7fc] drop-shadow-[0_3px_12px_rgba(8,10,48,0.88)] sm:text-3xl">
          GALLERY UIB
        </h1>
        <p className="mt-2 text-xs font-semibold text-[#eef2ff] drop-shadow-[0_2px_8px_rgba(8,10,48,0.92)] sm:text-sm">
          Cocokkan kartu di arena untuk membuka koleksi pixel art dan foto asli kampus UIB.
        </p>

        <div
          role="tablist"
          aria-label="Filter kategori kartu"
          className="mt-5 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-[#7c5cff]/45 bg-[#100c36]/85 p-1.5"
        >
          {FILTERS.map((item) => {
            const active = filter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  playClick();
                  setFilter(item.key);
                }}
                className={`relative min-h-[44px] rounded-xl px-4 py-2 text-xs font-extrabold transition-colors ${
                  active ? 'text-[#0e0b30]' : 'text-[#e8e6fa] hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="gallery-active-tab"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-xl border border-white/70 bg-[#2dd4bf] shadow-sm"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {visibleCards.length === 0 ? (
        <div className="cosmic-read-panel mx-auto mt-8 max-w-md rounded-2xl p-6 text-center">
          <p className="text-sm font-bold text-[#f8f7fc]">
            Belum ada kartu pada kategori ini.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 pb-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-4">
          {visibleCards.map((card, idx) => {
            const isUnlocked = previewAll || unlockedIds.includes(card.id);

            return (
              <motion.button
                key={`${filter}-${card.id}`}
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.02, 0.24), duration: 0.22 }}
                disabled={!isUnlocked}
                onClick={() => {
                  if (isUnlocked) {
                    playClick();
                    setActiveCard(card);
                  }
                }}
                className={`group flex flex-col overflow-hidden rounded-xl border-2 text-left transition-all duration-200 ${
                  isUnlocked
                    ? 'border-[#c4b5fd]/75 bg-[#100c36] hover:-translate-y-1 hover:border-[#2dd4bf] hover:shadow-[0_10px_22px_rgba(8,10,48,0.55)]'
                    : 'border-[#6f59c9]/40 bg-[#100c36]/75 opacity-80'
                }`}
              >
                <div className="aspect-square w-full overflow-hidden bg-[#100c36]">
                  {isUnlocked ? (
                    <img
                      src={card.imagePixel}
                      alt={card.title}
                      width={264}
                      height={264}
                      className="pixelated h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#c9c3e6]">
                      <svg aria-hidden="true" viewBox="0 0 24 24" width={28} height={28} fill="none">
                        <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="2" />
                        <path d="M8 11 V7 C8 4.8 9.8 3 12 3 C14.2 3 16 4.8 16 7 V11" stroke="currentColor" strokeWidth="2" />
                      </svg>
                      <span className="text-[11px] font-bold uppercase">Terkunci</span>
                    </div>
                  )}
                </div>

                <div className="w-full border-t border-[#6f59c9]/35 bg-[#100c36] p-2.5">
                  <p className="truncate text-xs font-extrabold text-[#f8f7fc]">
                    {isUnlocked ? card.title : 'Kartu Belum Terbuka'}
                  </p>
                  <p className="truncate text-[11px] font-semibold text-[#99f6e4]">
                    {card.category}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Modal Detail Kartu: Pixel Art vs Foto Asli UIB Bersampingan */}
      <AnimatePresence>
        {activeCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveCard(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-detail-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#090624]/82 p-4 backdrop-blur-sm sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.93, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.93, y: 12 }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="cosmic-read-panel relative w-full max-w-2xl rounded-2xl p-5 sm:p-6"
            >
              <button
                type="button"
                onClick={() => setActiveCard(null)}
                aria-label="Tutup detail kartu"
                className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#f6d365] bg-[#100c36] text-[#f8f7fc] transition-colors hover:bg-[#241954]"
              >
                <svg aria-hidden="true" viewBox="0 0 20 20" width={18} height={18} fill="none">
                  <path d="M5 5 L15 15 M15 5 L5 15" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              </button>

              <div className="grid grid-cols-2 gap-3 pt-2 sm:gap-5">
                <figure className="overflow-hidden rounded-xl border-2 border-[#c4b5fd] bg-[#100c36]">
                  <img
                    src={activeCard.imagePixel}
                    alt={`${activeCard.title} pixel art`}
                    width={264}
                    height={264}
                    className="pixelated aspect-square w-full object-cover"
                  />
                  <figcaption className="py-1.5 text-center text-[11px] font-bold text-[#e8bcf5] uppercase">
                    Pixel Art
                  </figcaption>
                </figure>

                <figure className="overflow-hidden rounded-xl border-2 border-[#2dd4bf] bg-[#100c36]">
                  <img
                    src={activeCard.imageReal}
                    alt={`${activeCard.title} foto asli`}
                    width={400}
                    height={400}
                    className="aspect-square w-full object-cover"
                  />
                  <figcaption className="py-1.5 text-center text-[11px] font-bold text-[#99f6e4] uppercase">
                    Foto Asli UIB
                  </figcaption>
                </figure>
              </div>

              <div className="mt-4 space-y-1.5 text-center">
                <p className="text-xs font-bold text-[#99f6e4] uppercase">{activeCard.category}</p>
                <h2 id="gallery-detail-title" className="text-lg font-extrabold text-[#f8f7fc]">
                  {activeCard.title}
                </h2>
                <p className="text-xs font-bold text-[#fde68a]">{activeCard.subtitle}</p>
                <p className="text-sm leading-relaxed text-[#e8e6fa]">
                  {activeCard.description}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
