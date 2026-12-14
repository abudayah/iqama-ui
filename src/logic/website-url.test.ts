import { describe, expect, it } from 'vitest';
import { normalizeWebsiteUrl } from './website-url';

describe('normalizeWebsiteUrl', () => {
  it('accepts empty or whitespace-only input', () => {
    expect(normalizeWebsiteUrl('')).toEqual({ valid: true, value: '' });
    expect(normalizeWebsiteUrl('   ')).toEqual({ valid: true, value: '' });
  });

  it('prepends https:// to bare domains', () => {
    expect(normalizeWebsiteUrl('theisbc.ca')).toEqual({
      valid: true,
      value: 'https://theisbc.ca/',
    });
    expect(normalizeWebsiteUrl('  masjid.org/about  ')).toEqual({
      valid: true,
      value: 'https://masjid.org/about',
    });
  });

  it('preserves valid http and https URLs', () => {
    expect(normalizeWebsiteUrl('https://theisbc.ca')).toEqual({
      valid: true,
      value: 'https://theisbc.ca/',
    });
    expect(normalizeWebsiteUrl('http://example.org/prayer-times')).toEqual({
      valid: true,
      value: 'http://example.org/prayer-times',
    });
  });

  it('rejects unsupported schemes and malformed hosts', () => {
    expect(normalizeWebsiteUrl('javascript:alert(1)')).toEqual({
      valid: false,
      value: 'javascript:alert(1)',
    });
    expect(normalizeWebsiteUrl('ftp://example.org')).toEqual({
      valid: false,
      value: 'ftp://example.org',
    });
    expect(normalizeWebsiteUrl('not-a-domain')).toEqual({
      valid: false,
      value: 'not-a-domain',
    });
  });
});
