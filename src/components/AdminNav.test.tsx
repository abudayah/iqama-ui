/**
 * Unit tests for AdminNav component.
 * Validates: Requirements 10.1, 10.2
 */
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AdminAuthGate } from './AdminAuthGate';
import { AdminNav } from './AdminNav';
import { setSessionState } from '../store/session-store';

describe('AdminNav', () => {
  beforeEach(() => {
    setSessionState({
      actorId: 1,
      email: 'masjid-admin@example.com',
      role: 'MASJID_ADMIN',
      masjidId: 1,
      authType: 'session',
      scopes: ['admin:read', 'admin:write'],
    });
  });

  afterEach(() => {
    setSessionState(null);
  });

  it('renders "Ramadan & Eid" as the third tab label', () => {
    render(
      <MemoryRouter>
        <AdminAuthGate>
          <AdminNav />
        </AdminAuthGate>
      </MemoryRouter>,
    );

    expect(screen.getByText('Ramadan & Eid')).toBeInTheDocument();
  });

  it('applies active styling to "Ramadan & Eid" link when route is /admin/eid', () => {
    render(
      <MemoryRouter initialEntries={['/admin/eid']}>
        <AdminAuthGate>
          <AdminNav />
        </AdminAuthGate>
      </MemoryRouter>,
    );

    const link = screen.getByRole('link', { name: 'Ramadan & Eid' });
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(link).toHaveClass('bg-brand-50');
    expect(link).toHaveClass('text-brand-500');
  });

  it('invokes onNavigate when a navigation item is clicked', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <AdminAuthGate>
          <AdminNav onNavigate={onNavigate} />
        </AdminAuthGate>
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('link', { name: 'Ramadan & Eid' }));
    expect(onNavigate).toHaveBeenCalledTimes(1);
  });
});
