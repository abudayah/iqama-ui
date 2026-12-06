import { describe, expect, it } from 'vitest';
import { buildAgentApiDoc } from './api-skill-doc';

describe('buildAgentApiDoc', () => {
  it('generates a SKILL.md document with YAML frontmatter and normalized base URL', () => {
    const doc = buildAgentApiDoc('skill', 'https://engine.masjid.org///');

    expect(doc.filename).toBe('SKILL.md');
    expect(doc.content.startsWith('---\nname: iqama-engine-api\n')).toBe(true);
    expect(doc.content).toContain('`https://engine.masjid.org`');
    expect(doc.content).toContain('--url "https://engine.masjid.org/api/v1/schedule/partner"');
    expect(doc.content).toContain('/api/v1/partner/admin/masjid');
    expect(doc.content).toContain('/api/v1/platform/masjids');
  });

  it('generates a plain steering Markdown file without YAML frontmatter', () => {
    const doc = buildAgentApiDoc('steering', 'https://engine.masjid.org');

    expect(doc.filename).toBe('iqama-api-steering.md');
    expect(doc.content.startsWith('# Iqama Engine API Guide')).toBe(true);
    expect(doc.content).not.toContain('name: iqama-engine-api');
  });

  it('falls back to the placeholder base URL when empty or omitted', () => {
    const doc = buildAgentApiDoc('skill', '   ');

    expect(doc.content).toContain('`https://your-engine.example.com`');
  });
});
