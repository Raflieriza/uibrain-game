import { Link, router, usePage } from "@inertiajs/react";
import type { ReactNode } from "react";
import "../styles/admin.css";
import type { SharedProps } from "../types";

type FlashMessage = { level: string; message: string };

type AdminLayoutProps = {
  title: string;
  lede?: string;
  action?: ReactNode;
  children: ReactNode;
};

function flashMessages(flash: unknown): FlashMessage[] {
  if (!flash || typeof flash !== "object" || !("messages" in flash)) return [];
  const messages = (flash as { messages?: FlashMessage[] }).messages;
  return Array.isArray(messages) ? messages : [];
}

export default function AdminLayout({ title, lede, action, children }: AdminLayoutProps) {
  const page = usePage<SharedProps>();
  const path = page.url.split("?")[0].replace(/\/$/, "") || "/";
  const { user, permissions } = page.props.auth;
  const messages = flashMessages(page.flash);

  const items = [
    permissions.view_theme || permissions.view_cardimage
      ? { href: "/dashboard/", label: "Dashboard", current: path === "/dashboard" }
      : null,
    permissions.view_theme
      ? { href: "/dashboard/themes/", label: "Kelola Tema", current: path.startsWith("/dashboard/themes") }
      : null,
    permissions.view_cardimage
      ? { href: "/dashboard/cards/", label: "Galeri Kartu", current: path.startsWith("/dashboard/cards") }
      : null,
  ].filter((item) => item !== null);

  return (
    <div className="shell">
      <a className="skip-link" href="#konten">Lewati ke konten</a>
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">U</span>
          <div>
            <strong>UIBrain</strong>
            <p>Creative</p>
          </div>
        </div>
        <nav className="nav" aria-label="Utama">
          {items.map((item) => (
            <Link key={item.href} href={item.href} aria-current={item.current ? "page" : undefined}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer">
          {user ? <p>Masuk sebagai {user.username}</p> : null}
          {user ? (
            <button className="button-secondary" type="button" onClick={() => router.post("/dashboard/logout/")}>
              Keluar
            </button>
          ) : null}
        </div>
      </aside>
      <div className="content">
        <header className="topbar">
          <div>
            <h1>{title}</h1>
            {lede ? <p className="lede">{lede}</p> : null}
          </div>
          {action ? <div className="actions">{action}</div> : null}
        </header>
        {messages.map((message) => (
          <p key={message.message} className={`flash flash-${message.level || "info"}`} role="status">
            {message.message}
          </p>
        ))}
        <div id="konten">{children}</div>
      </div>
    </div>
  );
}
