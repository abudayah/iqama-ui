import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import i18n from '../i18n';
import { setBaseUrl } from '../store/config-store';
import { ApiDocsPage } from './ApiDocsPage';

describe('ApiDocsPage', () => {
  beforeEach(async () => {
    localStorage.clear();
    await i18n.changeLanguage('en');
    setBaseUrl('https://engine.masjid.org/');
  });

  afterEach(async () => {
    cleanup();
    localStorage.clear();
    await i18n.changeLanguage('en');
    vi.restoreAllMocks();
  });

  it('renders English documentation with configured API base URL and key endpoints', () => {
    render(<ApiDocsPage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'API Documentation' }),
    ).toBeInTheDocument();
    expect(screen.getByText('https://engine.masjid.org')).toBeInTheDocument();
    expect(screen.getByText('/api/v1/schedule/partner')).toBeInTheDocument();
    expect(screen.getAllByText('/api/v1/partner/admin/masjid')).toHaveLength(2);
    expect(screen.getAllByText('/api/v1/platform/masjids')).toHaveLength(2);
    expect(
      screen.getByText(
        /curl --request GET --url "https:\/\/engine\.masjid\.org\/api\/v1\/schedule\/partner"/,
      ),
    ).toBeInTheDocument();
  });

  it('falls back to placeholder base URL when none is configured', () => {
    localStorage.clear();
    render(<ApiDocsPage />);

    expect(screen.getByText('https://your-engine.example.com')).toBeInTheDocument();
  });

  it('renders Arabic documentation with LTR direction on code blocks and paths', async () => {
    await i18n.changeLanguage('ar');
    render(<ApiDocsPage />);

    expect(screen.getByRole('heading', { level: 1, name: 'توثيق واجهات API' })).toBeInTheDocument();
    expect(
      screen.queryByText('Partner schedule read; requires x-api-key with schedule:read.'),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText('قراءة جدول المسجد الشريك؛ يتطلب ترويسة x-api-key مع نطاق schedule:read.'),
    ).toBeInTheDocument();

    const partnerPath = screen.getByText('/api/v1/schedule/partner');
    expect(partnerPath).toHaveAttribute('dir', 'ltr');

    const curlCode = screen.getByText(/curl --request GET/);
    expect(curlCode.closest('pre')).toHaveAttribute('dir', 'ltr');
  });

  it('copies the curl example to the clipboard', async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);

    render(<ApiDocsPage />);

    const copyBtn = screen.getByRole('button', { name: 'Copy curl example' });
    await user.click(copyBtn);

    expect(writeText).toHaveBeenCalledWith(
      'curl --request GET --url "https://engine.masjid.org/api/v1/schedule/partner" --header "x-api-key: $IQAMA_PARTNER_API_KEY" --header "Accept: application/json"',
    );
    await waitFor(() => expect(copyBtn).toHaveTextContent('Copied'));
  });

  it('switches between agent skill and steering formats, previews, and downloads Markdown', async () => {
    const user = userEvent.setup();
    const createObjectURL = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-doc');
    const revokeObjectURL = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    render(<ApiDocsPage />);

    expect(screen.getByRole('button', { name: 'Download SKILL.md' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Download SKILL.md' }));
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-doc');

    await user.click(screen.getByRole('tab', { name: 'Steering file (.md)' }));
    expect(
      screen.getByRole('button', { name: 'Download iqama-api-steering.md' }),
    ).toBeInTheDocument();

    const previewToggle = screen.getByRole('button', { name: 'Preview Markdown' });
    await user.click(previewToggle);
    expect(previewToggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/# Iqama Engine API Guide/)).toBeInTheDocument();
  });
});
