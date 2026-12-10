// Wraps the SPA in MotionConfig so OS reduced-motion preferences apply to every screen.
import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { CosmicBackground } from '../../components/cosmic/CosmicBackground';
import { DifficultyScreen } from '../../components/screens/DifficultyScreen';
import { GalleryScreen } from '../../components/screens/GalleryScreen';
import { GameArenaScreen } from '../../components/screens/GameArenaScreen';
import { LoadingScreen } from '../../components/screens/LoadingScreen';
import { MainMenuScreen } from '../../components/screens/MainMenuScreen';
import { OptionsScreen } from '../../components/screens/OptionsScreen';
import { SelectModeScreen } from '../../components/screens/SelectModeScreen';
import { VictoryScreen } from '../../components/screens/VictoryScreen';
import type {
  AudioSettings,
  DifficultyKey,
  GameIndexProps,
  GameResult,
  ScreenName,
  ThemeKey,
} from '../../types/game';
import { applyAudioSettings, setBgmTrack, startBgm } from '../../utils/sound';
import { addUnlockedCards, getDefaultAudioSettings } from '../../utils/storage';

export default function GameIndexPage({
  cards,
  boards,
  lastSavedScore,
  campusMeta,
  onScoreSaved,
}: GameIndexProps) {
  const [screen, setScreen] = useState<ScreenName>('menu');

  const [selectedTheme, setSelectedTheme] = useState<ThemeKey>('FASILITAS');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyKey>('MEDIUM');
  const [lastResult, setLastResult] = useState<GameResult | null>(null);

  const [audio, setAudio] = useState<AudioSettings>(() => getDefaultAudioSettings());
  const [skipMatchReveal, setSkipMatchReveal] = useState(false);
  const [unlockedIds, setUnlockedIds] = useState<number[]>([]);

  useEffect(() => {
    applyAudioSettings(audio);
  }, [audio]);

  useEffect(() => {
    setBgmTrack(screen === 'arena' ? 'game' : 'menu');
  }, [screen]);

  useEffect(() => {
    const unlockAudio = () => {
      startBgm();
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
    window.addEventListener('pointerdown', unlockAudio);
    window.addEventListener('keydown', unlockAudio);
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [screen]);

  const handleToggleMute = () => {
    setAudio((prev) => ({ ...prev, muted: !prev.muted }));
  };

  const handleWin = (result: GameResult) => {
    setLastResult(result);
    setUnlockedIds((prev) => addUnlockedCards(prev, result.unlockedIds));
    setScreen('victory');
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative isolate min-h-[100dvh] w-full overflow-x-clip text-[#f8f7fc]">
        <CosmicBackground
          variant={
            screen === 'loading'
              ? 'loading'
              : screen === 'menu'
                ? 'menu'
                : screen === 'mode'
                  ? 'mode'
                  : screen === 'difficulty'
                    ? 'difficulty'
                    : 'default'
          }
        />

        {/* 1x1 grid prevents two transitioning screens from stacking vertically and flashing scrollbars. */}
        <div className="relative z-10 grid min-h-[100dvh] w-full grid-cols-1 grid-rows-1 [&>*]:col-start-1 [&>*]:row-start-1">
          <AnimatePresence mode="sync">
            {screen === 'menu' && (
              <MainMenuScreen
                key="menu"
                cards={cards}
                boards={boards}
                totalGamesPlayed={campusMeta.totalGamesPlayed}
                audio={audio}
                onToggleMute={handleToggleMute}
                onStart={() => {
                  startBgm();
                  setScreen('loading');
                }}
                onOptions={() => setScreen('options')}
                onGallery={() => setScreen('gallery')}
              />
            )}

            {screen === 'loading' && (
              <LoadingScreen key="loading" onComplete={() => setScreen('mode')} />
            )}

            {screen === 'mode' && (
              <SelectModeScreen
                key="mode"
                cards={cards}
                selectedTheme={selectedTheme}
                unlockedIds={unlockedIds}
                onSelectMode={(theme) => {
                  setSelectedTheme(theme);
                  setScreen('difficulty');
                }}
                onBack={() => setScreen('menu')}
              />
            )}

            {screen === 'difficulty' && (
              <DifficultyScreen
                key="difficulty"
                theme={selectedTheme}
                difficulty={selectedDifficulty}
                onChangeDifficulty={setSelectedDifficulty}
                onStartGame={() => setScreen('arena')}
                onBack={() => setScreen('mode')}
              />
            )}

            {screen === 'arena' && (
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
                onGoHome={() => setScreen('menu')}
                onWin={handleWin}
              />
            )}

            {screen === 'victory' && lastResult && (
              <VictoryScreen
                key="victory"
                result={lastResult}
                boards={boards}
                lastSavedScore={lastSavedScore}
                onScoreSaved={onScoreSaved}
                onPlayAgain={() => setScreen('arena')}
                onGoHome={() => setScreen('menu')}
              />
            )}

            {screen === 'gallery' && (
              <GalleryScreen
                key="gallery"
                cards={cards}
                unlockedIds={unlockedIds}
                onBack={() => setScreen('menu')}
              />
            )}

            {screen === 'options' && (
              <OptionsScreen
                key="options"
                audio={audio}
                skipMatchReveal={skipMatchReveal}
                onUpdateAudio={setAudio}
                onToggleSkipReveal={() => setSkipMatchReveal((prev) => !prev)}
                onBack={() => setScreen('menu')}
              />
            )}
          </AnimatePresence>
        </div>
      </main>
    </MotionConfig>
  );
}
