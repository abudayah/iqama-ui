import { afterEach, beforeEach, describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route, Outlet } from 'react-router-dom';
import { AdminAuthGate } from '../components/AdminAuthGate';
import { AdminNav } from '../components/AdminNav';
import { IqamaTabLayout } from './IqamaTabLayout';
import { IqamaRulesPage } from './IqamaRulesPage';
import { setupIqamaServer } from '../test/iqama-fixtures';
import { setSessionState } from '../store/session-store';

setupIqamaServer();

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

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AdminAuthGate>
        <AdminNav />
        <Routes>
          <Route path="/admin" element={<Outlet />}>
            <Route index element={<p>home-view</p>} />
            <Route path="iqama" element={<IqamaTabLayout />}>
              <Route index element={<IqamaRulesPage />} />
              <Route path="overrides" element={<p>overrides-view</p>} />
            </Route>
          </Route>
        </Routes>
      </AdminAuthGate>
    </MemoryRouter>,
  );
}

describe('Nav', () => {
  it('has 8 tabs for masjid admins (including Claude MCP and Help) and no separate "Iqama Rules" item', () => {
    renderAt('/admin');
    const links = screen.getAllByRole('link');
    expect(links.map((l) => l.textContent)).toEqual([
      'Home',
      'Iqama Times',
      'Weekly Schedule',
      'Ramadan & Eid',
      'Masjid & Display Links',
      'Help & How-To',
      'Claude MCP',
      'API Documentation',
    ]);
  });

  it('highlights Home on /admin', () => {
    renderAt('/admin');
    const link = screen.getByRole('link', { name: 'Home' });
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(link).toHaveClass('bg-brand-50', 'text-brand-500');
  });

  it('highlights Iqama Times on /admin/iqama', () => {
    renderAt('/admin/iqama');
    const link = screen.getByRole('link', { name: 'Iqama Times' });
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(link).toHaveClass('bg-brand-50', 'text-brand-500');
  });

  it('marks only Weekly Schedule as the current page on /admin/schedule', () => {
    render(
      <MemoryRouter initialEntries={['/admin/schedule']}>
        <AdminAuthGate>
          <AdminNav />
        </AdminAuthGate>
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: 'Weekly Schedule' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Iqama Times' })).not.toHaveAttribute('aria-current');
  });
});

describe('Iqama tab segmented control', () => {
  it('shows Rules at /admin/iqama by default', async () => {
    renderAt('/admin/iqama');
    expect(screen.getByRole('tab', { name: 'Rules' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Overrides' })).toHaveAttribute(
      'aria-selected',
      'false',
    );
    expect(await screen.findByTestId('rule-card-fajr')).toBeInTheDocument();
  });

  it('shows Overrides at /admin/iqama/overrides', () => {
    renderAt('/admin/iqama/overrides');
    expect(screen.getByRole('tab', { name: 'Overrides' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('overrides-view')).toBeInTheDocument();
  });

  it('switches by click and by arrow keys', async () => {
    const user = userEvent.setup();
    renderAt('/admin/iqama');
    expect(await screen.findByTestId('rule-card-fajr')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Overrides' }));
    expect(screen.getByText('overrides-view')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Overrides' })).toHaveAttribute('aria-selected', 'true');
    screen.getByRole('tab', { name: 'Overrides' }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(await screen.findByTestId('rule-card-fajr')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Rules' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByText('overrides-view')).toBeInTheDocument();
  });

  it('keeps the unsaved Rules draft when switching to Overrides and back', async () => {
    const user = userEvent.setup();
    renderAt('/admin/iqama');
    fireEvent.click(await screen.findByTestId('rule-card-maghrib'));
    fireEvent.change(await screen.findByLabelText(/^Minutes after Azan/), {
      target: { value: '15' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add to changes' }));
    expect(await screen.findByText('Unsaved changes')).toBeInTheDocument();
    expect(screen.getByTestId('rules-unsaved-dot')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Overrides' }));
    expect(screen.getByText('overrides-view')).toBeInTheDocument();
    expect(screen.getByTestId('rules-unsaved-dot')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /^Rules/ }));
    await waitFor(() => expect(screen.getByText('Unsaved changes')).toBeInTheDocument());
    expect(screen.getByTestId('rule-card-maghrib')).toHaveTextContent('Azan + 15 min');
  });

  it('has no dot without changes', () => {
    renderAt('/admin/iqama');
    expect(screen.queryByTestId('rules-unsaved-dot')).toBeNull();
  });
});
