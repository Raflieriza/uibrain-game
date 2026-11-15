import { Link } from "@inertiajs/react";

type HomeProps = {
  message: string;
};

export default function Home({ message }: HomeProps) {
  return (
    <main>
      <h1>UIBrain Game</h1>
      <p>{message}</p>
      <Link href="/dashboard/">Buka Dashboard</Link>
    </main>
  );
}
