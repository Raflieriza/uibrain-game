import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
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
  const [filter, setFilter] = useState<FilterKey>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCard, setActiveCard] = useState<CardItem | null>(null);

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
    const nextIdx =
      (activeIndex + delta + visibleCards.length) % visibleCards.length;
    setActiveCard(visibleCards[nextIdx]);
  };

  useEffect(() => {
    if (!activeCard) return;
    document.body.classList.add("px-modal-open");
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveCard(null);
      } else if (
        e.key === "ArrowLeft" &&
        visibleCards.length > 1 &&
        activeIndex !== -1
      ) {
        e.preventDefault();
        const prevIdx =
          (activeIndex - 1 + visibleCards.length) % visibleCards.length;
        setActiveCard(visibleCards[prevIdx]);
      } else if (
        e.key === "ArrowRight" &&
        visibleCards.length > 1 &&
        activeIndex !== -1
      ) {
        e.preventDefault();
        const nextIdx = (activeIndex + 1) % visibleCards.length;
        setActiveCard(visibleCards[nextIdx]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.classList.remove("px-modal-open");
      window.removeEventListener("keydown", onKeyDown);
    };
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
      aria-label="Card Gallery"
      className="px-gallery mx-auto flex min-h-[100svh] w-full max-w-[1760px] flex-col overflow-x-clip px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-5 lg:px-16 lg:pb-8 lg:pt-8"
    >
      <header className="relative z-10 grid shrink-0 grid-cols-[auto_1fr_auto] items-center gap-2">
        <GameButton
          variant="rose"
          size="sm"
          onClick={onBack}
          className="min-h-[44px]"
        >
          MENU
        </GameButton>

        <h1 className="text-center font-display text-[clamp(1.25rem,5vw,1.875rem)] leading-none tracking-wide text-[#f8f7fc] drop-shadow-[3px_3px_0_#04031a] lg:text-3xl">
          Card Gallery
        </h1>

        <div aria-hidden="true" className="w-[min(7.5rem,22vw)]" />
      </header>

      <div className="relative z-10 mx-auto mt-4 w-full max-w-3xl text-center lg:mt-5 lg:max-w-4xl">
        <p className="rounded-md border-2 border-[#0a0c2e] bg-[#0e1042]/90 px-3.5 py-2.5 font-body text-[13px] font-bold leading-snug text-[#f8f7fc] shadow-[3px_3px_0_#04031a] sm:px-4 sm:text-sm">
          Explore UIB lecturers, locations, and student clubs.
        </p>

        <div
          role="tablist"
          aria-label="Filter card category"
          className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3 lg:mx-auto lg:inline-grid lg:max-w-xl"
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
                className={`flex min-h-[44px] items-center justify-center rounded-md border-2 px-2.5 py-2 font-body text-[13px] font-extrabold transition-colors sm:text-sm ${
                  active
                    ? "border-[#b8f4eb] bg-[#7ee0d2] text-[#1d4f4c] shadow-[3px_3px_0_#04031a]"
                    : "border-[#6f59c9]/70 bg-[#16124a]/90 text-[#f0eefc] shadow-[3px_3px_0_#04031a] hover:border-[#94a8f3]"
                }`}
              >
                <span className="text-center leading-tight">
                  {item.label}{" "}
                  <span className="font-mono-num text-[12px] opacity-90">
                    ({getTabCount(item.key)})
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative mt-3.5 w-full">
          <label htmlFor="gallery-search" className="sr-only">
            Search lecturer, location, or club name
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#c4b5fd]"
          />
          <input
            id="gallery-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search cards..."
            enterKeyHint="search"
            className="px-gallery-search w-full rounded-md border-2 border-[#6f59c9] bg-[#0e1042]/95 py-3 pl-10 pr-3 font-body text-base font-semibold text-[#f8f7fc] shadow-[3px_3px_0_#04031a] outline-none placeholder:text-[#9b93c9] focus:border-[#7ee0d2]"
          />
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
        <div className="relative z-10 mt-5 grid grid-cols-1 gap-3 pb-6 min-[360px]:grid-cols-2 min-[360px]:gap-3 sm:grid-cols-3 sm:gap-4 lg:mt-6 lg:grid-cols-5 lg:gap-5">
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
                className="group flex h-full min-w-0 flex-col overflow-hidden border-[3px] border-[#94a8f3] bg-[#f1efff] text-left shadow-[3px_3px_0_#04031a] transition-transform hover:-translate-y-1 hover:border-[#7ee0d2]"
              >
                <div
                  className={`aspect-square w-full overflow-hidden p-2.5 sm:p-3 ${
                    isClub ? "bg-[#f1efff]" : "bg-[#f1efff]"
                  }`}
                >
                  <img
                    src={card.imagePixel}
                    alt={card.title}
                    width={264}
                    height={264}
                    className="pixelated h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                </div>

                <div className="mt-auto w-full border-t-[3px] border-[#6f59c9]/50 bg-[#12103a] px-2.5 py-2.5 sm:px-3">
                  <p className="font-body text-[12px] font-extrabold leading-snug break-words text-[#f8f7fc] uppercase sm:text-[13px]">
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
            className="px-overlay-scrim fixed inset-0 z-50 flex items-end justify-center overflow-y-auto p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:items-center sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="px-panel relative my-auto flex max-h-[min(92dvh,100%)] w-full max-w-xl flex-col overflow-hidden p-4 pt-12 sm:p-6 sm:pt-6"
            >
              <button
                type="button"
                onClick={() => setActiveCard(null)}
                aria-label="Close card detail"
                className="px-icon-btn !bg-[#ea90a6] !text-[#591a2b] absolute right-3 top-3 z-10 min-h-[44px] min-w-[44px]"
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

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pr-0.5">
                <div className="mx-auto grid max-w-[440px] grid-cols-1 gap-4 pt-1 sm:gap-5 md:grid-cols-2">
                  <figure className="overflow-hidden border-[3px] border-[#94a8f3] bg-[#100c36] shadow-[3px_3px_0_#04031a]">
                    <div className="aspect-square w-full overflow-hidden bg-[#f1efff] p-2.5">
                      <img
                        src={activeCard.imagePixel}
                        alt={`${activeCard.title} pixel art`}
                        width={264}
                        height={264}
                        className="pixelated h-full w-full object-contain"
                      />
                    </div>
                    <figcaption className="py-1.5 text-center font-pixel-soft text-sm text-[#b8c6fa] uppercase">
                      Pixel Art
                    </figcaption>
                  </figure>

                  <figure className="overflow-hidden border-[3px] border-[#7ee0d2] bg-[#100c36] shadow-[3px_3px_0_#05352f]">
                    <div className="aspect-square w-full overflow-hidden bg-white p-2">
                      <img
                        src={activeCard.imageReal}
                        alt={`${activeCard.title} real image`}
                        width={400}
                        height={400}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <figcaption className="py-1.5 text-center font-pixel-soft text-sm text-[#c8fbf3] uppercase">
                      Real Image!
                    </figcaption>
                  </figure>
                </div>

                <div className="mt-4 space-y-2 text-center">
                  <h2
                    id="gallery-detail-title"
                    className="font-display text-base break-words text-[#f8f7fc] sm:text-lg"
                  >
                    {activeCard.title}
                  </h2>
                  {activeCard.description && (
                    <p className="font-body text-sm leading-relaxed break-words text-[#e8e6fa]">
                      {activeCard.description}
                    </p>
                  )}
                </div>
              </div>

              {canStepCards && (
                <div className="mt-4 flex shrink-0 items-center justify-between gap-3 sm:mt-5">
                  <button
                    type="button"
                    onClick={() => handleStepCard(-1)}
                    className="px-bevel px-bevel-teal font-arcade min-h-[44px] px-4 py-1.5 text-[22px] uppercase tracking-[0.08em] text-[#1d4f4c] [text-shadow:0_2px_0_rgba(232,255,250,0.62)]"
                  >
                    Previous
                  </button>
                  <span className="font-mono-num text-xs text-[#d8d4f2]">
                    {activeIndex + 1}/{visibleCards.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleStepCard(1)}
                    className="px-bevel px-bevel-teal font-arcade min-h-[44px] px-4 py-1.5 text-[22px] uppercase tracking-[0.08em] text-[#1d4f4c] [text-shadow:0_2px_0_rgba(232,255,250,0.62)]"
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
