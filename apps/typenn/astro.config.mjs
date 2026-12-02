import { copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://nn.typeshade.dev",
  integrations: [
    react(),
    // English at /, Korean under /ko/. @astrojs/sitemap leaves out the 404 page.
    sitemap({ i18n: { defaultLocale: "en", locales: { en: "en", ko: "ko" } } }),
    // Crawlers and people still ask for /sitemap.xml; serve the index there too.
    {
      name: "typenn:sitemap-alias",
      hooks: {
        "astro:build:done": ({ dir }) => {
          copyFileSync(
            fileURLToPath(new URL("sitemap-index.xml", dir)),
            fileURLToPath(new URL("sitemap.xml", dir)),
          );
        },
      },
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  build: {
    format: "directory",
  },
});
