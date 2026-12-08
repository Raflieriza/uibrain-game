import type { CSSProperties } from 'react';
import './uibrain-loading.css';

type Props = {
  /** Progress aktual 0–100 dari state loading aplikasi. */
  progress: number;
  status?: string;
  /** Path maskot PNG/APNG/WebP transparan yang sudah tersedia. */
  mascotSrc?: string;
  /** Ilustrasi latar landscape bersih: tanpa logo, maskot, tulisan, dan progress bar. */
  backgroundSrc?: string;
  /** Ilustrasi latar portrait (opsional) untuk HP tegak. */
  backgroundPortraitSrc?: string;
  /** Platform batu rune transparan di bawah maskot. */
  platformSrc?: string;
  /** Opsional; jika tidak diisi, tampilkan wordmark sebagai teks. */
  logoSrc?: string;
};

export default function UIBrainLoading({
  progress,
  status = 'Menata konstelasi permainan…',
  mascotSrc,
  backgroundSrc,
  backgroundPortraitSrc,
  platformSrc,
  logoSrc,
}: Props) {
  const value = Math.max(0, Math.min(100, Number.isFinite(progress) ? progress : 0));
  const fillStyle = {
    width: `${value}%`,
    '--loading-progress': `${value}%`,
  } as CSSProperties;

  const hasArtScene = Boolean(backgroundSrc);
  const sceneStyle = {
    ...(backgroundSrc
      ? ({ '--ubl-bg-landscape': `url("${backgroundSrc}")` } as CSSProperties)
      : null),
    ...(backgroundPortraitSrc
      ? ({ '--ubl-bg-portrait': `url("${backgroundPortraitSrc}")` } as CSSProperties)
      : null),
  } as CSSProperties;

  return (
    <section
      className="uibrain-loading"
      data-custom-scene={hasArtScene}
      data-art-platform={Boolean(platformSrc)}
      aria-label="Memuat UIBrain"
    >
      <div className="ubl-scene" aria-hidden="true" style={hasArtScene ? sceneStyle : undefined}>
        {/* Fallback CSS hanya tampil jika tidak ada backgroundSrc */}
        <div className="ubl-fallback ubl-sky" />
        <div className="ubl-fallback ubl-stars" />
        <div className="ubl-fallback ubl-constellation ubl-constellation--a" />
        <div className="ubl-fallback ubl-constellation ubl-constellation--b" />
        <div className="ubl-fallback ubl-moon" />
        <div className="ubl-fallback ubl-cloud ubl-cloud--back" />
        <div className="ubl-fallback ubl-temple" />
        <div className="ubl-fallback ubl-cloud ubl-cloud--front" />
        <div className="ubl-fallback ubl-pillar ubl-pillar--left" />
        <div className="ubl-fallback ubl-pillar ubl-pillar--right" />
        <img
          className="ubl-fallback ubl-crystal ubl-crystal--left"
          src="/images/ui/temple-crystal.svg"
          alt=""
          draggable={false}
        />
        <img
          className="ubl-fallback ubl-crystal ubl-crystal--right"
          src="/images/ui/temple-crystal.svg"
          alt=""
          draggable={false}
        />
        <img
          className="ubl-fallback ubl-vine ubl-vine--left"
          src="/images/ui/temple-vine.svg"
          alt=""
          draggable={false}
        />
        <img
          className="ubl-fallback ubl-vine ubl-vine--right"
          src="/images/ui/temple-vine.svg"
          alt=""
          draggable={false}
        />
        <div className="ubl-fallback ubl-mist" />
        {/* Soft vignette agar UI tetap terbaca di atas ilustrasi */}
        <div className="ubl-scene-shade" />
      </div>

      <div className="ubl-content">
        {logoSrc ? (
          <img className="ubl-logo" src={logoSrc} alt="UIBrain" />
        ) : (
          <h1 className="ubl-title">UIBrain</h1>
        )}
        <div className="ubl-title-rule" aria-hidden="true">
          <span className="ubl-title-diamond" />
        </div>

        <div className="ubl-stage">
          {platformSrc ? (
            <img
              className="ubl-platform-art"
              src={platformSrc}
              alt=""
              aria-hidden="true"
              draggable={false}
              width={1024}
              height={341}
            />
          ) : (
            <div className="ubl-platform" aria-hidden="true">
              <div className="ubl-platform__rim" />
              <div className="ubl-rune" />
            </div>
          )}

          {mascotSrc ? (
            <img className="ubl-mascot" src={mascotSrc} alt="Maskot otak UIBrain" />
          ) : (
            <div className="ubl-mascot-placeholder">
              Maskot
              <br />
              UIBrain
            </div>
          )}
          <span className="ubl-spark ubl-spark--1" aria-hidden="true" />
          <span className="ubl-spark ubl-spark--2" aria-hidden="true" />
          <span className="ubl-spark ubl-spark--3" aria-hidden="true" />
        </div>

        <div className="ubl-loading">
          <h2 className="ubl-heading">
            <span aria-hidden="true">✦</span> MEMUAT PETUALANGAN <span aria-hidden="true">✦</span>
          </h2>
          <div
            className="ubl-progress-frame"
            role="progressbar"
            aria-label="Progres memuat permainan"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(value)}
          >
            <div className="ubl-progress-track">
              <div className="ubl-progress-fill" style={fillStyle} />
            </div>
          </div>
          <div className="ubl-status">
            <span className="ubl-status-text" role="status">
              {status}
            </span>
            <span className="ubl-percent">{Math.round(value)}%</span>
          </div>
        </div>
        <p className="ubl-tip">
          <span aria-hidden="true">✦</span> Ingat gambarnya, temukan pasangannya.{' '}
          <span aria-hidden="true">✦</span>
        </p>
      </div>
    </section>
  );
}
