import { Head, Link, router, usePage } from "@inertiajs/react";
import type { FormEvent } from "react";
import AdminLayout from "../../../components/AdminLayout";
import {
  type CardRecord,
  type Option,
  type SharedProps,
  type ThemeOption,
} from "../../../types";

type IndexProps = {
  cards: CardRecord[];
  themes: ThemeOption[];
  filters: { q: string; theme: string; status: string };
  status_options: Option[];
  pagination: {
    page: number;
    pages: number;
    total: number;
    has_previous: boolean;
    has_next: boolean;
    previous_page: number | null;
    next_page: number | null;
  };
};

export default function CardIndex({ cards, themes, filters, status_options, pagination }: IndexProps) {
  const { permissions } = usePage<SharedProps>().props.auth;

  function onFilter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    router.get("/dashboard/cards/", {
      q: String(data.get("q") || ""),
      theme: String(data.get("theme") || ""),
      status: String(data.get("status") || ""),
    }, { preserveState: true, preserveScroll: true });
  }

  function hrefFor(page: number) {
    const params = new URLSearchParams();
    if (filters.q) params.set("q", filters.q);
    if (filters.theme) params.set("theme", filters.theme);
    if (filters.status) params.set("status", filters.status);
    if (page > 1) params.set("page", String(page));
    const query = params.toString();
    return query ? `/dashboard/cards/?${query}` : "/dashboard/cards/";
  }

  return (
    <AdminLayout
      title="Galeri Kartu"
      lede="Setiap kartu menyimpan gambar pixel dan foto asli pada baris yang sama."
      action={permissions.add_cardimage ? <Link className="button" href="/dashboard/cards/new/">Unggah Kartu</Link> : null}
    >
      <Head title="Galeri Kartu" />
      <form className="filters panel" onSubmit={onFilter}>
        <div className="field">
          <label htmlFor="q">Cari nama kartu</label>
          <input id="q" name="q" defaultValue={filters.q} />
        </div>
        <div className="field">
          <label htmlFor="theme">Tema</label>
          <select id="theme" name="theme" defaultValue={filters.theme}>
            <option value="">Semua tema</option>
            {themes.map((theme) => (
              <option key={theme.id} value={theme.slug}>{theme.name}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="status">Status</label>
          <select id="status" name="status" defaultValue={filters.status}>
            {status_options.map((option) => (
              <option key={option.value || "all"} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
        <button className="button-secondary" type="submit">Terapkan</button>
      </form>

      {cards.length === 0 ? (
        <section className="panel empty">
          <h2>Tidak ada kartu</h2>
          <p>
            {themes.length === 0
              ? "Buat tema terlebih dahulu, lalu unggah dua gambar untuk setiap kartu."
              : "Ubah filter atau unggah kartu baru."}
          </p>
          {themes.length === 0 && permissions.add_theme ? (
            <Link className="button" href="/dashboard/themes/new/">Buat Tema</Link>
          ) : null}
          {themes.length > 0 && permissions.add_cardimage ? (
            <Link className="button" href="/dashboard/cards/new/">Unggah Kartu</Link>
          ) : null}
        </section>
      ) : (
        <>
          <section className="grid">
            {cards.map((card) => (
              <Link key={card.id} className="tile" href={`/dashboard/cards/${card.id}/`}>
                {card.pixel_image_url ? (
                  <img className="thumb" src={card.pixel_image_url} alt={`Gambar pixel ${card.name}`} />
                ) : (
                  <div className="thumb placeholder">Belum ada gambar pixel</div>
                )}
                <div>
                  <h3>{card.name}</h3>
                  <div className="badges">
                    <span className="badge">{card.theme.name}</span>
                    <span className={`badge ${card.is_active ? "badge-active" : ""}`}>{card.status_label}</span>
                    <span className={`badge ${card.is_complete ? "badge-active" : "badge-warn"}`}>{card.completeness_label}</span>
                  </div>
                </div>
              </Link>
            ))}
          </section>
          <div className="pager">
            <p className="hint">Halaman {pagination.page} dari {pagination.pages}. {pagination.total} kartu.</p>
            <div className="actions">
              {pagination.has_previous && pagination.previous_page ? (
                <Link className="button-secondary" href={hrefFor(pagination.previous_page)}>Sebelumnya</Link>
              ) : null}
              {pagination.has_next && pagination.next_page ? (
                <Link className="button-secondary" href={hrefFor(pagination.next_page)}>Berikutnya</Link>
              ) : null}
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
}
