/**
 * Screen 7B - Options (Pengaturan Audio & Identitas Pemain).
 * Menyediakan slider audio berjejak warna visual (BGM & SFX) serta profil pemain lokal.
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
      initial={{ opacity: 0, y: 10 }}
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
              initial={{ opacity: 0, y: -6, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.94 }}
              role="status"
              className="rounded-xl border border-[#2dd4bf]/70 bg-[#134e4a] px-3.5 py-1.5 text-xs font-bold text-[#99f6e4]"
            >
              Perubahan tersimpan
            </motion.span>
          )}
        </AnimatePresence>
      </header>

      <div className="my-5 text-center">
        <h1 className="font-display text-xl text-[#f8f7fc] drop-shadow-[0_3px_12px_rgba(8,10,48,0.88)] sm:text-3xl">
          OPTIONS
        </h1>
        <p className="mt-2 text-xs font-semibold text-[#eef2ff] drop-shadow-[0_2px_8px_rgba(8,10,48,0.92)] sm:text-sm">
          Atur volume suara dan identitas pemain untuk papan peringkat UIB.
        </p>
      </div>

      <div className="my-auto grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="space-y-5 rounded-2xl border-2 border-[#5eead4]/55 bg-gradient-to-b from-[#11314d]/95 to-[#0d1c3d]/95 p-5 shadow-xl sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#f8f7fc]">Pengaturan Audio</h2>
            <button
              type="button"
              onClick={() => {
                playClick();
                onUpdateAudio({ ...audio, muted: !audio.muted });
              }}
              aria-pressed={audio.muted}
              className={`min-h-[44px] rounded-xl border-2 px-3.5 py-1.5 text-xs font-bold transition-colors ${
                audio.muted
                  ? 'border-rose-400 bg-rose-950/75 text-rose-200'
                  : 'border-[#2dd4bf] bg-[#134e4a] text-[#99f6e4]'
              }`}
            >
              {audio.muted ? 'Suara: Mati' : 'Suara: Aktif'}
            </button>
          </div>

          <div>
            <div className="mb-2 flex justify-between text-xs font-semibold text-[#f8f7fc]">
              <label htmlFor="opt-bgm">Musik Latar (BGM)</label>
              <span className="font-mono-num text-[#99f6e4]">{bgmPct}%</span>
            </div>
            <div className="relative flex h-7 items-center">
              <div className="pointer-events-none absolute inset-x-0 h-2.5 overflow-hidden rounded-full border border-[#5eead4]/35 bg-[#0b1530]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#0d9488] to-[#5eead4]"
                  style={{ width: `${bgmPct}%` }}
                />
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
                className="relative z-10 h-7 w-full cursor-pointer accent-[#5eead4]"
              />
            </div>
          </div>

          <div>
            <div className="mb-2 flex justify-between text-xs font-semibold text-[#f8f7fc]">
              <label htmlFor="opt-sfx">Efek Suara (SFX)</label>
              <span className="font-mono-num text-[#e8bcf5]">{sfxPct}%</span>
            </div>
            <div className="relative flex h-7 items-center">
              <div className="pointer-events-none absolute inset-x-0 h-2.5 overflow-hidden rounded-full border border-[#c4b5fd]/35 bg-[#120d38]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#5b3cc4] to-[#e8bcf5]"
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
                  onUpdateAudio({ ...audio, sfxVolume: Number(e.target.value) / 100 })
                }
                className="relative z-10 h-7 w-full cursor-pointer accent-[#e8bcf5]"
              />
            </div>
          </div>

          <OrnateButton
            variant="cosmic"
            size="sm"
            onClick={() => playClick()}
            className="w-full"
          >
            Tes Efek Suara
          </OrnateButton>
        </div>

        <div className="space-y-4 rounded-2xl border-2 border-[#f6d365]/60 bg-gradient-to-b from-[#23195c]/95 to-[#130f40]/95 p-5 shadow-xl sm:p-6">
          <h2 className="text-base font-extrabold text-[#fde68a]">Identitas Pemain</h2>

          <div>
            <label htmlFor="opt-nama" className="mb-1 block text-xs font-semibold text-[#f8f7fc]">
              Nama Lengkap
            </label>
            <input
              id="opt-nama"
              type="text"
              value={profile.nama}
              onChange={(e) => handleProfileChange('nama', e.target.value)}
              placeholder="Nama lengkap Anda"
              maxLength={80}
              className="min-h-[44px] w-full rounded-xl border border-[#7c5cff]/70 bg-[#100c36] px-3.5 py-2 text-sm text-[#f8f7fc] placeholder-[#c9c3e6]/65 transition-colors focus:border-[#fde68a]"
            />
          </div>

          <div>
            <label htmlFor="opt-npm" className="mb-1 block text-xs font-semibold text-[#f8f7fc]">
              NPM (Nomor Pokok Mahasiswa)
            </label>
            <input
              id="opt-npm"
              type="text"
              value={profile.npm}
              onChange={(e) => handleProfileChange('npm', e.target.value)}
              placeholder="Nomor induk mahasiswa"
              maxLength={30}
              className="min-h-[44px] w-full rounded-xl border border-[#7c5cff]/70 bg-[#100c36] px-3.5 py-2 text-sm text-[#f8f7fc] placeholder-[#c9c3e6]/65 transition-colors focus:border-[#fde68a]"
            />
          </div>

          <div>
            <label htmlFor="opt-prodi" className="mb-1 block text-xs font-semibold text-[#f8f7fc]">
              Program Studi / Asal Sekolah
            </label>
            <input
              id="opt-prodi"
              type="text"
              value={profile.programStudi}
              onChange={(e) => handleProfileChange('programStudi', e.target.value)}
              placeholder="Nama program studi"
              maxLength={60}
              className="min-h-[44px] w-full rounded-xl border border-[#7c5cff]/70 bg-[#100c36] px-3.5 py-2 text-sm text-[#f8f7fc] placeholder-[#c9c3e6]/65 transition-colors focus:border-[#fde68a]"
            />
          </div>
        </div>
      </div>

      <div className="mt-6 text-center">
        <OrnateButton variant="gold" size="md" onClick={onBack}>
          SELESAI
        </OrnateButton>
      </div>
    </motion.section>
  );
}
