/**
 * Entrypoint Utama Frontend (Inertia.js + React 19).
 *
 * BAGAIMANA INERTIA.JS BEKERJA DI FRONTEND:
 * 1. Saat browser membuka halaman Django, `base.html` merender elemen `<div id="app" data-page="...">`.
 * 2. `createInertiaApp` membaca data tersebut dan mencari file komponen yang diminta oleh Django view
 *    (misalnya "Game/Index" yang dipetakan ke `./pages/Game/Index.tsx`).
 * 3. React me-mount komponen tersebut ke elemen DOM tanpa reload halaman, menciptakan pengalaman Single Page App (SPA)
 *    yang sangat cepat namun dengan kemudahan arsitektur server-driven monolit.
 */
import '../css/app.css';
import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';
import type { ComponentType } from 'react';

// Mengimpor seluruh komponen halaman di dalam folder ./pages/ secara otomatis via Vite glob import
const pages = import.meta.glob<{ default: ComponentType<any> }>('./pages/**/*.tsx', {
  eager: true,
});

createInertiaApp({
  // Memetakan string nama komponen dari Django (misal "Game/Index") ke file React
  resolve: (name) => {
    const page = pages[`./pages/${name}.tsx`];
    if (!page) {
      throw new Error(`Inertia page component not found: ./pages/${name}.tsx`);
    }
    return page.default;
  },

  // Me-mount komponen React ke elemen DOM root (#app)
  setup({ el, App, props }) {
    if (!el) return;
    createRoot(el).render(<App {...props} />);
  },

  // Konfigurasi proteksi CSRF otomatis untuk Django
  http: {
    xsrfCookieName: 'csrftoken',
    xsrfHeaderName: 'X-CSRFToken',
  },
});
