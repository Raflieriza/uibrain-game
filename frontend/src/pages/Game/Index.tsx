// Wraps the SPA in MotionConfig so OS reduced-motion preferences apply to every screen.
import { Suspense, lazy, useEffect, useState } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { CosmicBackground } from "../../components/cosmic/CosmicBackground";
import { MainMenuScreen } from "../../components/screens/MainMenuScreen";
import type {
  AudioSettings,
  DifficultyKey,
  GameIndexProps,
  GameResult,
  ScreenName,
  ThemeKey,
} from "../../types/game";
import { applyAudioSettings, setBgmTrack, startBgm } from "../../utils/sound";
import { getDefaultAudioSettings } from "../../utils/storage";

const LoadingScreen = lazy(() =>
  import("../../components/screens/LoadingScreen").then((m) => ({
    default: m.LoadingScreen,
  })),
);
const SelectModeScreen = lazy(() =>
  import("../../components/screens/SelectModeScreen").then((m) => ({
    default: m.SelectModeScreen,
  })),
);
const DifficultyScreen = lazy(() =>
  import("../../components/screens/DifficultyScreen").then((m) => ({
    default: m.DifficultyScreen,
  })),
);
const GameArenaScreen = lazy(() =>
  import("../../components/screens/GameArenaScreen").then((m) => ({
    default: m.GameArenaScreen,
  })),
);
const VictoryScreen = lazy(() =>
  import("../../components/screens/VictoryScreen").then((m) => ({
    default: m.VictoryScreen,
  })),
);
const GalleryScreen = lazy(() =>
  import("../../components/screens/GalleryScreen").then((m) => ({
    default: m.GalleryScreen,
  })),
);
const OptionsScreen = lazy(() =>
  import("../../components/screens/OptionsScreen").then((m) => ({
    default: m.OptionsScreen,
  })),
);

export default function GameIndexPage({
  cards,
  boards,
  lastSavedScore,
  onScoreSaved,
}: GameIndexProps) {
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

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [screen]);

  const handleToggleMute = () => {
    setAudio((prev) => ({ ...prev, muted: !prev.muted }));
  };

  const handleWin = (result: GameResult) => {
    setLastResult(result);
    setScreen("victory");
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative isolate min-h-[100dvh] w-full overflow-x-clip text-[#f8f7fc]">
        <CosmicBackground
          variant={
            screen === "loading"
              ? "loading"
              : screen === "menu"
                ? "menu"
                : screen === "mode"
                  ? "mode"
                  : screen === "difficulty"
                    ? "difficulty"
                    : "default"
          }
        />

        {/* 1x1 grid prevents two transitioning screens from stacking vertically and flashing scrollbars. */}
        <div className="relative z-10 grid min-h-[100dvh] w-full grid-cols-1 grid-rows-1 [&>*]:col-start-1 [&>*]:row-start-1">
          <Suspense fallback={null}>
            <AnimatePresence mode="sync">
            {screen === "menu" && (
              <MainMenuScreen
                key="menu"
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
            )}

            {screen === "loading" && (
              <LoadingScreen
                key="loading"
                onComplete={() => setScreen("mode")}
              />
            )}

            {screen === "mode" && (
              <SelectModeScreen
                key="mode"
                selectedTheme={selectedTheme}
                onSelectMode={(theme) => {
                  setSelectedTheme(theme);
                  setScreen("difficulty");
                }}
                onBack={() => setScreen("menu")}
              />
            )}

            {screen === "difficulty" && (
              <DifficultyScreen
                key="difficulty"
                theme={selectedTheme}
                difficulty={selectedDifficulty}
                onChangeDifficulty={setSelectedDifficulty}
                onStartGame={() => setScreen("arena")}
                onBack={() => setScreen("mode")}
              />
            )}

            {screen === "arena" && (
              <GameArenaScreen
                key="arena"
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
            )}

            {screen === "victory" && lastResult && (
              <VictoryScreen
                key="victory"
                result={lastResult}
                boards={boards}
                lastSavedScore={lastSavedScore}
                onScoreSaved={onScoreSaved}
                onPlayAgain={() => setScreen("arena")}
                onGoHome={() => setScreen("menu")}
              />
            )}

            {screen === "gallery" && (
              <GalleryScreen
                key="gallery"
                cards={cards}
                onBack={() => setScreen("menu")}
              />
            )}

            {screen === "options" && (
              <OptionsScreen
                key="options"
                audio={audio}
                skipMatchReveal={skipMatchReveal}
                onUpdateAudio={setAudio}
                onToggleSkipReveal={() => setSkipMatchReveal((prev) => !prev)}
                onBack={() => setScreen("menu")}
              />
            )}
          </AnimatePresence>
          </Suspense>
        </div>
      </main>
    </MotionConfig>
  );
}
