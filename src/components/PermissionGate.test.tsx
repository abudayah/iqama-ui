import { afterEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AdminAuthGate } from './AdminAuthGate';
import { PermissionGate } from './PermissionGate';
import { setSessionState } from '../store/session-store';

afterEach(() => setSessionState(null));

describe('PermissionGate', () => {
  it('hides protected content when the principal lacks the capability', () => {
    setSessionState({
      actorId: 3,
      email: 'editor@example.com',
      role: 'MASJID_EDITOR',
      masjidId: 7,
      authType: 'session',
      scopes: [],
    });
    render(
      <AdminAuthGate>
        <PermissionGate permission="platform:masjids:manage">
          <p>Platform controls</p>
        </PermissionGate>
      </AdminAuthGate>,
    );
    expect(screen.queryByText('Platform controls')).not.toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('You do not have permission');
  });

  it('renders protected content when the principal has the capability', () => {
    setSessionState({
      actorId: 1,
      email: 'owner@example.com',
      role: 'MASJID_OWNER',
      masjidId: 7,
      authType: 'session',
      scopes: [],
    });
    render(
      <AdminAuthGate>
        <PermissionGate permission="masjid:staff:manage">
          <p>Staff controls</p>
        </PermissionGate>
      </AdminAuthGate>,
    );
    expect(screen.getByText('Staff controls')).toBeInTheDocument();
  });
});
