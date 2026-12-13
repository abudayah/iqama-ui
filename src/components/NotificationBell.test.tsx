import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { NotificationBell } from './NotificationBell';
import * as platformService from '../services/platform-service';

vi.mock('../services/platform-service', () => ({
  getUnreadNotificationCount: vi.fn(),
  listNotifications: vi.fn(),
  markNotificationRead: vi.fn(),
  markAllNotificationsRead: vi.fn(),
}));

describe('NotificationBell', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(platformService.getUnreadNotificationCount).mockResolvedValue({ count: 1 });
    vi.mocked(platformService.listNotifications).mockResolvedValue([
      {
        id: 1,
        type: 'MASJID_ONBOARDING_REQUEST',
        title: 'New masjid onboarding request',
        message: 'Masjid Noor requested to join Iqama.',
        href: '/admin/platform?tab=onboarding',
        readAt: null,
        createdAt: '2026-12-06T12:00:00Z',
      },
    ]);
    vi.mocked(platformService.markNotificationRead).mockResolvedValue({
      id: 1,
      type: 'MASJID_ONBOARDING_REQUEST',
      title: 'New masjid onboarding request',
      message: 'Masjid Noor requested to join Iqama.',
      href: '/admin/platform?tab=onboarding',
      readAt: '2026-12-06T12:05:00Z',
      createdAt: '2026-12-06T12:00:00Z',
    });
    vi.mocked(platformService.markAllNotificationsRead).mockResolvedValue({ updated: 1 });
  });

  it('displays unread badge, opens list, closes on Escape, and marks all read', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <NotificationBell />
      </MemoryRouter>,
    );

    const button = await screen.findByRole('button', { name: /Notifications, 1 unread/i });
    await user.click(button);

    expect(await screen.findByText('New masjid onboarding request')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByText('New masjid onboarding request')).not.toBeInTheDocument();
    });

    await user.click(button);
    const markAll = await screen.findByRole('button', { name: /Mark all read/i });
    await user.click(markAll);

    expect(platformService.markAllNotificationsRead).toHaveBeenCalledTimes(1);
  });

  it('does not mark a notification read locally when the API request fails', async () => {
    const user = userEvent.setup();
    vi.mocked(platformService.markNotificationRead).mockRejectedValueOnce(new Error('offline'));
    render(<MemoryRouter><NotificationBell /></MemoryRouter>);
    await user.click(await screen.findByRole('button', { name: /Notifications, 1 unread/i }));
    await user.click(await screen.findByText('New masjid onboarding request'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Notifications could not be updated');
    expect(screen.getByRole('button', { name: /Notifications, 1 unread/i })).toBeInTheDocument();
  });

  it('keeps the unread count when mark-all-read fails', async () => {
    const user = userEvent.setup();
    vi.mocked(platformService.markAllNotificationsRead).mockRejectedValueOnce(new Error('offline'));
    render(<MemoryRouter><NotificationBell /></MemoryRouter>);
    await user.click(await screen.findByRole('button', { name: /Notifications, 1 unread/i }));
    await user.click(await screen.findByRole('button', { name: /Mark all read/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Notifications could not be updated');
    expect(screen.getByRole('button', { name: /Notifications, 1 unread/i })).toBeInTheDocument();
  });

  it('refreshes unread count on window focus', async () => {
    render(
      <MemoryRouter>
        <NotificationBell />
      </MemoryRouter>,
    );

    await screen.findByRole('button', { name: /Notifications, 1 unread/i });
    expect(platformService.getUnreadNotificationCount).toHaveBeenCalledTimes(1);

    vi.mocked(platformService.getUnreadNotificationCount).mockResolvedValueOnce({ count: 3 });
    window.dispatchEvent(new Event('focus'));

    expect(
      await screen.findByRole('button', { name: /Notifications, 3 unread/i }),
    ).toBeInTheDocument();
  });
});
