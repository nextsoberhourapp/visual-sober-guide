// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { imagetools } from "vite-imagetools";

/**
 * Every image import is converted to a right-sized WebP at build time.
 * Cards and tiles never render wider than ~380 CSS px on mobile, so only
 * full-bleed heroes need a large variant.
 * Explicit query params in an import always win.
 */
function widthFor(pathname: string): number {
  if (/logo\.png$/i.test(pathname)) return 96;
  if (/avatar\d*\.(jpe?g|png)$/i.test(pathname)) return 160;
  if (/hero/i.test(pathname)) return 900;
  return 480;
}

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    environments: {
      client: {
        build: {
          rollupOptions: {
            output: {
              // Keep the entry chunk small: framework code ships in parallel
              // chunks the browser can fetch alongside the app code.
              manualChunks(id: string) {
                if (!id.includes("node_modules")) return;
                if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return "react";
                // One icon chunk instead of a dozen ~1 KB files: on a slow
                // link the extra round trips delayed the framework chunks.
                if (id.includes("lucide-react")) return "icons";
                if (id.includes("@tanstack/react-query")) return "query";
                if (id.includes("@tanstack/")) return "router";
                return;
              },

            },
          },
        },
      },
    },
    plugins: [
      imagetools({
        defaultDirectives: (url) => {
          if (!/\.(jpe?g|png)$/i.test(url.pathname)) return new URLSearchParams();
          if (url.searchParams.has("format") || url.searchParams.has("w")) {
            return new URLSearchParams();
          }
          return new URLSearchParams({
            format: "webp",
            quality: "72",
            w: String(widthFor(url.pathname)),
          });
        },
      }),
    ],
  },
});
