import { Head, Link, router, usePage } from "@inertiajs/react";
import type { FormEvent } from "react";
import AdminLayout from "../../../components/AdminLayout";
import { formatDate, type Option, type SharedProps, type ThemeRecord } from "../../../types";

type IndexProps = {
  themes: ThemeRecord[];
  filters: { q: string; status: string };
  status_options: Option[];
};

export default function ThemeIndex({ themes, filters, status_options }: IndexProps) {
  const { permissions } = usePage<SharedProps>().props.auth;

  function onFilter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    router.get("/dashboard/themes/", {
      q: String(data.get("q") || ""),
      status: String(data.get("status") || ""),
    }, { preserveState: true, preserveScroll: true });
  }

  return (
    <AdminLayout
      title="Kelola Tema"
      lede="Tema yang dibuat di sini langsung muncul pada form unggah dan filter galeri."
      action={permissions.add_theme ? <Link className="button" href="/dashboard/themes/new/">Buat Tema</Link> : null}
    >
      <Head title="Kelola Tema" />
      <form className="filters panel" onSubmit={onFilter}>
        <div className="field">
          <label htmlFor="q">Cari nama tema</label>
          <input id="q" name="q" defaultValue={filters.q} />
        </div>
        <div className="field">
          <label htmlFor="status">Status</label>
          <select id="status" name="status" defaultValue={filters.status}>
            <option value="">Semua status</option>
            {status_options.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
        <button className="button-secondary" type="submit">Terapkan</button>
      </form>

      {themes.length === 0 ? (
        <section className="panel empty">
          <h2>Tidak ada tema</h2>
          <p>{filters.q || filters.status ? "Ubah pencarian atau filter." : "Mulai dengan membuat tema pertama."}</p>
          {permissions.add_theme && !filters.q && !filters.status ? (
            <Link className="button" href="/dashboard/themes/new/">Buat Tema</Link>
          ) : null}
        </section>
      ) : (
        <section className="panel table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nama</th>
                <th>Status</th>
                <th>Kartu</th>
                <th>Diperbarui</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {themes.map((theme) => (
                <tr key={theme.id}>
                  <td><Link href={`/dashboard/themes/${theme.slug}/`}>{theme.name}</Link></td>
                  <td><span className={`badge badge-${theme.status}`}>{theme.status_label}</span></td>
                  <td>{theme.card_count}</td>
                  <td>{formatDate(theme.updated_at)}</td>
                  <td>
                    {permissions.change_theme ? (
                      <Link href={`/dashboard/themes/${theme.slug}/edit/`}>Edit</Link>
                    ) : (
                      <span className="hint">Lihat saja</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </AdminLayout>
  );
}
