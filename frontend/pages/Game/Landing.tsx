import { Link } from "@inertiajs/react";
import GameShell from "../../components/game/GameShell";
import "../../styles/game.css";

const steps = [
  "Pilih tingkat Easy, Medium, atau Hard, lalu pilih tema yang sudah siap.",
  "Semua kartu tertutup. Buka dua kartu untuk melihat gambar pixel dan namanya.",
  "Pasangan yang cocok tetap terbuka. Kartu kedua menampilkan foto asli.",
  "Temukan semua pasangan. Durasi dan jumlah percobaan dihitung sampai selesai.",
];

export default function Landing() {
  return (
    <GameShell scene="relic">
      <main className="myth-panel myth-narrow">
        <p className="pixel-logo">UIBrain</p>
        <h1>Temukan Pasangannya, Kenali Kampusmu.</h1>
        <div className="myth-actions">
          <Link className="pixel-button" href="/bermain/">Mulai Bermain</Link>
          <Link className="pixel-button pixel-button-quiet" href="/dashboard/">Area Creative</Link>
        </div>
        <section className="myth-card" aria-labelledby="cara-bermain">
          <h2 id="cara-bermain">Cara Bermain</h2>
          <ol className="step-list">
            {steps.map((step) => <li key={step}>{step}</li>)}
          </ol>
        </section>
      </main>
    </GameShell>
  );
}
