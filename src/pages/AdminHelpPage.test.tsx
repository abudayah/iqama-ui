import { afterEach, beforeEach, describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AdminAuthGate } from '../components/AdminAuthGate';
import { AdminHelpPage } from './AdminHelpPage';
import { setSessionState } from '../store/session-store';

describe('AdminHelpPage', () => {
  beforeEach(() => {
    setSessionState({
      actorId: 1,
      email: 'admin@example.com',
      role: 'MASJID_ADMIN',
      masjidId: 1,
      authType: 'session',
      scopes: ['admin:read', 'admin:write'],
    });
  });

  afterEach(() => {
    setSessionState(null);
  });

  it('renders quick start, key concepts, and display guidance with admin links', () => {
    render(
      <MemoryRouter initialEntries={['/admin/help']}>
        <AdminAuthGate>
          <AdminHelpPage />
        </AdminAuthGate>
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'Admin Help' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Masjid settings' })).toHaveAttribute(
      'href',
      '/admin/masjid',
    );
    expect(screen.getByRole('link', { name: 'Iqama rules' })).toHaveAttribute(
      'href',
      '/admin/iqama',
    );
    expect(screen.getByRole('link', { name: 'Weekly view' })).toHaveAttribute(
      'href',
      '/admin/schedule',
    );
    expect(screen.getByRole('link', { name: 'Public links & embed' })).toHaveAttribute(
      'href',
      '/admin/masjid#public-links',
    );
    expect(screen.getByRole('link', { name: 'Open setup wizard' })).toHaveAttribute(
      'href',
      '/admin/setup',
    );
  });
});
