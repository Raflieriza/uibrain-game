import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useIsPresent } from "framer-motion";
import { GradientBackground } from "./components/game/GradientBackground";
import { DifficultyScreen } from "./components/screens/DifficultyScreen";
import { GalleryScreen } from "./components/screens/GalleryScreen";
import { GameArenaScreen } from "./components/screens/GameArenaScreen";
import { LoadingScreen } from "./components/screens/LoadingScreen";
import { MainMenuScreen } from "./components/screens/MainMenuScreen";
import { OptionsScreen } from "./components/screens/OptionsScreen";
import { SelectModeScreen } from "./components/screens/SelectModeScreen";
import { VictoryScreen } from "./components/screens/VictoryScreen";
import type {
  AudioSettings,
  DifficultyKey,
  GameAppProps,
  GameResult,
  ScreenName,
  ThemeKey,
} from "./types/game";
import {
  applyAudioSettings,
  getDefaultAudioSettings,
  setBgmTrack,
  startBgm,
} from "./utils/sound";

// Locks pointer interaction and overflow on exiting screens so rapid clicks never hit stale UI or flash scrollbars.
function RouteLayer({
  scrollable = false,
  children,
}: {
  scrollable?: boolean;
  children: ReactNode;
}) {
  const isPresent = useIsPresent();
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16, ease: "easeOut" }}
      className={`h-full w-full overflow-x-clip ${
        !isPresent
          ? "pointer-events-none overflow-hidden select-none"
          : scrollable
            ? "overflow-y-auto overscroll-contain"
            : "overflow-y-auto overscroll-contain [@media(min-width:768px)_and_(min-height:680px)]:overflow-hidden"
      }`}
    >
      {children}
    </motion.div>
  );
}

// Wraps the app in MotionConfig so OS reduced-motion preferences apply to every screen.
export default function App({
  cards,
  boards,
  lastSavedScore,
  onScoreSaved,
}: GameAppProps) {
  const [screen, setScreen] = useState<ScreenName>("menu");
  const [selectedTheme, setSelectedTheme] = useState<ThemeKey>("LOCATION");
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<DifficultyKey>("MEDIUM");
  const [lastResult, setLastResult] = useState<GameResult | null>(null);
  const [audio, setAudio] = useState<AudioSettings>(() =>
    getDefaultAudioSettings(),
  );
  const [skipMatchReveal, setSkipMatchReveal] = useState(false);

  useEffect(() => {
    applyAudioSettings(audio);
  }, [audio]);

  useEffect(() => {
    setBgmTrack(screen === "arena" ? "game" : "menu");
  }, [screen]);

  useEffect(() => {
    const unlockAudio = () => {
      startBgm();
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
    };
    window.addEventListener("pointerdown", unlockAudio);
    window.addEventListener("keydown", unlockAudio);
    return () => {
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
    };
  }, []);

  const handleToggleMute = () => {
    setAudio((prev) => ({ ...prev, muted: !prev.muted }));
  };

  const handleWin = (result: GameResult) => {
    setLastResult(result);
    setScreen("victory");
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative isolate h-[100dvh] w-full overflow-hidden text-[#f8f7fc]">
        <GradientBackground />

        {/* 1x1 grid wrapper stabilizes screen switches without vertical scrollbar flicker. */}
        <div className="relative z-10 grid h-full w-full grid-cols-1 grid-rows-1 overflow-hidden [&>*]:col-start-1 [&>*]:row-start-1">
          <AnimatePresence mode="sync">
            {screen === "menu" && (
                <RouteLayer key="menu">
                  <MainMenuScreen
                    boards={boards}
                    audio={audio}
                    onToggleMute={handleToggleMute}
                    onStart={() => {
                      startBgm();
                      setScreen("loading");
                    }}
                    onOptions={() => setScreen("options")}
                    onGallery={() => setScreen("gallery")}
                  />
                </RouteLayer>
              )}

              {screen === "loading" && (
                <RouteLayer key="loading">
                  <LoadingScreen onComplete={() => setScreen("mode")} />
                </RouteLayer>
              )}

              {screen === "mode" && (
                <RouteLayer key="mode">
                  <SelectModeScreen
                    selectedTheme={selectedTheme}
                    onSelectMode={(theme) => {
                      setSelectedTheme(theme);
                      setScreen("difficulty");
                    }}
                    onBack={() => setScreen("menu")}
                  />
                </RouteLayer>
              )}

              {screen === "difficulty" && (
                <RouteLayer key="difficulty">
                  <DifficultyScreen
                    theme={selectedTheme}
                    difficulty={selectedDifficulty}
                    onChangeDifficulty={setSelectedDifficulty}
                    onStartGame={() => setScreen("arena")}
                    onBack={() => setScreen("mode")}
                  />
                </RouteLayer>
              )}

              {screen === "arena" && (
                <RouteLayer key="arena">
                  <GameArenaScreen
                    cards={cards}
                    theme={selectedTheme}
                    difficulty={selectedDifficulty}
                    audio={audio}
                    skipMatchReveal={skipMatchReveal}
                    onToggleMute={handleToggleMute}
                    onUpdateAudio={setAudio}
                    onToggleSkipReveal={() => setSkipMatchReveal((prev) => !prev)}
                    onGoHome={() => setScreen("menu")}
                    onWin={handleWin}
                  />
                </RouteLayer>
              )}

              {screen === "victory" && lastResult && (
                <RouteLayer key="victory" scrollable>
                  <VictoryScreen
                    result={lastResult}
                    boards={boards}
                    lastSavedScore={lastSavedScore}
                    onScoreSaved={onScoreSaved}
                    onPlayAgain={() => setScreen("arena")}
                    onGoHome={() => setScreen("menu")}
                  />
                </RouteLayer>
              )}

              {screen === "gallery" && (
                <RouteLayer key="gallery" scrollable>
                  <GalleryScreen
                    cards={cards}
                    onBack={() => setScreen("menu")}
                  />
                </RouteLayer>
              )}

              {screen === "options" && (
                <RouteLayer key="options">
                  <OptionsScreen
                    audio={audio}
                    skipMatchReveal={skipMatchReveal}
                    onUpdateAudio={setAudio}
                    onToggleSkipReveal={() => setSkipMatchReveal((prev) => !prev)}
                    onBack={() => setScreen("menu")}
                  />
                </RouteLayer>
              )}
            </AnimatePresence>
        </div>
      </main>
    </MotionConfig>
  );
}
