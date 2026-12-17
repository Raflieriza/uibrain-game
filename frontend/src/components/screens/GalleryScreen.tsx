import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import type { CardItem, ThemeKey } from "../../types/game";
import { playClick } from "../../utils/sound";
import { GameButton } from "../game/GameButton";

interface GalleryScreenProps {
  cards: CardItem[];
  onBack: () => void;
}

type FilterKey = "ALL" | ThemeKey;

const FILTERS: Array<{ key: FilterKey; label: string }> = [
  { key: "ALL", label: "All" },
  { key: "LECTURER", label: "Lecturers" },
  { key: "LOCATION", label: "Locations" },
  { key: "CLUB", label: "UKM" },
];

export function GalleryScreen({ cards, onBack }: GalleryScreenProps) {
  const prefersReduced = useReducedMotion();
  const [filter, setFilter] = useState<FilterKey>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCard, setActiveCard] = useState<CardItem | null>(null);
  const [slideDir, setSlideDir] = useState<-1 | 1>(1);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleCards = useMemo(() => {
    const byTheme =
      filter === "ALL" ? cards : cards.filter((card) => card.theme === filter);
    if (!normalizedQuery) return byTheme;
    return byTheme.filter(
      (card) =>
        card.title.toLowerCase().includes(normalizedQuery) ||
        card.description.toLowerCase().includes(normalizedQuery),
    );
  }, [cards, filter, normalizedQuery]);

  const activeIndex = activeCard
    ? visibleCards.findIndex((card) => card.id === activeCard.id)
    : -1;

  const canStepCards = visibleCards.length > 1 && activeIndex !== -1;

  const handleStepCard = (delta: -1 | 1) => {
    if (!canStepCards) return;
    playClick();
    setSlideDir(delta);
    const nextIdx =
      (activeIndex + delta + visibleCards.length) % visibleCards.length;
    setActiveCard(visibleCards[nextIdx]);
  };

  useEffect(() => {
    if (!activeCard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveCard(null);
      } else if (
        e.key === "ArrowLeft" &&
        visibleCards.length > 1 &&
        activeIndex !== -1
      ) {
        e.preventDefault();
        setSlideDir(-1);
        const prevIdx =
          (activeIndex - 1 + visibleCards.length) % visibleCards.length;
        setActiveCard(visibleCards[prevIdx]);
      } else if (
        e.key === "ArrowRight" &&
        visibleCards.length > 1 &&
        activeIndex !== -1
      ) {
        e.preventDefault();
        setSlideDir(1);
        const nextIdx = (activeIndex + 1) % visibleCards.length;
        setActiveCard(visibleCards[nextIdx]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeCard, activeIndex, visibleCards]);

  const getTabCount = (tabKey: FilterKey) => {
    return tabKey === "ALL"
      ? cards.length
      : cards.filter((c) => c.theme === tabKey).length;
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="mx-auto flex min-h-[100dvh] w-full max-w-[1760px] flex-col overflow-x-clip px-4 py-5 sm:px-8 sm:py-6 lg:px-16 lg:py-8"
    >
      <header className="flex items-center justify-between gap-4">
        <GameButton variant="rose" size="sm" onClick={onBack}>
          Menu
        </GameButton>

        <div aria-hidden="true" className="hidden w-[128px] sm:block" />
      </header>

      <div className="mt-4 text-center sm:mt-3">
        <h1 className="font-display text-xl text-[#f8f7fc] drop-shadow-[3px_3px_0_#04031a] sm:text-2xl lg:text-3xl">
          Card Gallery
        </h1>
        <p className="mx-auto mt-3 inline-block rounded border-2 border-[#0a0c2e] bg-[#0e1042]/85 px-3.5 py-1.5 font-body text-xs font-bold text-[#f8f7fc] shadow-[3px_3px_0_#04031a] sm:px-4 sm:py-1 sm:text-sm">
          Browse UIB lecturers, campus locations, and student clubs in pixel art
          and real photos.
        </p>

        <div className="mt-4 flex flex-col items-center gap-3 sm:mt-5">
          <div
            role="tablist"
            aria-label="Filter card category"
            className="px-bevel px-bevel-indigo inline-flex max-w-full flex-wrap items-center justify-center gap-1 p-1 sm:gap-1.5 sm:p-1.5"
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
                  className={`relative z-10 min-h-[44px] px-2.5 py-2 font-body text-[11px] font-extrabold transition-colors sm:px-4 sm:text-xs ${
                    active
                      ? "text-[#1d4f4c]"
                      : "text-[#d8d4f2] hover:text-white"
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 border-2 border-[#b8f4eb] bg-[#7ee0d2] shadow-[inset_0_2px_0_rgba(255,255,255,0.45)]"
                    />
                  )}
                  <span className="relative z-10">
                    {item.label}{" "}
                    <span className="font-mono-num text-[11px] opacity-85">
                      ({getTabCount(item.key)})
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="w-full max-w-sm">
            <label htmlFor="gallery-search" className="sr-only">
              Search lecturer, location, or club name
            </label>
            <input
              id="gallery-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search lecturer, location, or club..."
              className="px-input text-sm"
            />
          </div>
        </div>
      </div>

      {visibleCards.length === 0 ? (
        <div className="px-panel mx-auto mt-8 max-w-md p-6 text-center">
          <p className="font-body text-sm font-bold text-[#f8f7fc]">
            {normalizedQuery
              ? `No cards match "${searchQuery.trim()}".`
              : "No cards available in this category."}
          </p>
          {normalizedQuery && (
            <div className="mt-4 flex justify-center">
              <GameButton
                variant="teal"
                size="sm"
                onClick={() => setSearchQuery("")}
              >
                Clear Search
              </GameButton>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 pb-10 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-5 xl:gap-5">
          {visibleCards.map((card, idx) => {
            const isClub = card.theme === "CLUB";

            return (
              <motion.button
                key={`${filter}-${card.id}`}
                type="button"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: Math.min(idx * 0.02, 0.24),
                  duration: 0.2,
                }}
                onClick={() => {
                  playClick();
                  setActiveCard(card);
                }}
                className="group flex flex-col overflow-hidden border-[3px] border-[#94a8f3] bg-[#100c36] text-left shadow-[3px_3px_0_#04031a] transition-transform hover:-translate-y-1 hover:border-[#7ee0d2] px-corners-sm"
              >
                <div
                  className={`aspect-square w-full overflow-hidden ${
                    isClub ? "bg-[#f1efff] p-3" : "bg-[#100c36]"
                  }`}
                >
                  <img
                    src={card.imagePixel}
                    alt={card.title}
                    width={264}
                    height={264}
                    className={`pixelated h-full w-full transition-transform duration-200 group-hover:scale-105 ${
                      isClub ? "object-contain" : "object-cover object-top"
                    }`}
                  />
                </div>

                <div className="w-full border-t-[3px] border-[#6f59c9]/50 bg-[#12103a] px-3 py-2.5">
                  <p className="truncate font-body text-xs font-extrabold text-[#f8f7fc]">
                    {card.title}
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
            className="px-overlay-scrim fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-3 sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="px-panel relative my-auto w-full max-w-xl overflow-x-hidden p-4 sm:p-6"
            >
              <button
                type="button"
                onClick={() => setActiveCard(null)}
                aria-label="Close card detail"
                className="px-bevel px-bevel-rose absolute right-2 top-2 z-20 inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center text-[#591a2b] sm:right-3 sm:top-3"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  width={18}
                  height={18}
                  fill="none"
                >
                  <path
                    d="M5 5 L15 15 M15 5 L5 15"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="square"
                  />
                </svg>
              </button>

              <AnimatePresence mode="popLayout" custom={slideDir}>
                <motion.div
                  key={activeCard.id}
                  custom={slideDir}
                  variants={{
                    enter: (dir: -1 | 1) =>
                      prefersReduced
                        ? { opacity: 0 }
                        : { x: dir > 0 ? 36 : -36, opacity: 0 },
                    center: { x: 0, opacity: 1 },
                    exit: (dir: -1 | 1) =>
                      prefersReduced
                        ? { opacity: 0 }
                        : { x: dir > 0 ? -36 : 36, opacity: 0 },
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.14, ease: "easeOut" }}
                >
                  <div className="mx-auto grid max-w-[440px] grid-cols-2 gap-3 pt-14 sm:gap-5 sm:pt-2">
                    <figure className="overflow-hidden border-[3px] border-[#94a8f3] bg-[#100c36] shadow-[3px_3px_0_#04031a]">
                      <div
                        className={`aspect-square w-full overflow-hidden ${
                          activeCard.theme === "CLUB" ? "bg-[#f1efff] p-2.5" : ""
                        }`}
                      >
                        <img
                          src={activeCard.imagePixel}
                          alt={`${activeCard.title} pixel art`}
                          width={264}
                          height={264}
                          className={`pixelated h-full w-full ${
                            activeCard.theme === "CLUB"
                              ? "object-contain"
                              : "object-cover object-top"
                          }`}
                        />
                      </div>
                      <figcaption className="py-1.5 text-center font-pixel-soft text-sm text-[#b8c6fa] uppercase">
                        Pixel Art
                      </figcaption>
                    </figure>

                    <figure className="overflow-hidden border-[3px] border-[#7ee0d2] bg-[#100c36] shadow-[3px_3px_0_#05352f]">
                      <img
                        src={activeCard.imageReal}
                        alt={`${activeCard.title} real image`}
                        width={400}
                        height={400}
                        className={`aspect-square w-full ${
                          activeCard.theme === "CLUB"
                            ? "bg-white object-contain p-2"
                            : "object-cover object-top"
                        }`}
                      />
                      <figcaption className="py-1.5 text-center font-pixel-soft text-sm text-[#c8fbf3] uppercase">
                        Real Image!
                      </figcaption>
                    </figure>
                  </div>

                  <div className="mt-4 space-y-2 text-center">
                    <h2
                      id="gallery-detail-title"
                      className="font-display text-base text-[#f8f7fc]"
                    >
                      {activeCard.title}
                    </h2>
                    {activeCard.description && (
                      <p className="font-body text-sm leading-relaxed text-[#e8e6fa]">
                        {activeCard.description}
                      </p>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>

              {canStepCards && (
                <div className="mt-5 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleStepCard(-1)}
                    className="px-bevel px-bevel-teal font-arcade min-h-[44px] px-3 py-1.5 text-[18px] uppercase tracking-[0.08em] text-[#1d4f4c] [text-shadow:0_2px_0_rgba(232,255,250,0.62)] sm:px-4 sm:text-[22px]"
                  >
                    Previous
                  </button>
                  <span className="font-mono-num text-xs text-[#d8d4f2]">
                    {activeIndex + 1}/{visibleCards.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleStepCard(1)}
                    className="px-bevel px-bevel-teal font-arcade min-h-[44px] px-3 py-1.5 text-[18px] uppercase tracking-[0.08em] text-[#1d4f4c] [text-shadow:0_2px_0_rgba(232,255,250,0.62)] sm:px-4 sm:text-[22px]"
                  >
                    Next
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
