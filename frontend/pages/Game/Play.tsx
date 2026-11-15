import { Link, router } from "@inertiajs/react";
import { useEffect, useRef, useState } from "react";
import GameShell from "../../components/game/GameShell";
import { formatDuration, formatDurationWords, usePlaySession } from "../../components/game/usePlaySession";
import type { MemoryCard } from "../../game/memory";
import "../../styles/game.css";

type PlayCard = MemoryCard & {
  pixelUrl: string;
  realUrl: string;
};

type Board = {
  sessionId: string;
  level: string;
  columns: number;
  rows: number;
  pairs: number;
  theme: { name: string; slug: string; description: string };
  cards: PlayCard[];
};

type PlayProps = {
  board: {
    session_id: string;
    level: string;
    columns: number;
    rows: number;
    pairs: number;
    theme: Board["theme"];
    cards: Array<{
      position_id: string;
      pair_id: number;
      name: string;
      description: string;
      pixel_url: string;
      real_url: string;
    }>;
  };
};

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function PlaySession({ board }: { board: Board }) {
  const session = usePlaySession(board.cards, board.sessionId);
  const resumeRef = useRef<HTMLButtonElement>(null);
  const [confirm, setConfirm] = useState<"restart" | "exit" | null>(null);
  const [reduced, setReduced] = useState(false);
  const [againPending, setAgainPending] = useState(false);

  useEffect(() => {
    setReduced(prefersReducedMotion());
  }, []);

  useEffect(() => {
    if (session.phase === "pause") resumeRef.current?.focus();
  }, [session.phase]);

  const againUrl = `/bermain/${board.theme.slug}/lagi/?level=${board.level}`;
  const revealedFailed = session.revealPositionId ? Boolean(session.realFailed[session.revealPositionId]) : false;

  function playAgain() {
    if (againPending) return;
    setAgainPending(true);
    router.post(againUrl);
  }

  return (
    <GameShell scene={session.phase === "results" ? "victory" : "none"}>
      <main className="myth-panel play-panel">
        <div className="play-top">
          <div>
            <p className="crumb">{board.theme.name} · {board.level}</p>
            <h1>{session.phase === "results" ? "Hasil permainan" : board.theme.name}</h1>
          </div>
          <div className="stat-row">
            <p><span>Durasi</span><strong>{formatDuration(session.elapsedMs)}</strong></p>
            <p><span>Percobaan</span><strong>{session.attempts}</strong></p>
            <p><span>Pasangan</span><strong>{session.found} dari {board.pairs}</strong></p>
          </div>
        </div>
        <p className="play-status" role="status">
          {session.phase === "pause" ? "Jeda. Waktu dan kartu yang terbuka tetap di sesi ini." : session.status}
        </p>

        {session.phase === "results" ? (
          <section className="myth-card result-card" aria-labelledby="hasil-judul">
            <h2 id="hasil-judul">Semua pasangan ditemukan</h2>
            <dl className="result-list">
              <div><dt>Tema</dt><dd>{board.theme.name}</dd></div>
              <div><dt>Tingkat</dt><dd>{board.level}</dd></div>
              <div><dt>Durasi</dt><dd>{formatDurationWords(session.elapsedMs)}</dd></div>
              <div><dt>Percobaan</dt><dd>{session.attempts}</dd></div>
              <div><dt>Pasangan</dt><dd>{board.pairs}</dd></div>
            </dl>
            <div className="myth-actions">
              <button className="pixel-button" type="button" onClick={playAgain} disabled={againPending}>
                {againPending ? "Menyiapkan…" : "Main Lagi"}
              </button>
              <Link className="pixel-button pixel-button-quiet" href={`/bermain/?level=${board.level}`}>Ganti Tantangan</Link>
              <Link className="pixel-button pixel-button-quiet" href="/">Menu Utama</Link>
            </div>
          </section>
        ) : (
          <div className="play-layout">
            <div className="board-wrap">
              <div
                className="board"
                data-columns={board.columns}
                data-rows={board.rows}
                data-level={board.level}
              >
                {board.cards.map((card, index) => {
                  const face = session.faces[index];
                  const up = face === "up" || face === "matched";
                  const showReal = Boolean(session.realReveal[index] && !session.realFailed[card.positionId]);
                  const label = face === "down"
                    ? "Kartu tertutup"
                    : face === "matched"
                      ? `Cocok. ${card.name}`
                      : card.name;
                  return (
                    <button
                      key={card.positionId}
                      type="button"
                      className={`play-card${up ? " is-up" : ""}${face === "matched" ? " is-matched" : ""}${session.status === "Belum cocok" && face === "up" ? " is-wrong" : ""}`}
                      aria-label={label}
                      aria-disabled={face !== "down" || session.locked || session.phase !== "play"}
                      onClick={() => session.openCard(index)}
                    >
                      <span className={`play-card-inner${reduced ? " is-reduced" : ""}`}>
                        <span className="face face-down" aria-hidden="true">
                          <span className="rune-mark">UB</span>
                        </span>
                        <span className="face face-up" aria-hidden={face === "down"}>
                          {up ? (
                            <img
                              className={showReal ? "card-photo" : "card-photo is-pixel"}
                              src={showReal ? card.realUrl : card.pixelUrl}
                              alt=""
                              onError={() => {
                                if (showReal) session.markRealFailed(card.positionId);
                              }}
                            />
                          ) : null}
                          {showReal && !reduced ? <span className="reveal-sweep" aria-hidden="true" /> : null}
                          {up ? <span className="card-name">{card.name}</span> : null}
                          {face === "matched" ? <span className="match-flag">Cocok</span> : null}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
              {session.phase === "pause" ? (
                <div className="pause-layer" role="dialog" aria-modal="true" aria-labelledby="jeda-judul">
                  <h2 id="jeda-judul">Jeda</h2>
                  <p>Timer berhenti. Kartu yang belum ditutup tetap terbuka sampai kamu melanjutkan.</p>
                  <button ref={resumeRef} className="pixel-button" type="button" onClick={session.resume}>Lanjutkan</button>
                </div>
              ) : null}
            </div>
            <aside className="myth-card info-panel">
              <h2>Pasangan</h2>
              <div aria-live="polite">
              {session.info ? (
                <>
                  <p className="info-name">{session.info.name}</p>
                  <p>{session.info.description || "Belum ada deskripsi untuk pasangan ini."}</p>
                  {revealedFailed ? <p>Foto asli tidak dapat dimuat. Gambar pixel tetap ditampilkan dan statusnya tetap cocok.</p> : null}
                </>
              ) : (
                <p>Cocokkan dua kartu untuk melihat nama dan deskripsi di sini.</p>
              )}
              </div>
              <div className="myth-actions myth-actions-stack">
                <button className="pixel-button" type="button" onClick={session.pause} disabled={session.phase !== "play"}>Jeda</button>
                <button className="pixel-button pixel-button-quiet" type="button" onClick={() => setConfirm("restart")}>Ulangi sesi</button>
                <button className="pixel-button pixel-button-quiet" type="button" onClick={() => setConfirm("exit")}>Keluar</button>
              </div>
            </aside>
          </div>
        )}

        {confirm ? (
          <div className="confirm-layer" role="dialog" aria-modal="true" aria-labelledby="konfirmasi-judul">
            <div className="myth-card">
              <h2 id="konfirmasi-judul">{confirm === "restart" ? "Ulangi sesi ini?" : "Keluar dari permainan?"}</h2>
              <p>
                {confirm === "restart"
                  ? "Susunan kartu diacak ulang dengan tema dan tingkat yang sama."
                  : "Progres di layar ini berhenti. Kamu kembali ke menu utama."}
              </p>
              <div className="myth-actions">
                <button className="pixel-button pixel-button-quiet" type="button" onClick={() => setConfirm(null)} autoFocus>Batal</button>
                {confirm === "restart" ? (
                  <button className="pixel-button" type="button" onClick={playAgain} disabled={againPending}>Ya, ulangi</button>
                ) : (
                  <Link className="pixel-button" href="/">Ya, keluar</Link>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </main>
    </GameShell>
  );
}

export default function Play({ board }: PlayProps) {
  const sessionBoard: Board = {
    sessionId: board.session_id,
    level: board.level,
    columns: board.columns,
    rows: board.rows,
    pairs: board.pairs,
    theme: board.theme,
    cards: board.cards.map((card) => ({
      positionId: card.position_id,
      pairId: card.pair_id,
      name: card.name,
      description: card.description,
      pixelUrl: card.pixel_url,
      realUrl: card.real_url,
    })),
  };
  return <PlaySession key={sessionBoard.sessionId} board={sessionBoard} />;
}
