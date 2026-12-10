import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { CardItem, ThemeKey } from '../../types/game';
import { playClick } from '../../utils/sound';
import { MythicBadge } from '../cosmic/MythicBadge';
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
  const [searchQuery, setSearchQuery] = useState('');
  const [previewAll, setPreviewAll] = useState(false);
  const [activeCard, setActiveCard] = useState<CardItem | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleCards = useMemo(() => {
    const byTheme = filter === 'ALL' ? cards : cards.filter((card) => card.theme === filter);
    if (!normalizedQuery) return byTheme;
    return byTheme.filter(
      (card) =>
        card.title.toLowerCase().includes(normalizedQuery) ||
        card.category.toLowerCase().includes(normalizedQuery) ||
        card.subtitle.toLowerCase().includes(normalizedQuery)
    );
  }, [cards, filter, normalizedQuery]);

  const browsableCards = useMemo(
    () => visibleCards.filter((card) => previewAll || unlockedIds.includes(card.id)),
    [visibleCards, previewAll, unlockedIds]
  );

  const activeIndex = activeCard
    ? browsableCards.findIndex((card) => card.id === activeCard.id)
    : -1;

  const canStepCards = browsableCards.length > 1 && activeIndex !== -1;

  const handleStepCard = (delta: -1 | 1) => {
    if (!canStepCards) return;
    playClick();
    const nextIdx = (activeIndex + delta + browsableCards.length) % browsableCards.length;
    setActiveCard(browsableCards[nextIdx]);
  };

  useEffect(() => {
    if (!activeCard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveCard(null);
      } else if (e.key === 'ArrowLeft' && browsableCards.length > 1 && activeIndex !== -1) {
        e.preventDefault();
        const prevIdx = (activeIndex - 1 + browsableCards.length) % browsableCards.length;
        setActiveCard(browsableCards[prevIdx]);
      } else if (e.key === 'ArrowRight' && browsableCards.length > 1 && activeIndex !== -1) {
        e.preventDefault();
        const nextIdx = (activeIndex + 1) % browsableCards.length;
        setActiveCard(browsableCards[nextIdx]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCard, activeIndex, browsableCards]);

  const totalUnlocked = cards.filter((c) => unlockedIds.includes(c.id)).length;

  const getTabCounts = (tabKey: FilterKey) => {
    const subset = tabKey === 'ALL' ? cards : cards.filter((c) => c.theme === tabKey);
    const unlocked = subset.filter((c) => unlockedIds.includes(c.id)).length;
    return `${unlocked}/${subset.length}`;
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="mx-auto flex min-h-[100dvh] w-full max-w-[1440px] flex-col px-14 py-8"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <OrnateButton variant="gold" size="sm" onClick={onBack}>
          Menu
        </OrnateButton>

        <div className="flex flex-wrap items-center gap-3">
          <MythicBadge tone="cyan">
            <span className="font-mono-num">
              Terbuka: {totalUnlocked}/{cards.length}
            </span>
          </MythicBadge>

          <button
            type="button"
            onClick={() => {
              playClick();
              setPreviewAll((prev) => !prev);
            }}
            aria-pressed={previewAll}
            className={`px-9slice font-arcade inline-flex min-h-[44px] items-center justify-center px-4 py-1.5 text-[22px] uppercase tracking-[0.08em] [text-shadow:0_2px_0_rgba(255,255,255,0.42)] ${
              previewAll ? 'px-9slice-gold text-[#5e2500]' : 'px-9slice-ice text-[#04446b]'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0"
                style={{ backgroundColor: previewAll ? '#7c2d12' : '#5eead4' }}
              />
              <span>{previewAll ? 'Mode Preview EXPO: Aktif' : 'Preview Semua Kartu'}</span>
            </span>
          </button>
        </div>
      </header>

      <div className="mt-5 text-center">
        <h1 className="font-display text-2xl text-[#f8f7fc] drop-shadow-[3px_3px_0_#04031a]">
          GALLERY UIB
        </h1>
        <p className="mt-3 font-body text-sm font-semibold text-[#eef2ff]">
          Cocokkan kartu di arena untuk membuka koleksi pixel art dan foto asli kampus UIB.
        </p>

        <div className="mt-5 flex flex-col items-center gap-3">
          <div
            role="tablist"
            aria-label="Filter kategori kartu"
            className="px-9slice px-9slice-cosmic inline-flex flex-wrap items-center justify-center gap-1.5 p-1.5"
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
                  className={`relative z-10 min-h-[44px] px-4 py-2 font-body text-xs font-extrabold transition-colors ${
                    active ? 'text-[#091240]' : 'text-[#d8d4f2] hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="gallery-active-tab"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 border-2 border-[#a5f3fc] bg-[#3ecce4] shadow-[inset_0_2px_0_#ecfeff]"
                    />
                  )}
                  <span className="relative z-10">
                    {item.label}{' '}
                    <span className="font-mono-num text-[11px] opacity-85">
                      ({getTabCounts(item.key)})
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="w-full max-w-sm">
            <label htmlFor="gallery-search" className="sr-only">
              Cari nama kartu atau kategori UIB
            </label>
            <input
              id="gallery-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama dosen, fasilitas, atau UKM..."
              className="px-input text-sm"
            />
          </div>
        </div>
      </div>

      {visibleCards.length === 0 ? (
        <div className="cosmic-read-panel mx-auto mt-8 max-w-md p-6 text-center">
          <p className="font-body text-sm font-bold text-[#f8f7fc]">
            {normalizedQuery
              ? `Tidak ada kartu yang cocok dengan "${searchQuery.trim()}".`
              : 'Belum ada kartu pada kategori ini.'}
          </p>
          {normalizedQuery && (
            <div className="mt-4 flex justify-center">
              <OrnateButton variant="cosmic" size="sm" onClick={() => setSearchQuery('')}>
                Bersihkan Pencarian
              </OrnateButton>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-5 gap-4 pb-8">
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
                      <svg aria-hidden="true" viewBox="0 0 24 24" width={26} height={26} fill="none">
                        <rect x="5" y="11" width="14" height="10" stroke="currentColor" strokeWidth="2" />
                        <path d="M8 11 V7 H16 V11" stroke="currentColor" strokeWidth="2" />
                      </svg>
                      <MythicBadge tone="locked">Terkunci</MythicBadge>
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
            className="px-overlay-scrim fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-6"
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="cosmic-read-panel relative my-auto w-full max-w-xl p-6"
            >
              <button
                type="button"
                onClick={() => setActiveCard(null)}
                aria-label="Tutup detail kartu"
                className="px-icon-btn !bg-[#ff5b6a] !text-[#2e0409] absolute right-3 top-3"
              >
                <svg aria-hidden="true" viewBox="0 0 20 20" width={18} height={18} fill="none">
                  <path d="M5 5 L15 15 M15 5 L5 15" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" />
                </svg>
              </button>

              <div className="mx-auto grid max-w-[440px] grid-cols-2 gap-5 pt-2">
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
                <MythicBadge tone="cyan">
                  <span className="uppercase">{activeCard.category}</span>
                </MythicBadge>
                <h2 id="gallery-detail-title" className="font-display text-base text-[#f8f7fc]">
                  {activeCard.title}
                </h2>
                <p className="font-pixel-soft text-base text-[#fde68a]">{activeCard.subtitle}</p>
                <p className="font-body text-sm leading-relaxed text-[#e8e6fa]">
                  {activeCard.description}
                </p>
              </div>

              {canStepCards && (
                <div className="mt-5 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleStepCard(-1)}
                    className="px-9slice px-9slice-ice font-arcade min-h-[44px] px-4 py-1.5 text-[22px] uppercase tracking-[0.08em] text-[#04446b] [text-shadow:0_2px_0_rgba(255,255,255,0.42)]"
                  >
                    Sebelumnya
                  </button>
                  <span className="font-mono-num text-xs text-[#d8d4f2]">
                    {activeIndex + 1}/{browsableCards.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleStepCard(1)}
                    className="px-9slice px-9slice-ice font-arcade min-h-[44px] px-4 py-1.5 text-[22px] uppercase tracking-[0.08em] text-[#04446b] [text-shadow:0_2px_0_rgba(255,255,255,0.42)]"
                  >
                    Berikutnya
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
