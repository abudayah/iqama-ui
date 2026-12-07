import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MasjidOnboardingRequestsPanel } from './MasjidOnboardingRequestsPanel';
import * as platformService from '../services/platform-service';

vi.mock('../services/platform-service', () => ({
  listMasjidOnboardingRequests: vi.fn(),
  reviewMasjidOnboardingRequest: vi.fn(),
}));

describe('MasjidOnboardingRequestsPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(platformService.listMasjidOnboardingRequests).mockResolvedValue([
      {
        id: 12,
        masjidName: 'Masjid Noor',
        address: '123 Oak St, Surrey, BC',
        adminEmail: 'imam@noor.org',
        status: 'PENDING',
        reviewNote: null,
        createdAt: '2026-12-06T12:00:00Z',
      },
    ]);
    vi.mocked(platformService.reviewMasjidOnboardingRequest).mockResolvedValue({
      id: 12,
      masjidName: 'Masjid Noor',
      address: '123 Oak St, Surrey, BC',
      adminEmail: 'imam@noor.org',
      status: 'REVIEWED',
      reviewNote: 'Reviewed',
      createdAt: '2026-12-06T12:00:00Z',
    });
  });

  it('lists pending requests and marks one as reviewed', async () => {
    const user = userEvent.setup();
    render(<MasjidOnboardingRequestsPanel />);

    expect(await screen.findByText('Masjid Noor')).toBeInTheDocument();
    expect(screen.getByText('1 pending')).toBeInTheDocument();

    const reviewBtn = screen.getByRole('button', { name: /Mark reviewed/i });
    await user.click(reviewBtn);

    await waitFor(() => {
      expect(platformService.reviewMasjidOnboardingRequest).toHaveBeenCalledWith(
        12,
        expect.stringContaining('Reviewed by platform administrator'),
      );
    });
  });
});
