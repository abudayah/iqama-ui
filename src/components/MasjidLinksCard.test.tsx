import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MasjidLinksCard } from './MasjidLinksCard';

describe('MasjidLinksCard', () => {
  it('renders public page link, widget link, and iframe embed snippet', () => {
    render(<MasjidLinksCard slug="masjid-al-noor" masjidName="Masjid Al-Noor" status="ACTIVE" />);

    expect(screen.getByText('Public links & embed')).toBeInTheDocument();
    expect(screen.getByText(`${window.location.origin}/masjid-al-noor`)).toBeInTheDocument();
    expect(screen.getByText(`${window.location.origin}/widget/masjid-al-noor`)).toBeInTheDocument();
    expect(screen.getByText(/<iframe/)).toBeInTheDocument();

    const openLinks = screen.getAllByRole('link', { name: 'Open' });
    expect(openLinks).toHaveLength(2);
    expect(openLinks[0]).toHaveAttribute('href', expect.stringMatching(/\/masjid-al-noor$/));
    expect(openLinks[1]).toHaveAttribute(
      'href',
      expect.stringMatching(/\/widget\/masjid-al-noor$/),
    );
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('shows a pending warning when masjid is pending approval', () => {
    render(<MasjidLinksCard slug="new-masjid" masjidName="New Masjid" status="PENDING_APPROVAL" />);

    expect(screen.getByRole('status')).toHaveTextContent(/pending approval/i);
  });

  it('hides iframe embed and tips in compact mode', () => {
    render(<MasjidLinksCard slug="isbc" masjidName="ISBC" compact />);

    expect(screen.getByText(/\/widget\/isbc$/)).toBeInTheDocument();
    expect(screen.queryByText(/<iframe/)).not.toBeInTheDocument();
  });
});
