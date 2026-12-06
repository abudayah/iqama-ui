import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MasjidLogoUploader } from './MasjidLogoUploader';

describe('MasjidLogoUploader', () => {
  it('shows a monogram fallback when no logo is configured', () => {
    render(<MasjidLogoUploader masjidName="Central Masjid" onChange={() => undefined} />);
    expect(screen.getByText('C')).toBeInTheDocument();
  });

  it('rejects unsupported file formats before uploading', async () => {
    const user = userEvent.setup({ applyAccept: false });
    render(<MasjidLogoUploader masjidName="Central Masjid" onChange={() => undefined} />);
    const file = new File(['<svg/>'], 'logo.svg', { type: 'image/svg+xml' });
    await user.upload(screen.getByLabelText('Choose image'), file);
    expect(await screen.findByRole('alert')).toHaveTextContent('Choose a PNG, JPEG or WebP image.');
  });

  it('rejects files larger than two megabytes', async () => {
    const user = userEvent.setup();
    render(<MasjidLogoUploader masjidName="Central Masjid" onChange={() => undefined} />);
    const file = new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'large.png', { type: 'image/png' });
    await user.upload(screen.getByLabelText('Choose image'), file);
    expect(await screen.findByRole('alert')).toHaveTextContent('The image must be 2 MB or smaller.');
  });
});
