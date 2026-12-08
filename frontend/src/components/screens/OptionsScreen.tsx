/**
 * Screen 7B - Options pixel mythic.
 */
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { AudioSettings, PlayerProfile } from '../../types/game';
import { playClick } from '../../utils/sound';
import { OrnateButton } from '../cosmic/OrnateButton';

interface OptionsScreenProps {
  profile: PlayerProfile;
  audio: AudioSettings;
  onUpdateProfile: (next: PlayerProfile) => void;
  onUpdateAudio: (next: AudioSettings) => void;
  onBack: () => void;
}

export function OptionsScreen({
  profile,
  audio,
  onUpdateProfile,
  onUpdateAudio,
  onBack,
}: OptionsScreenProps) {
  const [savedNotice, setSavedNotice] = useState(false);
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const handleProfileChange = (field: keyof PlayerProfile, value: string) => {
    onUpdateProfile({
      ...profile,
      [field]: value,
    });
    setSavedNotice(true);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setSavedNotice(false), 1500);
  };

  const bgmPct = Math.round(audio.bgmVolume * 100);
  const sfxPct = Math.round(audio.sfxVolume * 100);

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-between px-5 py-6 sm:px-8 sm:py-10"
    >
      <header className="flex items-center justify-between gap-4">
        <OrnateButton variant="cosmic" size="sm" onClick={onBack}>
          Kembali
        </OrnateButton>

        <AnimatePresence>
          {savedNotice && (
            <motion.span
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              role="status"
              className="px-badge px-badge-cyan"
            >
              Perubahan tersimpan
            </motion.span>
          )}
        </AnimatePresence>
      </header>

      <div className="my-5 text-center">
        <h1 className="font-display text-base text-[#f8f7fc] drop-shadow-[3px_3px_0_#04031a] sm:text-2xl">
          OPTIONS
        </h1>
        <p className="mt-3 font-body text-xs font-semibold text-[#eef2ff] sm:text-sm">
          Atur volume suara dan identitas pemain untuk papan peringkat UIB.
        </p>
      </div>

      <div className="my-auto grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="space-y-5 border-[3px] border-[#5eead4] bg-[#12103a] p-5 shadow-[5px_5px_0_#05352f] px-corners sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-[11px] text-[#f8f7fc] sm:text-xs">Pengaturan Audio</h2>
            <button
              type="button"
              onClick={() => {
                playClick();
                onUpdateAudio({ ...audio, muted: !audio.muted });
              }}
              aria-pressed={audio.muted}
              className={`min-h-[44px] border-[3px] px-3.5 py-1.5 font-body text-xs font-bold shadow-[2px_2px_0_#04031a] transition-colors px-corners-sm ${
                audio.muted
                  ? 'border-rose-400 bg-rose-950/80 text-rose-200'
                  : 'border-[#2dd4bf] bg-[#134e4a] text-[#99f6e4]'
              }`}
            >
              {audio.muted ? 'Suara: Mati' : 'Suara: Aktif'}
            </button>
          </div>

          <div>
            <div className="mb-2 flex justify-between font-body text-xs font-semibold text-[#f8f7fc]">
              <label htmlFor="opt-bgm">Musik Latar (BGM)</label>
              <span className="font-mono-num text-[#99f6e4]">{bgmPct}%</span>
            </div>
            <div className="relative flex h-8 items-center">
              <div className="px-slider-track pointer-events-none absolute inset-x-0">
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
                className="relative z-10 h-8 w-full cursor-pointer accent-[#5eead4]"
              />
            </div>
          </div>

          <div>
            <div className="mb-2 flex justify-between font-body text-xs font-semibold text-[#f8f7fc]">
              <label htmlFor="opt-sfx">Efek Suara (SFX)</label>
              <span className="font-mono-num text-[#e8bcf5]">{sfxPct}%</span>
            </div>
            <div className="relative flex h-8 items-center">
              <div className="px-slider-track pointer-events-none absolute inset-x-0">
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
                className="relative z-10 h-8 w-full cursor-pointer accent-[#e8bcf5]"
              />
            </div>
          </div>

          <OrnateButton variant="cosmic" size="sm" onClick={() => playClick()} className="w-full">
            Tes Efek Suara
          </OrnateButton>
        </div>

        <div className="space-y-4 border-[3px] border-[#f6d365] bg-[#12103a] p-5 shadow-[5px_5px_0_#3a2808] px-corners sm:p-6">
          <h2 className="font-display text-[11px] text-[#fde68a] sm:text-xs">Identitas Pemain</h2>

          <div>
            <label htmlFor="opt-nama" className="mb-1 block font-body text-xs font-semibold text-[#f8f7fc]">
              Nama Lengkap
            </label>
            <input
              id="opt-nama"
              type="text"
              value={profile.nama}
              onChange={(e) => handleProfileChange('nama', e.target.value)}
              placeholder="Nama lengkap Anda"
              maxLength={80}
              className="px-input"
            />
          </div>

          <div>
            <label htmlFor="opt-npm" className="mb-1 block font-body text-xs font-semibold text-[#f8f7fc]">
              NPM (Nomor Pokok Mahasiswa)
            </label>
            <input
              id="opt-npm"
              type="text"
              value={profile.npm}
              onChange={(e) => handleProfileChange('npm', e.target.value)}
              placeholder="Nomor induk mahasiswa"
              maxLength={30}
              className="px-input"
            />
          </div>

          <div>
            <label htmlFor="opt-prodi" className="mb-1 block font-body text-xs font-semibold text-[#f8f7fc]">
              Program Studi / Asal Sekolah
            </label>
            <input
              id="opt-prodi"
              type="text"
              value={profile.programStudi}
              onChange={(e) => handleProfileChange('programStudi', e.target.value)}
              placeholder="Nama program studi"
              maxLength={60}
              className="px-input"
            />
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <OrnateButton variant="gold" size="md" onClick={onBack}>
          SELESAI
        </OrnateButton>
      </div>
    </motion.section>
  );
}
