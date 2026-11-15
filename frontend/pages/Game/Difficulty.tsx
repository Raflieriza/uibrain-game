import { Link } from "@inertiajs/react";
import GameShell from "../../components/game/GameShell";
import "../../styles/game.css";

type LevelChoice = {
  name: string;
  pairs: number;
  cards: number;
  columns: number;
  rows: number;
  grid: string;
};

type DifficultyProps = {
  levels: LevelChoice[];
  selected: string;
};

export default function Difficulty({ levels, selected }: DifficultyProps) {
  return (
    <GameShell scene="none">
      <main className="myth-panel">
        <p className="crumb"><Link href="/">Menu Utama</Link></p>
        <h1>Pilih Tingkat Kesulitan</h1>
        <p className="lede">
          {selected ? `Pilihan saat ini: ${selected}. Kamu bisa menggantinya.` : "Pilih satu tingkat untuk melihat tema yang siap dimainkan."}
        </p>
        <div className="choice-grid">
          {levels.map((level) => {
            const active = level.name === selected;
            return (
              <Link
                key={level.name}
                className={active ? "choice-card is-selected" : "choice-card"}
                href={`/bermain/tema/?level=${level.name}`}
                aria-current={active ? "true" : undefined}
              >
                <span className="choice-kicker">{active ? "Terpilih" : "Tingkat"}</span>
                <strong>{level.name}</strong>
                <span>{level.pairs} pasangan · {level.cards} kartu</span>
                <span>Grid desktop {level.grid}</span>
              </Link>
            );
          })}
        </div>
      </main>
    </GameShell>
  );
}
