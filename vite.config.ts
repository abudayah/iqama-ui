import { defineConfig } from 'vitest/config';
import { loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

/**
 * Builds a Content-Security-Policy string scoped to the configured API host.
 * Falls back to 'self' only when no API URL is set.
 */
function buildCsp(
  apiBaseUrl: string,
  googleEnabled = false,
  logoCdnOrigin = '',
  turnstileEnabled = false,
): string {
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
  const turnstileOrigin = turnstileEnabled ? ' https://challenges.cloudflare.com' : '';
  const frameOrigins = [
    ...(googleEnabled ? ['https://accounts.google.com/gsi/'] : []),
    ...(turnstileEnabled ? ['https://challenges.cloudflare.com'] : []),
  ];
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
    `connect-src 'self' ${apiOrigin} https://photon.komoot.io https://nominatim.openstreetmap.org${googleConnect}${turnstileOrigin}`,
    `script-src 'self' 'unsafe-inline'${googleOrigin}${turnstileOrigin}`,
    `style-src 'self' 'unsafe-inline'${googleEnabled ? ' https://accounts.google.com/gsi/style' : ''}`,
    `img-src 'self' data: blob: ${apiOrigin}${logoOrigin}${googleEnabled ? ' https://lh3.googleusercontent.com' : ''}`,
    ...(frameOrigins.length > 0 ? [`frame-src 'self' ${frameOrigins.join(' ')}`] : []),
    "font-src 'self'",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
  ].join('; ');
}

/** Injects a <meta http-equiv="Content-Security-Policy"> into the built HTML. */
function cspPlugin(
  apiBaseUrl: string,
  googleEnabled: boolean,
  logoCdnOrigin: string,
  turnstileEnabled: boolean,
): Plugin {
  const csp = buildCsp(apiBaseUrl, googleEnabled, logoCdnOrigin, turnstileEnabled);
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
  const googleEnabled = Boolean(env['VITE_GOOGLE_CLIENT_ID']);
  const logoCdnOrigin = env['VITE_LOGO_CDN_ORIGIN'] ?? '';
  const turnstileEnabled = Boolean(env['VITE_TURNSTILE_SITE_KEY']);

  return {
    base: basePath,
    plugins: [
      tailwindcss(),
      react(),
      cspPlugin(apiBaseUrl, googleEnabled, logoCdnOrigin, turnstileEnabled),
      VitePWA({
        registerType: 'autoUpdate',
        strategies: 'generateSW',
        manifest: false,
        workbox: {
          runtimeCaching: [],
          skipWaiting: true,
          clientsClaim: true,
          navigateFallbackDenylist: [/^\/api\//, /^\/\.well-known\//, /\.pdf$/i],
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
