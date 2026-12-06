import { afterEach, describe, expect, it, vi } from 'vitest';
import { CONFIG_KEYS } from '../types/index';
import { loginWithGoogle, principalFromLogin } from './auth-service';

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe('auth-service Google flow', () => {
  it('maps Google login account fields into the session principal', () => {
    const principal = principalFromLogin({
      account: {
        id: 9,
        email: 'imam@example.com',
        displayName: 'Imam',
        avatarUrl: 'https://example.com/avatar.png',
        role: 'MASJID_OWNER',
        masjidId: 3,
        masjid: {
          id: 3,
          slug: 'central-masjid',
          name: 'Central Masjid',
          status: 'PENDING_APPROVAL',
        },
      },
      expiresAt: '2027-01-01T00:00:00.000Z',
      onboardingRequired: false,
    });
    expect(principal).toMatchObject({
      actorId: 9,
      role: 'MASJID_OWNER',
      masjidId: 3,
      masjidStatus: 'PENDING_APPROVAL',
      email: 'imam@example.com',
      displayName: 'Imam',
    });
  });

  it('posts the Google ID token to the engine auth endpoint', async () => {
    localStorage.setItem(CONFIG_KEYS.BASE_URL, 'https://api.example.com');
    const payload = {
      account: {
        id: 1,
        email: 'user@example.com',
        role: 'PENDING_USER' as const,
        masjidId: null,
        masjid: null,
      },
      expiresAt: 'later',
      onboardingRequired: true,
    };
    const fetchMock = vi.fn().mockResolvedValue({
      status: 200,
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => payload,
    });
    vi.stubGlobal('fetch', fetchMock);
    await expect(loginWithGoogle('signed-id-token')).resolves.toEqual(payload);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.example.com/api/v1/auth/google',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        body: JSON.stringify({ idToken: 'signed-id-token' }),
      }),
    );
  });
});
