import { Head, Link, useForm, usePage } from "@inertiajs/react";
import { useEffect, useRef, useState } from "react";
import AdminLayout from "../../../components/AdminLayout";
import { errorText, type CardRecord, type SharedProps, type ThemeOption } from "../../../types";

type FormProps = {
  mode: "create" | "edit";
  card: CardRecord | null;
  themes: ThemeOption[];
  upload: { max_megabytes: number; formats: string };
  errors?: Record<string, string>;
  values: { name: string; theme: string; description: string; is_active: boolean };
};

export default function CardForm({ mode, card, themes, upload, errors = {}, values }: FormProps) {
  const { permissions } = usePage<SharedProps>().props.auth;
  const form = useForm({
    ...values,
    theme: values.theme,
    pixel_image: null as File | null,
    real_image: null as File | null,
  });
  const [pixelPreview, setPixelPreview] = useState(card?.pixel_image_url ?? "");
  const [realPreview, setRealPreview] = useState(card?.real_image_url ?? "");
  const previewRef = useRef({ pixel: pixelPreview, real: realPreview });
  previewRef.current = { pixel: pixelPreview, real: realPreview };
  const bothSelected = Boolean(pixelPreview && realPreview);
  const nameError = errors.name || errorText(form.errors, "name");
  const themeError = errors.theme || errorText(form.errors, "theme");
  const descriptionError = errors.description || errorText(form.errors, "description");
  const pixelError = errors.pixel_image || errorText(form.errors, "pixel_image");
  const realError = errors.real_image || errorText(form.errors, "real_image");
  const activeError = errors.is_active || errorText(form.errors, "is_active");
  const formError = errors.form || errorText(form.errors, "form");

  useEffect(() => {
    const id = nameError ? "name" : themeError ? "theme" : pixelError ? "pixel_image" : realError ? "real_image" : "";
    if (id) document.getElementById(id)?.focus();
  }, [nameError, themeError, pixelError, realError]);

  useEffect(() => () => {
    const current = previewRef.current;
    if (current.pixel.startsWith("blob:")) URL.revokeObjectURL(current.pixel);
    if (current.real.startsWith("blob:")) URL.revokeObjectURL(current.real);
  }, []);

  function choose(kind: "pixel_image" | "real_image", file: File | null) {
    form.setData(kind, file);
    const setPreview = kind === "pixel_image" ? setPixelPreview : setRealPreview;
    const fallback = kind === "pixel_image" ? card?.pixel_image_url ?? "" : card?.real_image_url ?? "";
    setPreview((current) => {
      if (current.startsWith("blob:")) URL.revokeObjectURL(current);
      return file ? URL.createObjectURL(file) : fallback;
    });
  }

  return (
    <AdminLayout
      title={mode === "create" ? "Unggah Kartu" : "Edit Kartu"}
      lede="Satu kartu menyimpan dua versi dari subjek yang sama."
    >
      <Head title={mode === "create" ? "Unggah Kartu" : "Edit Kartu"} />
      {themes.length === 0 ? (
        <section className="panel empty">
          <h2>Belum ada tema</h2>
          <p>Buat tema sebelum mengunggah kartu. Tema baru akan muncul di pilihan ini.</p>
          {permissions.add_theme ? <Link className="button" href="/dashboard/themes/new/">Buat Tema</Link> : null}
        </section>
      ) : (
        <form
          className="panel"
          onSubmit={(event) => {
            event.preventDefault();
            if (form.processing) return;
            form.transform((data) => {
              const payload: Record<string, unknown> = {
                name: data.name,
                theme: data.theme,
                description: data.description,
                is_active: data.is_active ? "true" : "false",
              };
              if (data.pixel_image) payload.pixel_image = data.pixel_image;
              if (data.real_image) payload.real_image = data.real_image;
              return payload;
            });
            const url = mode === "create" ? "/dashboard/cards/new/" : `/dashboard/cards/${card?.id}/edit/`;
            form.post(url, { forceFormData: true, preserveScroll: true });
          }}
        >
          {formError ? <p className="form-error" role="alert">{formError}</p> : null}
          <div className="field">
            <label htmlFor="name">Nama kartu</label>
            <input
              id="name"
              value={form.data.name}
              onChange={(event) => form.setData("name", event.target.value)}
              aria-invalid={nameError ? true : undefined}
              aria-describedby={nameError ? "name-error" : undefined}
              required
              maxLength={150}
            />
            {nameError ? <p id="name-error" className="error" role="alert">{nameError}</p> : null}
          </div>
          <div className="field">
            <label htmlFor="theme">Tema</label>
            <select
              id="theme"
              value={form.data.theme}
              onChange={(event) => form.setData("theme", event.target.value)}
              aria-invalid={themeError ? true : undefined}
              aria-describedby="theme-hint theme-error"
              required
            >
              <option value="">Pilih tema</option>
              {themes.map((theme) => (
                <option key={theme.id} value={String(theme.id)}>{theme.name}</option>
              ))}
            </select>
            <p id="theme-hint" className="hint">Daftar ini dibaca dari database.</p>
            {themeError ? <p id="theme-error" className="error" role="alert">{themeError}</p> : null}
          </div>
          <div className="field">
            <label htmlFor="description">Deskripsi</label>
            <textarea
              id="description"
              value={form.data.description}
              onChange={(event) => form.setData("description", event.target.value)}
              aria-invalid={descriptionError ? true : undefined}
              aria-describedby="description-hint description-error"
            />
            <p id="description-hint" className="hint">Informasi ini bisa ditampilkan setelah pemain menemukan pasangan.</p>
            {descriptionError ? <p id="description-error" className="error" role="alert">{descriptionError}</p> : null}
          </div>

          <div className="pair">
            <UploadField
              id="pixel_image"
              label="Gambar Pixel 12-bit"
              hint={`${upload.formats}. Maksimal ${upload.max_megabytes} MB. Label 12-bit merujuk pada gaya visual, bukan kedalaman bit file.`}
              error={pixelError}
              preview={pixelPreview}
              alt={form.data.name ? `Pratinjau pixel ${form.data.name}` : "Pratinjau gambar pixel"}
              replaceLabel={card?.pixel_image_url ? "Ganti gambar pixel" : "Pilih gambar pixel"}
              onFile={(file) => choose("pixel_image", file)}
            />
            <UploadField
              id="real_image"
              label="Foto Asli"
              hint={`${upload.formats}. Maksimal ${upload.max_megabytes} MB.`}
              error={realError}
              preview={realPreview}
              alt={form.data.name ? `Pratinjau foto asli ${form.data.name}` : "Pratinjau foto asli"}
              replaceLabel={card?.real_image_url ? "Ganti foto asli" : "Pilih foto asli"}
              onFile={(file) => choose("real_image", file)}
            />
          </div>

          <div className="field">
            <label htmlFor="is_active">
              <input
                id="is_active"
                type="checkbox"
                checked={form.data.is_active}
                disabled={!bothSelected}
                onChange={(event) => form.setData("is_active", event.target.checked)}
                aria-describedby="active-hint active-error"
              />{" "}
              Aktifkan kartu
            </label>
            <p id="active-hint" className="hint">
              {bothSelected
                ? "Kartu aktif bisa dipakai gameplay jika temanya juga berstatus aktif."
                : "Aktifkan baru tersedia setelah kedua gambar ada."}
            </p>
            {activeError ? <p id="active-error" className="error" role="alert">{activeError}</p> : null}
          </div>

          {form.progress ? (
            <div className="progress-block">
              <progress value={form.progress.percentage ?? 0} max={100} />
              <p role="status">Mengunggah {form.progress.percentage ?? 0} persen</p>
            </div>
          ) : null}
          <button className="button" type="submit" disabled={form.processing} aria-busy={form.processing}>
            {form.processing ? "Menyimpan…" : "Simpan kartu"}
          </button>
        </form>
      )}
    </AdminLayout>
  );
}

function UploadField({
  id,
  label,
  hint,
  error,
  preview,
  alt,
  replaceLabel,
  onFile,
}: {
  id: string;
  label: string;
  hint: string;
  error: string;
  preview: string;
  alt: string;
  replaceLabel: string;
  onFile: (file: File | null) => void;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {preview ? <img src={preview} alt={alt} /> : <div className="thumb placeholder">Belum ada pratinjau</div>}
      <input
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        aria-invalid={error ? true : undefined}
        aria-describedby={`${id}-hint ${id}-error`}
        onChange={(event) => onFile(event.target.files?.[0] ?? null)}
      />
      <p id={`${id}-hint`} className="hint">{replaceLabel}. {hint}</p>
      {error ? <p id={`${id}-error`} className="error" role="alert">{error}</p> : null}
    </div>
  );
}
