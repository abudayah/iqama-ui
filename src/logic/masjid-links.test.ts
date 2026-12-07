import { describe, it, expect } from 'vitest';
import { buildMasjidLinks } from './masjid-links';

describe('buildMasjidLinks', () => {
  it('builds public, widget, and iframe embed links for a masjid slug', () => {
    const links = buildMasjidLinks('masjid-al-noor', {
      origin: 'https://iqama.theisbc.ca/',
      basePath: '/',
      masjidName: 'Masjid Al-Noor',
    });

    expect(links.publicPath).toBe('/masjid-al-noor');
    expect(links.widgetPath).toBe('/widget/masjid-al-noor');
    expect(links.publicUrl).toBe('https://iqama.theisbc.ca/masjid-al-noor');
    expect(links.widgetUrl).toBe('https://iqama.theisbc.ca/widget/masjid-al-noor');
    expect(links.embedSnippet).toContain('src="https://iqama.theisbc.ca/widget/masjid-al-noor"');
    expect(links.embedSnippet).toContain('title="Masjid Al-Noor Prayer Times"');
  });

  it('includes non-root basePath and escapes HTML attributes in masjidName', () => {
    const links = buildMasjidLinks('isbc', {
      origin: 'https://example.org',
      basePath: '/ui/',
      masjidName: 'Masjid "Al-Fajr" & Friends',
    });

    expect(links.publicUrl).toBe('https://example.org/ui/isbc');
    expect(links.widgetUrl).toBe('https://example.org/ui/widget/isbc');
    expect(links.embedSnippet).toContain(
      'title="Masjid &quot;Al-Fajr&quot; &amp; Friends Prayer Times"',
    );
  });
});
