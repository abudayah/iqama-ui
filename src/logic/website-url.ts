export interface NormalizedWebsiteUrl {
  valid: boolean;
  value: string;
}

const SCHEME_RE = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;

/**
 * Normalizes and validates an optional masjid website URL.
 * Empty strings are valid and return `''`.
 * Bare domains (e.g. `theisbc.ca`) are normalized to `https://theisbc.ca/`.
 */
export function normalizeWebsiteUrl(raw: string): NormalizedWebsiteUrl {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: true, value: '' };
  }

  const candidate = SCHEME_RE.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(candidate);
    if ((url.protocol !== 'http:' && url.protocol !== 'https:') || !url.hostname.includes('.')) {
      return { valid: false, value: trimmed };
    }
    return { valid: true, value: url.toString() };
  } catch {
    return { valid: false, value: trimmed };
  }
}
