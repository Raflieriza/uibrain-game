import { Head, Link, router, usePage } from "@inertiajs/react";
import AdminLayout from "../../../components/AdminLayout";
import type { CardRecord, SharedProps } from "../../../types";

type ShowProps = { card: CardRecord };

export default function CardShow({ card }: ShowProps) {
  const { permissions } = usePage<SharedProps>().props.auth;

  return (
    <AdminLayout
      title={card.name}
      lede={card.description || "Belum ada deskripsi."}
      action={
        <>
          {permissions.change_cardimage ? (
            <Link className="button" href={`/dashboard/cards/${card.id}/edit/`}>Edit kartu</Link>
          ) : null}
          {permissions.change_cardimage ? (
            <button
              className="button-secondary"
              type="button"
              onClick={() => router.post(`/dashboard/cards/${card.id}/toggle/`, { next: `/dashboard/cards/${card.id}/` })}
            >
              {card.is_active ? "Nonaktifkan" : "Aktifkan"}
            </button>
          ) : null}
          <Link className="button-ghost" href={`/dashboard/themes/${card.theme.slug}/`}>Lihat tema</Link>
        </>
      }
    >
      <Head title={card.name} />
      <section className="panel">
        <div className="badges">
          <span className="badge">{card.theme.name}</span>
          <span className={`badge ${card.is_active ? "badge-active" : ""}`}>{card.status_label}</span>
          <span className={`badge ${card.is_complete ? "badge-active" : "badge-warn"}`}>{card.completeness_label}</span>
        </div>
        {!card.is_complete ? (
          <p className="hint" role="status">Kartu ini belum bisa diaktifkan sampai gambar pixel dan foto asli keduanya tersedia.</p>
        ) : null}
      </section>
      <section className="pair">
        <figure className="panel">
          {card.pixel_image_url ? (
            <img src={card.pixel_image_url} alt={`Gambar pixel 12-bit ${card.name}`} />
          ) : (
            <div className="thumb placeholder">Gambar pixel belum diunggah</div>
          )}
          <figcaption>Gambar Pixel 12-bit</figcaption>
        </figure>
        <figure className="panel">
          {card.real_image_url ? (
            <img src={card.real_image_url} alt={`Foto asli ${card.name}`} />
          ) : (
            <div className="thumb placeholder">Foto asli belum diunggah</div>
          )}
          <figcaption>Foto Asli</figcaption>
        </figure>
      </section>
    </AdminLayout>
  );
}
