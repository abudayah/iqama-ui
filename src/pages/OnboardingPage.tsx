import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchMyAccessRequest,
  fetchOnboardingMasjids,
  fetchMe,
  logout,
  submitAccessRequest,
  type AccessRequestRecord,
  type OnboardingMasjidOption,
} from '../services/auth-service';
import { getSessionState, setSessionState } from '../store/session-store';

const INPUT_CLASS =
  'mt-1.5 block min-h-[44px] w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10';

const OTHER_MASJID_VALUE = '__other__';

export function OnboardingPage() {
  const { t } = useTranslation();
  const principal = getSessionState().principal;
  const [masjids, setMasjids] = useState<OnboardingMasjidOption[]>([]);
  const [existingRequest, setExistingRequest] = useState<AccessRequestRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  const [selectedMasjid, setSelectedMasjid] = useState('');
  const [otherMasjidName, setOtherMasjidName] = useState('');
  const [message, setMessage] = useState('');

  const [saving, setSaving] = useState(false);
  const [checking, setChecking] = useState(false);
  const [statusNotice, setStatusNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [masjidList, requestRes] = await Promise.all([
          fetchOnboardingMasjids(),
          fetchMyAccessRequest(),
        ]);
        if (!active) return;
        setMasjids(masjidList);
        const req = requestRes.request;
        setExistingRequest(req);
        if (req) {
          setSelectedMasjid(
            req.requestedMasjidId ? String(req.requestedMasjidId) : OTHER_MASJID_VALUE,
          );
          setOtherMasjidName(req.requestedMasjidName ?? '');
          setMessage(req.message);
        } else if (masjidList.length === 1 && masjidList[0]) {
          setSelectedMasjid(String(masjidList[0].id));
        }
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : t('onboarding.submitFailed'));
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [t]);

  async function signOut() {
    try {
      await logout();
    } finally {
      setSessionState(null);
    }
  }

  async function checkApprovalStatus() {
    setChecking(true);
    setStatusNotice('');
    setError('');
    try {
      const updated = await fetchMe();
      if (updated.role !== 'PENDING_USER' || updated.masjidId !== null) {
        setSessionState(updated, updated.masjidId);
        return;
      }
      const res = await fetchMyAccessRequest();
      setExistingRequest(res.request);
      setStatusNotice(t('onboarding.stillPending'));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('onboarding.submitFailed'));
    } finally {
      setChecking(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setStatusNotice('');
    try {
      const isOther = selectedMasjid === OTHER_MASJID_VALUE;
      const res = await submitAccessRequest({
        ...(isOther
          ? { requestedMasjidName: otherMasjidName.trim() }
          : { masjidId: Number(selectedMasjid) }),
        message: message.trim(),
      });
      setExistingRequest(res.request);
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('onboarding.submitFailed'));
    } finally {
      setSaving(false);
    }
  }

  const trimmedMessage = message.trim();
  const isOther = selectedMasjid === OTHER_MASJID_VALUE;
  const hasMasjidSelection = isOther ? otherMasjidName.trim().length >= 2 : selectedMasjid !== '';
  const canSubmit = !saving && hasMasjidSelection && trimmedMessage.length >= 10;

  const showPendingCard = existingRequest?.status === 'PENDING' && !editing;
  const requestedMasjidDisplay =
    existingRequest?.requestedMasjid?.name ?? existingRequest?.requestedMasjidName ?? '—';

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <section className="w-full max-w-xl rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-sm sm:p-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              {t('onboarding.eyebrow')}
            </p>
            <h1 className="mt-2 text-2xl font-semibold text-gray-900">
              {showPendingCard ? t('onboarding.pendingTitle') : t('onboarding.requestTitle')}
            </h1>
            <p className="mt-2 text-sm leading-6 text-gray-600">
              {showPendingCard
                ? t('onboarding.pendingDescription')
                : t('onboarding.requestDescription')}
            </p>
            {principal?.email && (
              <p className="mt-2 text-xs text-gray-500">
                {principal.displayName
                  ? `${principal.displayName} (${principal.email})`
                  : principal.email}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => void signOut()}
            className="min-h-[44px] shrink-0 rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            {t('onboarding.signOut')}
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {error}
          </div>
        )}

        {statusNotice && (
          <div
            role="status"
            className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
          >
            {statusNotice}
          </div>
        )}

        {loading ? (
          <p role="status" className="py-8 text-center text-sm text-gray-500">
            {t('onboarding.loadingMasjids')}
          </p>
        ) : showPendingCard ? (
          <div className="space-y-5">
            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-sm">
              <div className="mb-3">
                <p className="text-xs font-medium uppercase tracking-wide text-amber-800">
                  {t('onboarding.requestedMasjidLabel')}
                </p>
                <p className="mt-1 font-medium text-gray-900">{requestedMasjidDisplay}</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-amber-800">
                  {t('onboarding.yourMessageLabel')}
                </p>
                <p className="mt-1 whitespace-pre-wrap text-gray-700">{existingRequest.message}</p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => void checkApprovalStatus()}
                disabled={checking}
                className="min-h-[44px] flex-1 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
              >
                {checking ? t('onboarding.checkingStatus') : t('onboarding.checkStatus')}
              </button>
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="min-h-[44px] rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                {t('onboarding.editRequest')}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-5">
            {existingRequest?.status === 'REJECTED' && (
              <div
                role="status"
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              >
                <p className="font-semibold">{t('onboarding.rejectedTitle')}</p>
                <p className="mt-1">{t('onboarding.rejectedDescription')}</p>
                {existingRequest.reviewNote && (
                  <p className="mt-2 rounded-lg bg-white/80 px-3 py-2 text-xs text-rose-900">
                    {existingRequest.reviewNote}
                  </p>
                )}
              </div>
            )}

            <div>
              <label
                htmlFor="onboarding-masjid"
                className="block text-sm font-medium text-gray-700"
              >
                {t('onboarding.chooseMasjid')}
              </label>
              <select
                id="onboarding-masjid"
                required
                value={selectedMasjid}
                onChange={(e) => setSelectedMasjid(e.target.value)}
                className={INPUT_CLASS}
              >
                <option value="" disabled>
                  {t('onboarding.chooseMasjidPlaceholder')}
                </option>
                {masjids.map((masjid) => (
                  <option key={masjid.id} value={String(masjid.id)}>
                    {masjid.address ? `${masjid.name} — ${masjid.address}` : masjid.name}
                  </option>
                ))}
                <option value={OTHER_MASJID_VALUE}>{t('onboarding.otherMasjidOption')}</option>
              </select>
            </div>

            {isOther && (
              <div>
                <label
                  htmlFor="onboarding-other-masjid"
                  className="block text-sm font-medium text-gray-700"
                >
                  {t('onboarding.otherMasjidName')}
                </label>
                <input
                  id="onboarding-other-masjid"
                  required
                  minLength={2}
                  maxLength={120}
                  value={otherMasjidName}
                  onChange={(e) => setOtherMasjidName(e.target.value)}
                  placeholder={t('onboarding.otherMasjidPlaceholder')}
                  className={INPUT_CLASS}
                />
              </div>
            )}

            <div>
              <label
                htmlFor="onboarding-message"
                className="block text-sm font-medium text-gray-700"
              >
                {t('onboarding.whoAreYou')}
              </label>
              <textarea
                id="onboarding-message"
                required
                minLength={10}
                maxLength={500}
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t('onboarding.whoAreYouPlaceholder')}
                className={INPUT_CLASS + ' min-h-[110px] resize-y'}
              />
              <div className="mt-1.5 flex items-center justify-between text-xs text-gray-500">
                <span>{t('onboarding.whoAreYouHint')}</span>
                <span>{message.length}/500</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={!canSubmit}
                className="min-h-[46px] flex-1 rounded-lg bg-brand-500 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
              >
                {saving ? t('onboarding.submittingRequest') : t('onboarding.submitRequest')}
              </button>
              {editing && (
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="min-h-[46px] rounded-lg border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}
        <p className="mt-6 border-t border-gray-100 pt-4 text-center text-xs text-gray-500">
          <a
            href="/how-to"
            className="inline-flex min-h-[44px] items-center font-medium text-brand-600 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            {t('onboarding.howToLink')}
          </a>
        </p>
      </section>
    </main>
  );
}
