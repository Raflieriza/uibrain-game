import { Head, useForm } from "@inertiajs/react";
import { useEffect } from "react";
import AdminLayout from "../../../components/AdminLayout";
import { errorText, type Option, type ThemeRecord } from "../../../types";

type FormProps = {
  mode: "create" | "edit";
  theme: ThemeRecord | null;
  status_options: Option[];
  errors?: Record<string, string>;
  values: { name: string; description: string; status: string };
};

export default function ThemeForm({ mode, theme, status_options, errors = {}, values }: FormProps) {
  const form = useForm(values);
  const nameError = errors.name || errorText(form.errors, "name");
  const descriptionError = errors.description || errorText(form.errors, "description");
  const statusError = errors.status || errorText(form.errors, "status");
  const formError = errors.form || errorText(form.errors, "form");

  useEffect(() => {
    const id = nameError ? "name" : statusError ? "status" : "";
    if (id) document.getElementById(id)?.focus();
  }, [nameError, statusError]);

  return (
    <AdminLayout
      title={mode === "create" ? "Buat Tema" : "Edit Tema"}
      lede={mode === "create" ? "Slug dibuat otomatis dari nama." : "Slug tetap sama meskipun nama diubah."}
    >
      <Head title={mode === "create" ? "Buat Tema" : "Edit Tema"} />
      <form
        className="panel"
        onSubmit={(event) => {
          event.preventDefault();
          if (form.processing) return;
          const url = mode === "create" ? "/dashboard/themes/new/" : `/dashboard/themes/${theme?.slug}/edit/`;
          form.post(url);
        }}
      >
        {formError ? <p className="form-error" role="alert">{formError}</p> : null}
        {theme ? <p className="hint">Slug: {theme.slug}</p> : null}
        <div className="field">
          <label htmlFor="name">Nama tema</label>
          <input
            id="name"
            value={form.data.name}
            onChange={(event) => form.setData("name", event.target.value)}
            aria-invalid={nameError ? true : undefined}
            aria-describedby="name-hint name-error"
            required
            maxLength={100}
          />
          <p id="name-hint" className="hint">Nama ini tampil di galeri dan form unggah.</p>
          {nameError ? <p id="name-error" className="error" role="alert">{nameError}</p> : null}
        </div>
        <div className="field">
          <label htmlFor="description">Deskripsi</label>
          <textarea
            id="description"
            value={form.data.description}
            onChange={(event) => form.setData("description", event.target.value)}
            aria-invalid={descriptionError ? true : undefined}
            aria-describedby={descriptionError ? "description-error" : undefined}
          />
          {descriptionError ? <p id="description-error" className="error" role="alert">{descriptionError}</p> : null}
        </div>
        <div className="field">
          <label htmlFor="status">Status publikasi</label>
          <select
            id="status"
            value={form.data.status}
            onChange={(event) => form.setData("status", event.target.value)}
            aria-invalid={statusError ? true : undefined}
            aria-describedby="status-hint status-error"
          >
            {status_options.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
          <p id="status-hint" className="hint">Status ini terpisah dari kesiapan level Easy, Medium, dan Hard.</p>
          {statusError ? <p id="status-error" className="error" role="alert">{statusError}</p> : null}
        </div>
        <button className="button" type="submit" disabled={form.processing}>
          {form.processing ? "Menyimpan…" : "Simpan tema"}
        </button>
      </form>
    </AdminLayout>
  );
}
