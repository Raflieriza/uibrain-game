/**
 * Halaman Utama SPA UIBrain (dirender langsung oleh Django via Inertia.js).
 * Membungkus seluruh aplikasi dengan <MotionConfig reducedMotion="user">
 * agar preferensi aksesibilitas gerak sistem pengguna dihormati di semua layar.
 */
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
  PlayerProfile,
  ScreenName,
  ThemeKey,
} from '../../types/game';
import { applyAudioSettings, startBgm } from '../../utils/sound';
import {
  addUnlockedCards,
  loadAudioSettings,
  loadPlayerProfile,
  loadUnlockedCards,
  saveAudioSettings,
  savePlayerProfile,
} from '../../utils/storage';

export default function GameIndexPage({
  cards,
  topFive,
  lastSavedScore,
  campusMeta,
}: GameIndexProps) {
  const [screen, setScreen] = useState<ScreenName>('menu');
  const [returnScreen, setReturnScreen] = useState<ScreenName>('menu');

  const [selectedTheme, setSelectedTheme] = useState<ThemeKey>('FASILITAS');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyKey>('MEDIUM');
  const [lastResult, setLastResult] = useState<GameResult | null>(null);

  const [profile, setProfile] = useState<PlayerProfile>(() => loadPlayerProfile());
  const [audio, setAudio] = useState<AudioSettings>(() => loadAudioSettings());
  const [unlockedIds, setUnlockedIds] = useState<number[]>(() => loadUnlockedCards());

  useEffect(() => {
    applyAudioSettings(audio);
    saveAudioSettings(audio);
  }, [audio]);

  useEffect(() => {
    const unlockAudio = () => {
      startBgm();
      window.removeEventListener('pointerdown', unlockAudio);
    };
    window.addEventListener('pointerdown', unlockAudio);
    return () => window.removeEventListener('pointerdown', unlockAudio);
  }, []);

  const handleUpdateProfile = (next: PlayerProfile) => {
    setProfile(next);
    savePlayerProfile(next);
  };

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
      <main className="relative min-h-screen w-full overflow-x-hidden text-[#f8f7fc]">
        <CosmicBackground
          variant={screen === 'loading' ? 'loading' : screen === 'menu' ? 'menu' : 'default'}
        />

        {/* sync: hindari stuck exit saat tab/browser hidden (mode=wait bisa menahan layar berikutnya) */}
        <AnimatePresence mode="sync">
          {screen === 'menu' && (
            <MainMenuScreen
              key="menu"
              cards={cards}
              topFive={topFive}
              profile={profile}
              totalGamesPlayed={campusMeta.totalGamesPlayed}
              audio={audio}
              onToggleMute={handleToggleMute}
              onStart={() => {
                startBgm();
                setScreen('loading');
              }}
              onOptions={() => {
                setReturnScreen('menu');
                setScreen('options');
              }}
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
              onToggleMute={handleToggleMute}
              onOpenOptions={() => {
                setReturnScreen('arena');
                setScreen('options');
              }}
              onGoHome={() => setScreen('menu')}
              onWin={handleWin}
            />
          )}

          {screen === 'victory' && lastResult && (
            <VictoryScreen
              key="victory"
              result={lastResult}
              topFive={topFive}
              lastSavedScore={lastSavedScore}
              profile={profile}
              onUpdateProfile={handleUpdateProfile}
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
              profile={profile}
              audio={audio}
              onUpdateProfile={handleUpdateProfile}
              onUpdateAudio={setAudio}
              onBack={() => setScreen(returnScreen)}
            />
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}
