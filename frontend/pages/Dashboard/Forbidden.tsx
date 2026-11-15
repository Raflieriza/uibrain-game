import { Head } from "@inertiajs/react";
import AdminLayout from "../../components/AdminLayout";

type ForbiddenProps = { message: string };

export default function Forbidden({ message }: ForbiddenProps) {
  return (
    <AdminLayout title="Akses ditolak">
      <Head title="Akses ditolak" />
      <section className="panel" role="alert">
        <h2>Izin tidak cukup</h2>
        <p>{message}</p>
        <p className="hint">Minta admin menambahkan akun Anda ke grup Creative. Akun itu tidak perlu menjadi superuser.</p>
      </section>
    </AdminLayout>
  );
}
