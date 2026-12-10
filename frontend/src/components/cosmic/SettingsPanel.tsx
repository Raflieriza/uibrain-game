import type { AudioSettings } from '../../types/game';
import { playClick } from '../../utils/sound';
import { OrnateButton } from './OrnateButton';

interface SettingsPanelProps {
  audio: AudioSettings;
  skipMatchReveal: boolean;
  onUpdateAudio: (next: AudioSettings) => void;
  onToggleSkipReveal: () => void;
}

export function SettingsPanel({
  audio,
  skipMatchReveal,
  onUpdateAudio,
  onToggleSkipReveal,
}: SettingsPanelProps) {
  const bgmPct = Math.round(audio.bgmVolume * 100);
  const sfxPct = Math.round(audio.sfxVolume * 100);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-xs text-[#f8f7fc]">Pengaturan Audio</h2>
        <button
          type="button"
          onClick={() => {
            playClick();
            onUpdateAudio({ ...audio, muted: !audio.muted });
          }}
          aria-pressed={audio.muted}
          className={`px-9slice font-arcade inline-flex min-h-[44px] items-center justify-center px-4 py-1.5 text-[21px] uppercase tracking-[0.08em] [text-shadow:0_2px_0_rgba(255,255,255,0.42)] ${
            audio.muted ? 'px-9slice-rose !text-[#4f060e]' : 'px-9slice-green !text-[#1d5706]'
          }`}
        >
          {audio.muted ? 'SUARA: MATI' : 'SUARA: AKTIF'}
        </button>
      </div>

      <div>
        <div className="mb-2 flex justify-between font-body text-xs font-semibold text-[#f8f7fc]">
          <label htmlFor="opt-bgm">Musik Latar (Menu &amp; In-Game)</label>
          <span className="font-mono-num text-[#99f6e4]">{bgmPct}%</span>
        </div>
        <div className="relative flex h-8 w-full items-center">
          <div className="px-slider-track pointer-events-none w-full">
            <div className="px-slider-fill" style={{ width: `${bgmPct}%` }} />
          </div>
          <input
            id="opt-bgm"
            type="range"
            min={0}
            max={100}
            value={bgmPct}
            onChange={(e) =>
              onUpdateAudio({ ...audio, bgmVolume: Number(e.target.value) / 100 })
            }
            className="px-range absolute inset-0 z-10 h-8 w-full cursor-pointer"
          />
        </div>
      </div>

      <div>
        <div className="mb-2 flex justify-between font-body text-xs font-semibold text-[#f8f7fc]">
          <label htmlFor="opt-sfx">Efek Suara (SFX)</label>
          <span className="font-mono-num text-[#e8bcf5]">{sfxPct}%</span>
        </div>
        <div className="relative flex h-8 w-full items-center">
          <div className="px-slider-track pointer-events-none w-full">
            <div className="px-slider-fill px-slider-fill-sfx" style={{ width: `${sfxPct}%` }} />
          </div>
          <input
            id="opt-sfx"
            type="range"
            min={0}
            max={100}
            value={sfxPct}
            onChange={(e) =>
              onUpdateAudio({ ...audio, sfxVolume: Number(e.target.value) / 100 })
            }
            className="px-range absolute inset-0 z-10 h-8 w-full cursor-pointer"
          />
        </div>
      </div>

      <OrnateButton variant="ice" size="sm" onClick={() => playClick()} className="w-full">
        Tes Efek Suara
      </OrnateButton>

      <div className="border-t-[2px] border-[#5a66c9]/40 pt-5">
        <div className="flex items-center justify-between gap-4">
          <div className="text-left">
            <h3 className="font-display text-xs text-[#fde68a]">Mode Seamless Match</h3>
            <p className="mt-1 font-body text-xs leading-relaxed text-[#d8d4f2]">
              Skip animasi ledakan dan foto asli saat kartu cocok agar permainan terus berjalan tanpa jeda.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              onToggleSkipReveal();
            }}
            aria-pressed={skipMatchReveal}
            className={`px-9slice font-arcade inline-flex min-h-[44px] shrink-0 items-center justify-center px-4 py-1.5 text-[21px] uppercase tracking-[0.08em] [text-shadow:0_2px_0_rgba(255,255,255,0.42)] ${
              skipMatchReveal
                ? 'px-9slice-green !text-[#1d5706]'
                : 'px-9slice-amber !text-[#3b2003]'
            }`}
          >
            {skipMatchReveal ? 'SKIP: AKTIF' : 'SKIP: MATI'}
          </button>
        </div>
      </div>
    </div>
  );
}
