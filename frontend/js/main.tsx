import "vite/modulepreload-polyfill";
import { createInertiaApp } from "@inertiajs/react";
import { createElement, type ComponentType } from "react";
import { createRoot } from "react-dom/client";

type PageModule = {
  default: ComponentType<Record<string, unknown>>;
};

function boot() {
  createInertiaApp({
    http: {
      xsrfCookieName: "csrftoken",
      xsrfHeaderName: "X-CSRFToken",
    },
    resolve: (name) => {
      const pages = import.meta.glob<PageModule>("../pages/**/*.tsx", {
        eager: true,
      });
      const page = pages[`../pages/${name}.tsx`];
      if (!page) {
        throw new Error(`Inertia page not found: ${name}`);
      }
      return page;
    },
    setup({ el, App, props }) {
      createRoot(el).render(createElement(App, props));
    },
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
