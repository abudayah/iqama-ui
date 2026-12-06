import { apiFetch } from '../api/api-client';
import type { PublicMasjid } from '../types/index';

export async function fetchPublicMasjids(signal?: AbortSignal): Promise<PublicMasjid[]> {
  return apiFetch<PublicMasjid[]>('/api/v1/masjids', signal ? { signal } : undefined);
}
