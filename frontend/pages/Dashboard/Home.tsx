import { Head, Link, usePage } from "@inertiajs/react";
import AdminLayout from "../../components/AdminLayout";
import { formatDate, type CardRecord, type SharedProps, type ThemeRecord } from "../../types";

type HomeProps = {
  summary: {
    theme_count: number;
    card_count: number;
    active_card_count: number;
    incomplete_card_count: number;
  };
  themes: ThemeRecord[];
  recent_cards: CardRecord[];
};

export default function Home({ summary, themes, recent_cards }: HomeProps) {
  const { permissions } = usePage<SharedProps>().props.auth;
  const action = (
    <>
      {permissions.add_cardimage ? <Link className="button" href="/dashboard/cards/new/">Unggah Kartu</Link> : null}
      {permissions.add_theme ? <Link className="button-secondary" href="/dashboard/themes/new/">Buat Tema</Link> : null}
    </>
  );

  return (
    <AdminLayout
      title="Dashboard"
      lede="Ringkasan aset visual untuk permainan pasangan kartu."
      action={action}
    >
      <Head title="Dashboard" />
      <section className="stats" aria-label="Ringkasan">
        <article className="stat"><span>Total tema</span><strong>{summary.theme_count}</strong></article>
        <article className="stat"><span>Total kartu</span><strong>{summary.card_count}</strong></article>
        <article className="stat"><span>Kartu aktif</span><strong>{summary.active_card_count}</strong></article>
        <article className="stat"><span>Gambar belum lengkap</span><strong>{summary.incomplete_card_count}</strong></article>
      </section>

      {themes.length === 0 ? (
        <section className="panel empty">
          <h2>Belum ada tema</h2>
          <p>Buat tema dulu. Kartu baru akan memakai tema yang tersimpan di database.</p>
          {permissions.add_theme ? <Link className="button" href="/dashboard/themes/new/">Buat Tema</Link> : null}
        </section>
      ) : (
        <section className="panel">
          <h2>Kesiapan level</h2>
          <p className="hint">Dihitung dari kartu aktif yang gambar pixel dan foto aslinya sudah lengkap. Status publikasi tema terpisah.</p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tema</th>
                  <th>Publikasi</th>
                  <th>Kartu siap</th>
                  <th>Level</th>
                </tr>
              </thead>
              <tbody>
                {themes.map((theme) => (
                  <tr key={theme.id}>
                    <td><Link href={`/dashboard/themes/${theme.slug}/`}>{theme.name}</Link></td>
                    <td><span className={`badge badge-${theme.status}`}>{theme.status_label}</span></td>
                    <td>{theme.active_complete_count}</td>
                    <td>
                      <div className="levels">
                        {theme.levels.map((level) => (
                          <span key={level.name} className={`badge ${level.ready ? "level-ready" : "level-waiting"}`}>
                            {level.name} {level.required}: {level.label}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="panel">
        <h2>Upload terbaru</h2>
        {recent_cards.length === 0 ? (
          <div className="empty">
            <p>Belum ada kartu. Unggah gambar pixel dan foto asli untuk kartu pertama.</p>
            {permissions.add_cardimage && themes.length > 0 ? (
              <Link className="button" href="/dashboard/cards/new/">Unggah Kartu</Link>
            ) : null}
          </div>
        ) : (
          <div className="grid">
            {recent_cards.map((card) => (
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
                  </div>
                  <p className="hint">{formatDate(card.created_at)}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </AdminLayout>
  );
}
