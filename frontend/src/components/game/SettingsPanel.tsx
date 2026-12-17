import type { AudioSettings } from "../../types/game";
import { playClick } from "../../utils/sound";
import { GameButton } from "./GameButton";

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
        <h2 className="font-display text-xs text-[#f8f7fc]">Audio Options</h2>
        <button
          type="button"
          onClick={() => {
            playClick();
            onUpdateAudio({ ...audio, muted: !audio.muted });
          }}
          aria-pressed={audio.muted}
          className={`px-bevel font-arcade inline-flex min-h-[44px] items-center justify-center px-5 py-1.5 text-[22px] uppercase tracking-[0.08em] [text-shadow:0_2px_0_rgba(255,255,255,0.55)] ${
            audio.muted
              ? "px-bevel-rose text-[#591a2b]"
              : "px-bevel-teal text-[#1d4f4c]"
          }`}
        >
          {audio.muted ? "SOUND: OFF" : "SOUND: ON"}
        </button>
      </div>

      <div>
        <div className="mb-2 flex justify-between font-body text-xs font-semibold text-[#f8f7fc]">
          <label htmlFor="opt-bgm">Background Music (Menu &amp; In-Game)</label>
          <span className="font-mono-num text-[#99f6e4]">{bgmPct}%</span>
        </div>
        <div className="relative flex h-11 w-full items-center">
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
              onUpdateAudio({
                ...audio,
                bgmVolume: Number(e.target.value) / 100,
              })
            }
            className="px-range absolute inset-0 z-10 h-11 w-full cursor-pointer"
          />
        </div>
      </div>

      <div>
        <div className="mb-2 flex justify-between font-body text-xs font-semibold text-[#f8f7fc]">
          <label htmlFor="opt-sfx">Sound Effects (SFX)</label>
          <span className="font-mono-num text-[#e8bcf5]">{sfxPct}%</span>
        </div>
        <div className="relative flex h-11 w-full items-center">
          <div className="px-slider-track pointer-events-none w-full">
            <div
              className="px-slider-fill px-slider-fill-sfx"
              style={{ width: `${sfxPct}%` }}
            />
          </div>
          <input
            id="opt-sfx"
            type="range"
            min={0}
            max={100}
            value={sfxPct}
            onChange={(e) =>
              onUpdateAudio({
                ...audio,
                sfxVolume: Number(e.target.value) / 100,
              })
            }
            className="px-range absolute inset-0 z-10 h-11 w-full cursor-pointer"
          />
        </div>
      </div>

      <GameButton
        variant="teal"
        size="sm"
        playSoundOnClick={false}
        onClick={() => playClick()}
        className="w-full"
      >
        Test Sound Effect
      </GameButton>

      <div className="border-t-[2px] border-[#94a8f3]/35 pt-5">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center sm:gap-4">
          <div className="text-left">
            <h3 className="font-display text-xs text-[#7ee0d2]">
              Seamless Match Mode
            </h3>
            <p className="mt-1 font-body text-xs leading-relaxed text-[#d8d4f2]">
              Skip card explosion and real photo reveals on match so gameplay
              continues without interruptions.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              onToggleSkipReveal();
            }}
            aria-pressed={skipMatchReveal}
            className={`px-bevel font-arcade inline-flex min-h-[44px] shrink-0 items-center justify-center px-5 py-1.5 text-[22px] uppercase tracking-[0.08em] [text-shadow:0_2px_0_rgba(255,255,255,0.55)] ${
              skipMatchReveal
                ? "px-bevel-teal text-[#1d4f4c]"
                : "px-bevel-lavender text-[#361b61]"
            }`}
          >
            {skipMatchReveal ? "SKIP: ON" : "SKIP: OFF"}
          </button>
        </div>
      </div>
    </div>
  );
}
