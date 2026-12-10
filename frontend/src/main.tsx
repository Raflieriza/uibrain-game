import '../css/app.css';
import { useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import GameIndexPage from './pages/Game/Index';
import type { GameIndexProps, ScoreSubmitResponse } from './types/game';

function AppBootstrap() {
  const [gameData, setGameData] = useState<GameIndexProps | null>(null);
  const [error, setError] = useState('');

  const loadGameData = useCallback(async () => {
    setError('');
    try {
      const response = await fetch('/api/game-data');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = (await response.json()) as GameIndexProps;
      setGameData(data);
    } catch {
      setError('Gagal terhubung ke server FastAPI. Pastikan server backend sudah berjalan.');
    }
  }, []);

  useEffect(() => {
    void loadGameData();
  }, [loadGameData]);

  const handleScoreSaved = useCallback((result: ScoreSubmitResponse) => {
    setGameData((prev) =>
      prev
        ? {
            ...prev,
            boards: result.boards,
            lastSavedScore: result.savedScore,
            campusMeta: {
              ...prev.campusMeta,
              totalGamesPlayed: result.totalGamesPlayed,
            },
          }
        : prev
    );
  }, []);

  if (error) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#0d1042] px-6 text-center text-[#f8f7fc]">
        <p className="max-w-md font-body text-sm text-[#e8bcf5]">{error}</p>
        <button
          type="button"
          onClick={() => void loadGameData()}
          className="mt-4 min-h-[44px] rounded-lg border-2 border-[#b29ef5] bg-[#49e7e8] px-5 py-2 font-pixel text-xs text-[#1c2585]"
        >
          COBA LAGI
        </button>
      </div>
    );
  }

  if (!gameData) {
    return <div className="min-h-[100dvh] w-full bg-[#05075c]" aria-busy="true" />;
  }

  return <GameIndexPage {...gameData} onScoreSaved={handleScoreSaved} />;
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(<AppBootstrap />);
}
