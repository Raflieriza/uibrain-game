/**
 * Screen 7A - Gallery pixel mythic.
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
      initial={{ opacity: 0, y: 8 }}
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
          <span className="px-badge px-badge-cyan font-mono-num">
            Terbuka: {totalUnlocked}/{cards.length}
          </span>

          <button
            type="button"
            onClick={() => {
              playClick();
              setPreviewAll((prev) => !prev);
            }}
            aria-pressed={previewAll}
            className={`min-h-[44px] border-[3px] px-4 py-2 font-body text-xs font-extrabold shadow-[3px_3px_0_#04031a] transition-colors px-corners-sm ${
              previewAll
                ? 'border-[#f6d365] bg-[#f6d365] text-[#1a1103]'
                : 'border-[#c4b5fd] bg-[#100c36] text-[#f8f7fc] hover:border-[#f6d365]'
            }`}
          >
            {previewAll ? 'Mode Preview EXPO: Aktif' : 'Preview Semua Kartu'}
          </button>
        </div>
      </header>

      <div className="mt-5 text-center">
        <h1 className="font-display text-base text-[#f8f7fc] drop-shadow-[3px_3px_0_#04031a] sm:text-2xl">
          GALLERY UIB
        </h1>
        <p className="mt-3 font-body text-xs font-semibold text-[#eef2ff] sm:text-sm">
          Cocokkan kartu di arena untuk membuka koleksi pixel art dan foto asli kampus UIB.
        </p>

        <div
          role="tablist"
          aria-label="Filter kategori kartu"
          className="mt-5 inline-flex flex-wrap items-center justify-center gap-1.5 border-[3px] border-[#7c5cff]/70 bg-[#100c36] p-1.5 shadow-[3px_3px_0_#04031a]"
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
                className={`px-tab ${active ? 'is-active' : ''}`}
              >
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {visibleCards.length === 0 ? (
        <div className="cosmic-read-panel mx-auto mt-8 max-w-md p-6 text-center">
          <p className="font-body text-sm font-bold text-[#f8f7fc]">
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
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.02, 0.24), duration: 0.2 }}
                disabled={!isUnlocked}
                onClick={() => {
                  if (isUnlocked) {
                    playClick();
                    setActiveCard(card);
                  }
                }}
                className={`group flex flex-col overflow-hidden border-[3px] text-left shadow-[3px_3px_0_#04031a] transition-transform px-corners-sm ${
                  isUnlocked
                    ? 'border-[#c4b5fd] bg-[#100c36] hover:-translate-y-1 hover:border-[#2dd4bf]'
                    : 'border-[#6f59c9]/50 bg-[#100c36]/80 opacity-85'
                }`}
              >
                <div className="aspect-square w-full overflow-hidden bg-[#100c36]">
                  {isUnlocked ? (
                    <img
                      src={card.imagePixel}
                      alt={card.title}
                      width={264}
                      height={264}
                      className="pixelated h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#c9c3e6]">
                      <span className="px-badge px-badge-locked">Terkunci</span>
                    </div>
                  )}
                </div>

                <div className="w-full border-t-[3px] border-[#6f59c9]/50 bg-[#12103a] p-2.5">
                  <p className="truncate font-body text-xs font-extrabold text-[#f8f7fc]">
                    {isUnlocked ? card.title : 'Kartu Belum Terbuka'}
                  </p>
                  <p className="truncate font-pixel-soft text-sm text-[#99f6e4]">
                    {card.category}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      )}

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
            className="px-overlay-scrim fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="cosmic-read-panel relative w-full max-w-2xl p-5 sm:p-6"
            >
              <button
                type="button"
                onClick={() => setActiveCard(null)}
                aria-label="Tutup detail kartu"
                className="px-icon-btn absolute right-3 top-3"
              >
                <svg aria-hidden="true" viewBox="0 0 20 20" width={18} height={18} fill="none">
                  <path d="M5 5 L15 15 M15 5 L5 15" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" />
                </svg>
              </button>

              <div className="grid grid-cols-2 gap-3 pt-2 sm:gap-5">
                <figure className="overflow-hidden border-[3px] border-[#c4b5fd] bg-[#100c36] shadow-[3px_3px_0_#04031a]">
                  <img
                    src={activeCard.imagePixel}
                    alt={`${activeCard.title} pixel art`}
                    width={264}
                    height={264}
                    className="pixelated aspect-square w-full object-cover"
                  />
                  <figcaption className="py-1.5 text-center font-pixel-soft text-sm text-[#e8bcf5] uppercase">
                    Pixel Art
                  </figcaption>
                </figure>

                <figure className="overflow-hidden border-[3px] border-[#2dd4bf] bg-[#100c36] shadow-[3px_3px_0_#05352f]">
                  <img
                    src={activeCard.imageReal}
                    alt={`${activeCard.title} foto asli`}
                    width={400}
                    height={400}
                    className="aspect-square w-full object-cover"
                  />
                  <figcaption className="py-1.5 text-center font-pixel-soft text-sm text-[#99f6e4] uppercase">
                    Foto Asli UIB
                  </figcaption>
                </figure>
              </div>

              <div className="mt-4 space-y-1.5 text-center">
                <p className="px-badge px-badge-cyan uppercase">{activeCard.category}</p>
                <h2 id="gallery-detail-title" className="font-display text-sm text-[#f8f7fc] sm:text-base">
                  {activeCard.title}
                </h2>
                <p className="font-pixel-soft text-base text-[#fde68a]">{activeCard.subtitle}</p>
                <p className="font-body text-sm leading-relaxed text-[#e8e6fa]">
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
