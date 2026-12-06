import { defineConfig } from 'vitest/config';
import { loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

/**
 * Builds a Content-Security-Policy string scoped to the configured API host.
 * Falls back to 'self' only when no API URL is set.
 */
function buildCsp(apiBaseUrl: string): string {
  let apiOrigin = "'self'";
  if (apiBaseUrl) {
    try {
      apiOrigin = new URL(apiBaseUrl).origin;
    } catch {
      // malformed URL — fall back to self
    }
  }

  return [
    "default-src 'self'",
    `connect-src 'self' ${apiOrigin} https://photon.komoot.io https://nominatim.openstreetmap.org`,
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
  ].join('; ');
}

/** Injects a <meta http-equiv="Content-Security-Policy"> into the built HTML. */
function cspPlugin(apiBaseUrl: string): Plugin {
  const csp = buildCsp(apiBaseUrl);
  return {
    name: 'inject-csp',
    configureServer(server) {
      server.middlewares.use((_req, res, next) => {
        res.setHeader('Content-Security-Policy', csp);
        next();
      });
    },
    transformIndexHtml(html) {
      return html.replace(
        '<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`,
      );
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiBaseUrl = env['VITE_API_BASE_URL'] ?? '';
  const basePath = env['VITE_BASE_PATH'] ?? '/';

  return {
    base: basePath,
    plugins: [
      tailwindcss(),
      react(),
      cspPlugin(apiBaseUrl),
      VitePWA({
        registerType: 'autoUpdate',
        strategies: 'generateSW',
        manifest: false,
        workbox: {
          runtimeCaching: [],
          skipWaiting: true,
          clientsClaim: true,
        },
      }),
    ],
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['./src/setupTests.ts'],
      coverage: {
        provider: 'v8',
        reporter: ['text', 'json', 'html'],
      },
    },
  };
});
