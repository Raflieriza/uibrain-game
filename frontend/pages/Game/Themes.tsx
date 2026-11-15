import { Link } from "@inertiajs/react";
import GameShell from "../../components/game/GameShell";
import "../../styles/game.css";

type ThemeChoice = {
  name: string;
  slug: string;
  description: string;
  status: string;
  playable_count: number;
  required: number;
  selectable: boolean;
  reason: string;
};

type ThemesProps = {
  level: string;
  themes: ThemeChoice[];
  notice: string;
};

export default function Themes({ level, themes, notice }: ThemesProps) {
  return (
    <GameShell scene="portal">
      <main className="myth-panel">
        <p className="crumb">
          <Link href={`/bermain/?level=${level}`}>Ganti tingkat kesulitan</Link>
        </p>
        <h1>Pilih Tema</h1>
        <p className="lede">Tingkat {level}. Tema baru yang dipublikasikan akan muncul di daftar ini.</p>
        {notice ? <p className="banner" role="status">{notice}</p> : null}
        {themes.length === 0 ? (
          <section className="myth-card">
            <h2>Belum ada tema</h2>
            <p>Tim Creative masih menyiapkan tema. Tema draf tidak ditampilkan.</p>
          </section>
        ) : (
          <div className="choice-grid">
            {themes.map((theme) => (
              <article key={theme.slug} className="choice-card theme-choice">
                <span className="choice-kicker">{theme.status === "coming_soon" ? "Terkunci" : "Tema"}</span>
                <h2>{theme.name}</h2>
                {theme.description ? <p>{theme.description}</p> : null}
                <p className="reason">{theme.reason}</p>
                {theme.selectable ? (
                  <Link className="pixel-button" href={`/bermain/${theme.slug}/?level=${level}`}>Mainkan tema ini</Link>
                ) : (
                  <button className="pixel-button" type="button" disabled>Terkunci</button>
                )}
              </article>
            ))}
          </div>
        )}
      </main>
    </GameShell>
  );
}
