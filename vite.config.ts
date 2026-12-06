import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import type { Plugin } from 'vite';

/**
 * Builds a Content-Security-Policy string scoped to the configured API host.
 * Falls back to 'self' only when no API URL is set.
 */
function buildCsp(apiBaseUrl: string, googleEnabled = false, logoCdnOrigin = ''): string {
  // Extract just the origin (scheme + host + port) from the full URL
  let apiOrigin = "'self'";
  if (apiBaseUrl) {
    try {
      apiOrigin = new URL(apiBaseUrl).origin;
    } catch {
      // malformed URL — fall back to self
    }
  }

  const googleOrigin = googleEnabled ? ' https://accounts.google.com' : '';
  const googleConnect = googleEnabled ? ' https://accounts.google.com/gsi/' : '';
  let logoOrigin = '';
  if (logoCdnOrigin) {
    try {
      const parsedLogoOrigin = new URL(logoCdnOrigin);
      if (parsedLogoOrigin.protocol === 'https:' || parsedLogoOrigin.protocol === 'http:') {
        logoOrigin = ' ' + parsedLogoOrigin.origin;
      }
    } catch {
      // Ignore an invalid optional CDN origin; same-origin and engine logos still work.
    }
  }
  return [
    "default-src 'self'",
    `connect-src 'self' ${apiOrigin} https://photon.komoot.io https://nominatim.openstreetmap.org${googleConnect}`,
    `script-src 'self' 'unsafe-inline'${googleOrigin}`,
    `style-src 'self' 'unsafe-inline'${googleEnabled ? ' https://accounts.google.com/gsi/style' : ''}`,
    `img-src 'self' data: blob: ${apiOrigin}${logoOrigin}${googleEnabled ? ' https://lh3.googleusercontent.com' : ''}`,
    ...(googleEnabled ? ["frame-src 'self' https://accounts.google.com/gsi/"] : []),
    "font-src 'self'",
    "worker-src 'self' blob:",             // service worker
    "manifest-src 'self'",
  ].join('; ');
}

/** Injects a <meta http-equiv="Content-Security-Policy"> into the built HTML. */
function cspPlugin(apiBaseUrl: string, googleEnabled: boolean, logoCdnOrigin: string): Plugin {
  const csp = buildCsp(apiBaseUrl, googleEnabled, logoCdnOrigin);
  return {
    name: 'inject-csp',
    // Dev: add CSP as a response header so the browser enforces it during development
    configureServer(server) {
      server.middlewares.use((_req, res, next) => {
        res.setHeader('Content-Security-Policy', csp);
        next();
      });
    },
    // Build: inject a <meta> tag into the generated HTML
    transformIndexHtml(html) {
      return html.replace(
        '<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`,
      );
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiBaseUrl = env['VITE_API_BASE_URL'] ?? '';
  const basePath = env['VITE_BASE_PATH'] ?? '/';
  const googleEnabled = Boolean(env['VITE_GOOGLE_CLIENT_ID']);
  const logoCdnOrigin = env['VITE_LOGO_CDN_ORIGIN'] ?? '';

  return {
    base: basePath,
    plugins: [
      tailwindcss(),
      react(),
      cspPlugin(apiBaseUrl, googleEnabled, logoCdnOrigin),
      VitePWA({
        registerType: 'autoUpdate',
        strategies: 'generateSW',
        // Manifest is handled dynamically in index.html via useFavicon hook
        // so the public app gets /favicon/site.webmanifest and admin gets /favicon-admin/site.webmanifest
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
