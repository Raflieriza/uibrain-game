import { Head, Link, useForm } from "@inertiajs/react";
import { errorText } from "../../types";

type LoginProps = {
  errors?: Record<string, string>;
  values: { username: string };
  next: string;
};

export default function Login({ errors = {}, values, next }: LoginProps) {
  const form = useForm({
    username: values.username,
    password: "",
    next,
  });
  const formError = errors.form || errorText(form.errors as Record<string, string | undefined>, "form");

  return (
    <main className="login-screen">
      <Head title="Masuk" />
      <section className="panel login-card">
        <p className="badge badge-active">UIBrain Creative</p>
        <h1>Masuk</h1>
        <p className="lede">Kelola tema dan unggah pasangan gambar kartu.</p>
        {formError ? <p className="form-error" role="alert">{formError}</p> : null}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            form.post("/dashboard/login/");
          }}
        >
          <div className="field">
            <label htmlFor="username">Nama pengguna</label>
            <input
              id="username"
              name="username"
              autoComplete="username"
              value={form.data.username}
              onChange={(event) => form.setData("username", event.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="password">Kata sandi</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={form.data.password}
              onChange={(event) => form.setData("password", event.target.value)}
              required
            />
          </div>
          <button className="button" type="submit" disabled={form.processing}>
            {form.processing ? "Memeriksa…" : "Masuk"}
          </button>
        </form>
        <p className="hint">Halaman permainan tetap bisa dibuka tanpa akun.</p>
        <Link href="/">Kembali ke permainan</Link>
      </section>
    </main>
  );
}
