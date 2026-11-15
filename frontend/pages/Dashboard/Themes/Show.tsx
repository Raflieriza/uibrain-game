import { Head, Link, router, usePage } from "@inertiajs/react";
import { useRef } from "react";
import AdminLayout from "../../../components/AdminLayout";
import { formatDate, type CardRecord, type SharedProps, type ThemeRecord } from "../../../types";

type ShowProps = {
  theme: ThemeRecord;
  cards: CardRecord[];
};

export default function ThemeShow({ theme, cards }: ShowProps) {
  const { permissions } = usePage<SharedProps>().props.auth;
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <AdminLayout
      title={theme.name}
      lede={theme.description || "Belum ada deskripsi."}
      action={
        <>
          {permissions.add_cardimage ? (
            <Link className="button" href={`/dashboard/cards/new/?theme=${theme.slug}`}>
              Unggah Kartu ke Tema Ini
            </Link>
          ) : null}
          {permissions.change_theme ? (
            <Link className="button-secondary" href={`/dashboard/themes/${theme.slug}/edit/`}>Edit tema</Link>
          ) : null}
          {permissions.delete_theme ? (
            <button className="button-danger" type="button" onClick={() => dialogRef.current?.showModal()}>
              Hapus tema
            </button>
          ) : null}
        </>
      }
    >
      <Head title={theme.name} />
      <section className="panel">
        <div className="badges">
          <span className={`badge badge-${theme.status}`}>Publikasi: {theme.status_label}</span>
          <span className="badge">{theme.card_count} kartu</span>
          <span className="badge">{theme.active_complete_count} siap dimainkan</span>
        </div>
        <p className="hint">Diperbarui {formatDate(theme.updated_at)}. Slug: {theme.slug}</p>
        <div className="levels">
          {theme.levels.map((level) => (
            <span key={level.name} className={`badge ${level.ready ? "level-ready" : "level-waiting"}`}>
              {level.name} {level.required}: {level.label}
            </span>
          ))}
        </div>
      </section>

      {cards.length === 0 ? (
        <section className="panel empty">
          <h2>Tema ini belum punya kartu</h2>
          <p>Unggah gambar pixel 12-bit dan foto asli untuk kartu pertama di tema ini.</p>
          {permissions.add_cardimage ? (
            <Link className="button" href={`/dashboard/cards/new/?theme=${theme.slug}`}>Unggah Kartu ke Tema Ini</Link>
          ) : null}
        </section>
      ) : (
        <section className="grid">
          {cards.map((card) => (
            <article key={card.id} className="tile">
              <Link href={`/dashboard/cards/${card.id}/`}>
                {card.pixel_image_url ? (
                  <img className="thumb" src={card.pixel_image_url} alt={`Gambar pixel ${card.name}`} />
                ) : (
                  <div className="thumb placeholder">Belum ada gambar pixel</div>
                )}
              </Link>
              <div>
                <h3><Link href={`/dashboard/cards/${card.id}/`}>{card.name}</Link></h3>
                <div className="badges">
                  <span className={`badge ${card.is_active ? "badge-active" : ""}`}>{card.status_label}</span>
                  <span className={`badge ${card.is_complete ? "badge-active" : "badge-warn"}`}>{card.completeness_label}</span>
                </div>
                {permissions.change_cardimage ? (
                  <div className="actions">
                    <Link className="button-ghost" href={`/dashboard/cards/${card.id}/edit/`}>Edit</Link>
                    <button
                      className="button-ghost"
                      type="button"
                      onClick={() => router.post(`/dashboard/cards/${card.id}/toggle/`, { next: `/dashboard/themes/${theme.slug}/` })}
                    >
                      {card.is_active ? "Nonaktifkan" : "Aktifkan"}
                    </button>
                  </div>
                ) : null}
              </div>
            </article>
          ))}
        </section>
      )}

      <dialog ref={dialogRef} aria-labelledby="hapus-judul">
        <h2 id="hapus-judul">Hapus tema {theme.name}?</h2>
        <p>
          Tema yang masih memiliki kartu tidak bisa dihapus. Jika tema ini kosong, penghapusan tidak bisa dibatalkan.
        </p>
        <div className="dialog-actions">
          <button className="button-secondary" type="button" autoFocus onClick={() => dialogRef.current?.close()}>
            Batal
          </button>
          <button
            className="button-danger"
            type="button"
            onClick={() => {
              dialogRef.current?.close();
              router.post(`/dashboard/themes/${theme.slug}/delete/`);
            }}
          >
            Hapus tema
          </button>
        </div>
      </dialog>
    </AdminLayout>
  );
}
