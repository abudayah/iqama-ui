/**
 * Unit tests for AdminNav component.
 * Validates: Requirements 10.1, 10.2
 */
import { afterEach, beforeEach, describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AdminAuthGate } from './AdminAuthGate';
import { AdminNav } from './AdminNav';
import { setSessionState } from '../store/session-store';

describe('AdminNav', () => {
  beforeEach(() => {
    setSessionState({
      actorId: 1,
      username: 'masjid-admin',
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

    const link = screen.getByText('Ramadan & Eid');
    expect(link).toHaveClass('border-b-2');
    expect(link).toHaveClass('border-blue-600');
    expect(link).toHaveClass('text-blue-600');
  });
});
