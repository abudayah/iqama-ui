import { Override, OverridePayload } from '../types/index';
import { apiFetch } from '../api/api-client';

const BASE = '/api/v1/partner/admin/overrides';

export async function fetchOverrides(): Promise<Override[]> {
  return apiFetch<Override[]>(BASE);
}
export async function createOverride(payload: OverridePayload): Promise<Override> {
  return apiFetch<Override>(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}
export async function updateOverride(
  id: number,
  payload: Partial<OverridePayload>,
): Promise<Override> {
  return apiFetch<Override>(`${BASE}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}
export async function deleteOverride(id: number): Promise<void> {
  return apiFetch<void>(`${BASE}/${id}/delete`, { method: 'POST' });
}
