/** API client for partner-admin Iqama Rules endpoints. */
import { apiFetch } from '../api/api-client';
import type {
  IqamaCatalog,
  IqamaPreviewResponse,
  IqamaRuleVersion,
  IqamaRulesConfig,
  RuleSet,
} from '../types/iqama-rules';

const BASE = '/api/v1/partner/admin/iqama-rules';
const JSON_HEADERS = { 'Content-Type': 'application/json' };
export const fetchIqamaRules = () => apiFetch<IqamaRulesConfig>(BASE);
export const fetchIqamaCatalog = async () => {
  try {
    return await apiFetch<IqamaCatalog>(`${BASE}/catalog`);
  } catch (error) {
    if (
      error instanceof Error &&
      'status' in error &&
      ((error as { status: number }).status === 404 || (error as { status: number }).status === 401)
    ) {
      throw new Error(
        'The engine does not expose the partner Iqama catalog yet. Deploy the catalog route or use a compatible engine version.',
      );
    }
    throw error;
  }
};
export const previewIqamaRules = (settings: RuleSet, effectiveFrom?: string) =>
  apiFetch<IqamaPreviewResponse>(`${BASE}/preview`, {
    method: 'POST',
    headers: JSON_HEADERS,
    body: JSON.stringify({ settings: JSON.stringify(settings), effectiveFrom }),
  });
export const saveIqamaRules = (
  settings: RuleSet,
  effectiveFrom: string,
  previewId: string,
  expectedRevision: number,
  extra: { reason?: string; acknowledgeConflicts?: boolean; requestHash?: string } = {},
) =>
  apiFetch<IqamaRuleVersion>(`${BASE}/base`, {
    method: 'PUT',
    headers: JSON_HEADERS,
    body: JSON.stringify({
      settings: JSON.stringify(settings),
      effectiveFrom,
      previewId,
      expectedRevision,
      ...(extra.reason?.trim() ? { reason: extra.reason.trim() } : {}),
      ...(extra.acknowledgeConflicts ? { acknowledgeConflicts: true } : {}),
      ...(extra.requestHash ? { requestHash: extra.requestHash } : {}),
    }),
  });
