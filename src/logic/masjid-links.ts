export interface MasjidLinks {
  publicPath: string;
  widgetPath: string;
  publicUrl: string;
  widgetUrl: string;
  embedSnippet: string;
}

export interface BuildMasjidLinksOptions {
  origin?: string;
  basePath?: string;
  masjidName?: string;
}

function normalizeBasePath(basePath: string): string {
  const trimmed = basePath.trim();
  if (!trimmed || trimmed === '/') return '';
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.replace(/\/+$/, '');
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function buildMasjidLinks(slug: string, options: BuildMasjidLinksOptions = {}): MasjidLinks {
  const encodedSlug = encodeURIComponent(slug.trim());
  const rawOrigin =
    options.origin ??
    (typeof window !== 'undefined' && window.location?.origin ? window.location.origin : '');
  const origin = rawOrigin.replace(/\/+$/, '');
  const basePath = normalizeBasePath(options.basePath ?? import.meta.env.BASE_URL ?? '/');

  const publicPath = `/${encodedSlug}`;
  const widgetPath = `/widget/${encodedSlug}`;
  const prefix = `${origin}${basePath}`;
  const publicUrl = `${prefix}${publicPath}`;
  const widgetUrl = `${prefix}${widgetPath}`;

  const title = escapeHtmlAttr(
    options.masjidName?.trim() ? `${options.masjidName.trim()} Prayer Times` : 'Prayer Times',
  );
  const embedSnippet = `<iframe src="${escapeHtmlAttr(widgetUrl)}" title="${title}" width="100%" height="680" style="border:0;border-radius:16px;" loading="lazy"></iframe>`;

  return {
    publicPath,
    widgetPath,
    publicUrl,
    widgetUrl,
    embedSnippet,
  };
}
