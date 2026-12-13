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

  it('shows Partner Claude MCP link for MASJID_ADMIN and marks it active on /admin/partner-mcp', () => {
    render(
      <MemoryRouter initialEntries={['/admin/partner-mcp']}>
        <AdminAuthGate>
          <AdminNav />
        </AdminAuthGate>
      </MemoryRouter>,
    );
    const mcpLink = screen.getByRole('link', { name: 'Claude MCP' });
    expect(mcpLink).toHaveAttribute('href', '/admin/partner-mcp');
    expect(mcpLink).toHaveAttribute('aria-current', 'page');
  });

  it('shows Partner Claude MCP link for MASJID_OWNER and MASJID_EDITOR', async () => {
    const user = userEvent.setup();
    for (const role of ['MASJID_OWNER', 'MASJID_EDITOR'] as const) {
      setSessionState({
        actorId: 2,
        email: `${role.toLowerCase()}@example.com`,
        role,
        masjidId: 1,
        authType: 'session',
        scopes: [],
      });
      const { unmount } = render(
        <MemoryRouter initialEntries={['/admin']}>
          <AdminAuthGate>
            <AdminNav />
          </AdminAuthGate>
        </MemoryRouter>,
      );
      await user.click(screen.getByText('Integrations & API'));
      expect(screen.getByRole('link', { name: 'Claude MCP' })).toHaveAttribute(
        'href',
        '/admin/partner-mcp',
      );
      unmount();
    }
  });

  it('hides Claude MCP link for PENDING_USER', async () => {
    setSessionState({
      actorId: 3,
      email: 'pending@example.com',
      role: 'PENDING_USER',
      masjidId: 1,
      authType: 'session',
      scopes: [],
    });
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <AdminAuthGate>
          <AdminNav />
        </AdminAuthGate>
      </MemoryRouter>,
    );
    await userEvent.setup().click(screen.getByText('Integrations & API'));
    expect(screen.queryByRole('link', { name: 'Claude MCP' })).not.toBeInTheDocument();
  });

  it('shows Claude MCP link for PLATFORM_ADMIN and marks it active on /admin/mcp', () => {
    setSessionState({
      actorId: 1,
      email: 'super@example.com',
      role: 'PLATFORM_ADMIN',
      masjidId: null,
      authType: 'session',
      scopes: ['admin:read', 'admin:write'],
    });
    render(
      <MemoryRouter initialEntries={['/admin/mcp']}>
        <AdminAuthGate>
          <AdminNav />
        </AdminAuthGate>
      </MemoryRouter>,
    );
    const mcpLink = screen.getByRole('link', { name: 'Claude MCP' });
    expect(mcpLink).toHaveAttribute('href', '/admin/mcp');
    expect(mcpLink).toHaveAttribute('aria-current', 'page');
  });

  it('shows Adhan Governance only in the Platform group for platform admins', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/admin']}>
        <AdminAuthGate>
          <AdminNav />
        </AdminAuthGate>
      </MemoryRouter>,
    );
    expect(screen.queryByRole('link', { name: 'Adhan Governance' })).not.toBeInTheDocument();
    unmount();

    setSessionState({
      actorId: 4,
      email: 'platform@example.com',
      role: 'PLATFORM_ADMIN',
      masjidId: null,
      authType: 'session',
      scopes: ['admin:read', 'admin:write'],
    });
    render(
      <MemoryRouter initialEntries={['/admin/adhan']}>
        <AdminAuthGate>
          <AdminNav />
        </AdminAuthGate>
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: 'Adhan Governance' })).toHaveAttribute('href', '/admin/adhan');
  });

  it('shows Help link and marks it active on /admin/help', () => {
    render(
      <MemoryRouter initialEntries={['/admin/help']}>
        <AdminAuthGate>
          <AdminNav />
        </AdminAuthGate>
      </MemoryRouter>,
    );
    const helpLink = screen.getByRole('link', { name: 'Help & How-To' });
    expect(helpLink).toHaveAttribute('href', '/admin/help');
    expect(helpLink).toHaveAttribute('aria-current', 'page');
  });
});
