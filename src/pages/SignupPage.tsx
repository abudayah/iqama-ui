import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ApiError, AuthError } from '../api/errors';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { LangToggle } from '../components/LangToggle';
import { MasjidPlaceSearch } from '../components/MasjidPlaceSearch';
import { TurnstileWidget } from '../components/TurnstileWidget';
import { useAddressGeocode } from '../hooks/useAddressGeocode';
import { extractPrimaryColorFromFile } from '../logic/extract-logo-color';
import {
  buildBrandThemeVars,
  DEFAULT_THEME_COLOR,
  normalizeThemeColor,
} from '../logic/masjid-theme';
import { slugifyMasjidName } from '../logic/slug';
import { normalizeWebsiteUrl } from '../logic/website-url';
import type { PlaceDetails } from '../services/places-service';
import {
  completeMasjidOnboarding,
  fetchMe,
  fetchMyAccessRequest,
  fetchOnboardingMasjids,
  loginWithGoogle,
  logout,
  principalFromLogin,
  registerAccount,
  resendVerificationEmail,
  submitAccessRequest,
  uploadOnboardingMasjidLogo,
  verifyEmailCode,
  type AccessRequestRecord,
  type OnboardingMasjidOption,
} from '../services/auth-service';
import { setSessionState } from '../store/session-store';

type SignupStep = 'account' | 'verify' | 'masjid' | 'pending';
type MasjidMode = 'existing' | 'new';

const INPUT_CLASS =
  'mt-1.5 block min-h-[44px] w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10';

const MAX_LOGO_BYTES = 2 * 1024 * 1024;
const ACCEPTED_LOGO_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

function detectBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Vancouver';
  } catch {
    return 'America/Vancouver';
  }
}

export function SignupPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [step, setStep] = useState<SignupStep>('account');
  const [masjidMode, setMasjidMode] = useState<MasjidMode>('existing');
  const [initializing, setInitializing] = useState(true);
  const [error, setError] = useState('');
  const [statusNotice, setStatusNotice] = useState('');

  // Step 1: Account & Turnstile
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const turnstileEnabled = Boolean(import.meta.env.VITE_TURNSTILE_SITE_KEY);

  // Step 1b: Email verification
  const [verifyCode, setVerifyCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Step 2a: Existing masjid
  const [masjids, setMasjids] = useState<OnboardingMasjidOption[]>([]);
  const [selectedMasjidId, setSelectedMasjidId] = useState('');
  const [joinMessage, setJoinMessage] = useState('');

  // Step 2b: New masjid
  const [newMasjidExpanded, setNewMasjidExpanded] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null);
  const [masjidName, setMasjidName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [slugEditorOpen, setSlugEditorOpen] = useState(false);
  const [locationDetailsOpen, setLocationDetailsOpen] = useState(false);
  const [address, setAddress] = useState('');
  const [addressDirty, setAddressDirty] = useState(false);
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [timezone, setTimezone] = useState(detectBrowserTimezone);
  const [themeColor, setThemeColor] = useState(DEFAULT_THEME_COLOR);
  const [colorAutoExtracted, setColorAutoExtracted] = useState(false);

  // Step 3: Pending
  const [submittingMasjid, setSubmittingMasjid] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [pendingRequest, setPendingRequest] = useState<AccessRequestRecord | null>(null);
  const [submittedMasjidName, setSubmittedMasjidName] = useState('');

  const handleGeocodeResolve = useCallback(
    ({ latitude: lat, longitude: lng }: { latitude: number; longitude: number }) => {
      setLatitude(String(lat));
      setLongitude(String(lng));
    },
    [],
  );

  const handlePlaceSelect = useCallback(
    (details: PlaceDetails) => {
      setMasjidName(details.name);
      if (!slugTouched) {
        setSlug(slugifyMasjidName(details.name));
      }
      setAddress(details.address);
      setAddressDirty(false);
      setLatitude(String(details.latitude));
      setLongitude(String(details.longitude));
      if (details.websiteUrl) {
        setWebsiteUrl(details.websiteUrl);
      }
      if (details.timezone) {
        setTimezone(details.timezone);
      }
      setNewMasjidExpanded(true);
    },
    [slugTouched],
  );

  const { lookingUp, matchedName, lookupError, lookupNow } = useAddressGeocode({
    address,
    dirty: step === 'masjid' && masjidMode === 'new' && addressDirty,
    onResolve: handleGeocodeResolve,
  });

  useEffect(() => {
    if (!logoFile) {
      setLogoPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(logoFile);
    setLogoPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [logoFile]);

  const loadStep2Data = useCallback(async () => {
    try {
      const [list, reqRes] = await Promise.all([
        fetchOnboardingMasjids(),
        fetchMyAccessRequest().catch(() => ({ request: null })),
      ]);
      setMasjids(list);
      if (list.length > 0 && list[0]) {
        setSelectedMasjidId((prev) => prev || String(list[0]!.id));
      } else {
        setMasjidMode('new');
      }
      if (reqRes.request && reqRes.request.status === 'PENDING') {
        setPendingRequest(reqRes.request);
        setSubmittedMasjidName(
          reqRes.request.requestedMasjid?.name ?? reqRes.request.requestedMasjidName ?? '',
        );
        setStep('pending');
      } else {
        setStep('masjid');
      }
    } catch {
      setStep('masjid');
    }
  }, []);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  useEffect(() => {
    let active = true;
    const verifyParam = searchParams.get('verify');
    const emailParam = searchParams.get('email');

    if (verifyParam && emailParam) {
      setEmail(emailParam);
      verifyEmailCode({ email: emailParam, code: verifyParam })
        .then(async (response) => {
          if (!active) return;
          const principal = principalFromLogin(response);
          setSessionState(principal, principal.masjidId);
          if (
            principal.role !== 'PLATFORM_ADMIN' &&
            principal.masjidStatus === 'PENDING_APPROVAL'
          ) {
            setStep('pending');
            return;
          }
          if (principal.role !== 'PENDING_USER' || principal.masjidId !== null) {
            navigate('/admin', { replace: true });
            return;
          }
          await loadStep2Data();
        })
        .catch((err) => {
          if (!active) return;
          setError(err instanceof Error ? err.message : t('signup.verifyFailed'));
          setStep('verify');
        })
        .finally(() => {
          if (active) setInitializing(false);
        });
      return () => {
        active = false;
      };
    }

    fetchMe()
      .then(async (principal) => {
        if (!active) return;
        setSessionState(principal, principal.masjidId);
        if (principal.role !== 'PLATFORM_ADMIN' && principal.masjidStatus === 'PENDING_APPROVAL') {
          setStep('pending');
          return;
        }
        if (principal.role !== 'PENDING_USER' || principal.masjidId !== null) {
          navigate('/admin', { replace: true });
          return;
        }
        if (principal.emailVerified === false) {
          setEmail(principal.email);
          setStep('verify');
          return;
        }
        await loadStep2Data();
      })
      .catch(() => {
        if (active) setStep('account');
      })
      .finally(() => {
        if (active) setInitializing(false);
      });
    return () => {
      active = false;
    };
  }, [loadStep2Data, navigate, searchParams, t]);

  async function handleAccountSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!displayName.trim() || !email.trim() || !password) return;
    if (turnstileEnabled && !turnstileToken) return;
    setAuthBusy(true);
    setError('');
    try {
      const response = await registerAccount({
        displayName: displayName.trim(),
        email: email.trim(),
        password,
        ...(turnstileToken ? { turnstileToken } : {}),
      });
      const principal = principalFromLogin(response);
      setSessionState(principal, principal.masjidId);
      if (response.emailVerificationRequired || response.account.emailVerified === false) {
        setStep('verify');
        return;
      }
      if (principal.role !== 'PENDING_USER' || principal.masjidId !== null) {
        navigate('/admin', { replace: true });
        return;
      }
      await loadStep2Data();
    } catch (err) {
      setTurnstileToken(null);
      setTurnstileResetKey((k) => k + 1);
      if (err instanceof ApiError && err.status === 404) {
        setError(t('signup.emailRegisterUnavailable'));
      } else if (err instanceof ApiError && err.status === 429) {
        setError(t('api.tooManyRequests'));
      } else {
        setError(err instanceof Error ? err.message : t('signup.registerFailed'));
      }
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleVerifySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() || !verifyCode.trim()) return;
    setVerifying(true);
    setError('');
    setStatusNotice('');
    try {
      const response = await verifyEmailCode({ email: email.trim(), code: verifyCode.trim() });
      const principal = principalFromLogin(response);
      setSessionState(principal, principal.masjidId);
      if (principal.role !== 'PENDING_USER' || principal.masjidId !== null) {
        navigate('/admin', { replace: true });
        return;
      }
      await loadStep2Data();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('signup.verifyFailed'));
    } finally {
      setVerifying(false);
    }
  }

  async function handleResendVerification() {
    if (!email.trim() || resendCooldown > 0) return;
    setError('');
    setStatusNotice('');
    try {
      await resendVerificationEmail(email.trim());
      setResendCooldown(60);
      setStatusNotice(t('signup.resendSent', { email: email.trim() }));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('signup.resendFailed'));
    }
  }

  async function handleGoogleCredential(idToken: string) {
    setAuthBusy(true);
    setError('');
    try {
      const response = await loginWithGoogle(idToken);
      const principal = principalFromLogin(response);
      setSessionState(principal, principal.masjidId);
      if (principal.role !== 'PENDING_USER' || principal.masjidId !== null) {
        navigate('/admin', { replace: true });
        return;
      }
      await loadStep2Data();
    } catch (err) {
      if (err instanceof AuthError && err.status === 403) {
        setError(t('auth.googleSignupDisabled'));
      } else if (err instanceof ApiError && err.status === 429) {
        setError(t('api.tooManyRequests'));
      } else {
        setError(err instanceof Error ? err.message : t('signup.registerFailed'));
      }
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleLogoChange(file: File | undefined) {
    setError('');
    if (!file) return;
    if (!ACCEPTED_LOGO_TYPES.has(file.type)) {
      setError(t('logo.invalidType'));
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setError(t('logo.tooLarge'));
      return;
    }
    setLogoFile(file);
    const extracted = await extractPrimaryColorFromFile(file);
    setThemeColor(extracted);
    setColorAutoExtracted(true);
  }

  async function handleExistingMasjidSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedMasjidId || joinMessage.trim().length < 10) return;
    setSubmittingMasjid(true);
    setError('');
    try {
      const res = await submitAccessRequest({
        masjidId: Number(selectedMasjidId),
        message: joinMessage.trim(),
      });
      setPendingRequest(res.request);
      setSubmittedMasjidName(
        res.request.requestedMasjid?.name ??
          masjids.find((m) => String(m.id) === selectedMasjidId)?.name ??
          '',
      );
      setStep('pending');
    } catch (err) {
      setError(err instanceof Error ? err.message : t('onboarding.submitFailed'));
    } finally {
      setSubmittingMasjid(false);
    }
  }

  async function handleNewMasjidSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const resolvedTimezone = timezone.trim() || detectBrowserTimezone();
    const resolvedSlug = slugifyMasjidName(slug || masjidName);
    if (!masjidName.trim() || !resolvedSlug || !resolvedTimezone) return;

    const normalizedWebsite = normalizeWebsiteUrl(websiteUrl);
    if (!normalizedWebsite.valid) {
      setError(t('signup.websiteInvalid'));
      return;
    }

    setSubmittingMasjid(true);
    setError('');
    try {
      const res = await completeMasjidOnboarding({
        name: masjidName.trim(),
        slug: resolvedSlug,
        ...(address.trim() ? { address: address.trim() } : {}),
        ...(normalizedWebsite.value ? { websiteUrl: normalizedWebsite.value } : {}),
        latitude: Number(latitude),
        longitude: Number(longitude),
        timezone: resolvedTimezone,
        themeColor: normalizeThemeColor(themeColor),
      });
      if (logoFile) {
        try {
          await uploadOnboardingMasjidLogo(logoFile);
        } catch {
          // Best-effort: logo can also be uploaded in Masjid Settings after approval.
        }
      }
      setSubmittedMasjidName(res.masjid.name);
      setStep('pending');
    } catch (err) {
      setError(err instanceof Error ? err.message : t('signup.masjidSubmitFailed'));
    } finally {
      setSubmittingMasjid(false);
    }
  }

  async function handleCheckStatus() {
    setCheckingStatus(true);
    setError('');
    setStatusNotice('');
    try {
      const updated = await fetchMe();
      if (
        updated.role !== 'PENDING_USER' &&
        updated.masjidId !== null &&
        updated.masjidStatus !== 'PENDING_APPROVAL'
      ) {
        setSessionState(updated, updated.masjidId);
        navigate('/admin', { replace: true });
        return;
      }
      setStatusNotice(t('onboarding.stillPending'));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('onboarding.submitFailed'));
    } finally {
      setCheckingStatus(false);
    }
  }

  async function handleSignOut() {
    try {
      await logout();
    } finally {
      setSessionState(null);
      setPendingRequest(null);
      setStep('account');
    }
  }

  const themeVars = buildBrandThemeVars(themeColor);
  const currentStepNumber = step === 'account' || step === 'verify' ? 1 : step === 'masjid' ? 2 : 3;

  return (
    <div
      dir={i18n.dir(i18n.language)}
      style={themeVars}
      className="min-h-screen bg-gray-50 text-gray-900"
    >
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-base font-bold tracking-tight text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-sm font-bold text-white">
              I
            </span>
            <span>Iqama</span>
          </Link>

          <div className="flex items-center gap-3">
            <LangToggle />
            <Link
              to="/admin"
              className="inline-flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900"
            >
              {t('gate.signIn')}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Progress indicator */}
        <nav aria-label={t('signup.progressAria')} className="mb-8">
          <ol className="grid grid-cols-3 gap-2 border-b border-gray-200 pb-4 text-sm">
            {[
              { num: 1, label: t('signup.stepAccount') },
              { num: 2, label: t('signup.stepMasjid') },
              { num: 3, label: t('signup.stepApproval') },
            ].map((item) => {
              const active = currentStepNumber === item.num;
              const done = currentStepNumber > item.num;
              return (
                <li
                  key={item.num}
                  className={[
                    'flex items-center gap-2 font-medium',
                    active ? 'text-brand-600' : done ? 'text-gray-900' : 'text-gray-400',
                  ].join(' ')}
                >
                  <span
                    className={[
                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums',
                      active
                        ? 'bg-brand-500 text-white'
                        : done
                          ? 'bg-gray-900 text-white'
                          : 'bg-gray-200 text-gray-600',
                    ].join(' ')}
                  >
                    {done ? '✓' : item.num}
                  </span>
                  <span className="truncate">{item.label}</span>
                </li>
              );
            })}
          </ol>
        </nav>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {error}
          </div>
        )}

        {statusNotice && (
          <div
            role="status"
            className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
          >
            {statusNotice}
          </div>
        )}

        {initializing ? (
          <div
            role="status"
            className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500"
          >
            {t('common.loading')}
          </div>
        ) : step === 'account' ? (
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-theme-sm sm:p-8">
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
              {t('signup.accountTitle')}
            </h1>
            <p className="mt-2 max-w-[60ch] text-sm leading-6 text-gray-600">
              {t('signup.accountSubtitle')}
            </p>

            <div className="mt-6 max-w-full overflow-hidden">
              <GoogleSignInButton
                onCredential={(token) => void handleGoogleCredential(token)}
                disabled={authBusy}
              />
            </div>

            {import.meta.env.VITE_GOOGLE_CLIENT_ID && (
              <div
                className="my-5 flex items-center gap-3 text-xs text-gray-400"
                aria-hidden="true"
              >
                <span className="h-px flex-1 bg-gray-200" />
                <span>{t('signup.orEmail')}</span>
                <span className="h-px flex-1 bg-gray-200" />
              </div>
            )}

            <form onSubmit={handleAccountSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="signup-name" className="block text-sm font-medium text-gray-700">
                  {t('signup.fullNameLabel')}
                </label>
                <input
                  id="signup-name"
                  type="text"
                  required
                  minLength={2}
                  autoComplete="name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Bilal Ahmad"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="signup-email" className="block text-sm font-medium text-gray-700">
                  {t('signup.emailLabel')}
                </label>
                <input
                  id="signup-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="imam@masjid.ca"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor="signup-password"
                  className="block text-sm font-medium text-gray-700"
                >
                  {t('signup.passwordLabel')}
                </label>
                <input
                  id="signup-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <TurnstileWidget onToken={setTurnstileToken} resetKey={turnstileResetKey} />

              <button
                type="submit"
                disabled={
                  authBusy ||
                  !displayName.trim() ||
                  !email.trim() ||
                  password.length < 8 ||
                  (turnstileEnabled && !turnstileToken)
                }
                className="mt-2 min-h-[44px] w-full rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white shadow-theme-xs transition-colors hover:bg-brand-600 disabled:opacity-50"
              >
                {authBusy ? t('signup.creatingAccount') : t('signup.continueButton')}
              </button>
            </form>
          </section>
        ) : step === 'verify' ? (
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-theme-sm sm:p-8">
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
              {t('signup.verifyTitle')}
            </h1>
            <p className="mt-2 max-w-[60ch] text-sm leading-6 text-gray-600">
              {t('signup.verifySubtitle', {
                email: email.trim(),
                sender: 'noreply@theisbc.ca',
              })}
            </p>

            <form onSubmit={handleVerifySubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="signup-verify-code"
                  className="block text-sm font-medium text-gray-700"
                >
                  {t('signup.verifyCodeLabel')}
                </label>
                <input
                  id="signup-verify-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  required
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value)}
                  placeholder={t('signup.verifyCodePlaceholder')}
                  className={INPUT_CLASS + ' font-mono tabular-nums'}
                />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  disabled={verifying || !verifyCode.trim()}
                  className="min-h-[44px] flex-1 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white shadow-theme-xs transition-colors hover:bg-brand-600 disabled:opacity-50"
                >
                  {verifying ? t('signup.verifying') : t('signup.verifyButton')}
                </button>
                <button
                  type="button"
                  disabled={resendCooldown > 0}
                  onClick={() => void handleResendVerification()}
                  className="min-h-[44px] rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50"
                >
                  {resendCooldown > 0
                    ? t('signup.resendCooldown', { seconds: resendCooldown })
                    : t('signup.resendCode')}
                </button>
              </div>
            </form>
          </section>
        ) : step === 'masjid' ? (
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-theme-sm sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
                  {t('signup.masjidTitle')}
                </h1>
                <p className="mt-2 max-w-[60ch] text-sm leading-6 text-gray-600">
                  {t('signup.masjidSubtitle')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="min-h-[44px] shrink-0 rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
              >
                {t('onboarding.signOut')}
              </button>
            </div>

            {/* Connected segmented control */}
            <div
              role="tablist"
              aria-label={t('signup.masjidModeAria')}
              className="mt-6 grid grid-cols-2 rounded-xl border border-gray-200 bg-gray-100 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={masjidMode === 'existing'}
                onClick={() => setMasjidMode('existing')}
                className={[
                  'min-h-[44px] rounded-lg px-3 text-sm font-medium transition-colors',
                  masjidMode === 'existing'
                    ? 'bg-white text-gray-900 shadow-theme-xs'
                    : 'text-gray-600 hover:text-gray-900',
                ].join(' ')}
              >
                {t('signup.joinExistingTab')}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={masjidMode === 'new'}
                onClick={() => setMasjidMode('new')}
                className={[
                  'min-h-[44px] rounded-lg px-3 text-sm font-medium transition-colors',
                  masjidMode === 'new'
                    ? 'bg-white text-gray-900 shadow-theme-xs'
                    : 'text-gray-600 hover:text-gray-900',
                ].join(' ')}
              >
                {t('signup.registerNewTab')}
              </button>
            </div>

            {masjidMode === 'existing' ? (
              <form onSubmit={handleExistingMasjidSubmit} className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="signup-existing-masjid"
                    className="block text-sm font-medium text-gray-700"
                  >
                    {t('onboarding.chooseMasjid')}
                  </label>
                  <select
                    id="signup-existing-masjid"
                    required
                    value={selectedMasjidId}
                    onChange={(e) => setSelectedMasjidId(e.target.value)}
                    className={INPUT_CLASS}
                  >
                    <option value="" disabled>
                      {t('onboarding.chooseMasjidPlaceholder')}
                    </option>
                    {masjids.map((m) => (
                      <option key={m.id} value={String(m.id)}>
                        {m.address ? `${m.name} — ${m.address}` : m.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="signup-join-message"
                    className="block text-sm font-medium text-gray-700"
                  >
                    {t('onboarding.whoAreYou')}
                  </label>
                  <textarea
                    id="signup-join-message"
                    required
                    minLength={10}
                    maxLength={500}
                    rows={3}
                    value={joinMessage}
                    onChange={(e) => setJoinMessage(e.target.value)}
                    placeholder={t('onboarding.whoAreYouPlaceholder')}
                    className={INPUT_CLASS + ' min-h-[100px] resize-y'}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingMasjid || !selectedMasjidId || joinMessage.trim().length < 10}
                  className="min-h-[44px] w-full rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white shadow-theme-xs transition-colors hover:bg-brand-600 disabled:opacity-50"
                >
                  {submittingMasjid
                    ? t('onboarding.submittingRequest')
                    : t('onboarding.submitRequest')}
                </button>
              </form>
            ) : (
              <form onSubmit={handleNewMasjidSubmit} className="mt-6 space-y-5">
                <div className={newMasjidExpanded ? 'border-b border-gray-100 pb-5' : ''}>
                  <MasjidPlaceSearch id="signup-place-search" onSelect={handlePlaceSelect} />
                </div>

                {!newMasjidExpanded ? (
                  <button
                    type="button"
                    onClick={() => setNewMasjidExpanded(true)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900"
                  >
                    <svg
                      className="h-4 w-4 text-gray-400"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M12 5v14" />
                      <path d="M5 12h14" />
                    </svg>
                    <span>{t('signup.enterManuallyButton')}</span>
                  </button>
                ) : (
                  <>
                    {/* Logo preview and styled upload control */}
                    <div className="flex flex-col gap-4 border-b border-gray-100 pb-5 sm:flex-row sm:items-center">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 text-xl font-semibold text-gray-500">
                        {logoPreviewUrl ? (
                          <img
                            src={logoPreviewUrl}
                            alt=""
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          (masjidName.trim().slice(0, 1) || 'M').toUpperCase()
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-2">
                        <p className="text-sm font-medium text-gray-700">{t('signup.logoLabel')}</p>
                        <input
                          id="signup-logo"
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) => void handleLogoChange(e.target.files?.[0])}
                          className="peer sr-only"
                        />
                        <label
                          htmlFor="signup-logo"
                          className="inline-flex min-h-[44px] cursor-pointer items-center rounded-lg border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-700 shadow-theme-xs transition-colors duration-150 hover:bg-gray-50 peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500 peer-focus-visible:ring-offset-2"
                        >
                          {logoFile ? t('signup.changeLogoButton') : t('signup.uploadLogoButton')}
                        </label>
                        <p className="text-xs text-gray-500">
                          {logoFile?.name ?? t('signup.logoHint')}
                        </p>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="signup-masjid-name"
                        className="block text-sm font-medium text-gray-700"
                      >
                        {t('signup.masjidNameLabel')}
                      </label>
                      <input
                        id="signup-masjid-name"
                        required
                        minLength={2}
                        value={masjidName}
                        onChange={(e) => {
                          const val = e.target.value;
                          setMasjidName(val);
                          if (!slugTouched) setSlug(slugifyMasjidName(val));
                        }}
                        placeholder="Masjid al-Hidayah"
                        className={INPUT_CLASS}
                      />
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2.5">
                        <span className="min-w-0">
                          <span className="mb-0.5 block text-[11px] font-medium text-gray-500">
                            {t('signup.publicUrlLabel')}
                          </span>
                          <code dir="ltr" className="block break-all text-xs text-gray-700">
                            {window.location.origin}/{slug || 'your-masjid'}
                          </code>
                        </span>
                        <button
                          type="button"
                          aria-expanded={slugEditorOpen}
                          onClick={() => setSlugEditorOpen((open) => !open)}
                          className="min-h-[44px] shrink-0 rounded-md px-2 text-sm font-semibold text-brand-600 transition-colors duration-150 hover:bg-white"
                        >
                          {slugEditorOpen ? t('signup.hideUrlEditor') : t('signup.editUrl')}
                        </button>
                      </div>
                      {slugEditorOpen && (
                        <div className="mt-2">
                          <label
                            htmlFor="signup-masjid-slug"
                            className="block text-sm font-medium text-gray-700"
                          >
                            {t('signup.customUrlLabel')}
                          </label>
                          <input
                            id="signup-masjid-slug"
                            required
                            pattern="[a-z0-9-]+"
                            value={slug}
                            onChange={(e) => {
                              setSlugTouched(true);
                              setSlug(slugifyMasjidName(e.target.value));
                            }}
                            placeholder="masjid-al-hidayah"
                            className={INPUT_CLASS + ' font-mono'}
                          />
                        </div>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="signup-address"
                        className="block text-sm font-medium text-gray-700"
                      >
                        {t('signup.addressLabel')}
                      </label>
                      <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                        <input
                          id="signup-address"
                          required
                          value={address}
                          onChange={(e) => {
                            setAddressDirty(true);
                            setAddress(e.target.value);
                          }}
                          placeholder="2626 Kingsway Ave, Port Coquitlam, BC"
                          className="block min-h-[44px] flex-1 rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
                        />
                        <button
                          type="button"
                          onClick={lookupNow}
                          disabled={lookingUp || address.trim().length < 5}
                          className="min-h-[44px] shrink-0 rounded-lg border border-gray-300 bg-white px-3.5 text-sm font-medium text-gray-700 shadow-theme-xs transition-colors hover:bg-gray-50 disabled:opacity-50"
                        >
                          {lookingUp ? t('signup.findingCoordinates') : t('signup.findCoordinates')}
                        </button>
                      </div>
                      {matchedName && !lookingUp && (
                        <p className="mt-1.5 text-xs text-emerald-700" role="status">
                          {t('signup.coordinatesMatched', { name: matchedName })}
                        </p>
                      )}
                      {lookupError && !lookingUp && (
                        <p className="mt-1.5 text-xs text-amber-700" role="status">
                          {lookupError}
                        </p>
                      )}
                    </div>

                    <details
                      open={locationDetailsOpen || Boolean(lookupError)}
                      onToggle={(e) => setLocationDetailsOpen(e.currentTarget.open)}
                      className="rounded-xl border border-gray-200 bg-gray-50/60 px-4 py-3"
                    >
                      <summary className="min-h-[44px] cursor-pointer py-2 text-sm font-semibold text-gray-800">
                        {t('signup.locationDetailsTitle')}
                      </summary>
                      <div className="mt-3 space-y-4">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="signup-latitude"
                              className="block text-sm font-medium text-gray-700"
                            >
                              {t('signup.latitudeLabel')}
                            </label>
                            <input
                              id="signup-latitude"
                              required
                              type="number"
                              min="-90"
                              max="90"
                              step="any"
                              value={latitude}
                              onChange={(e) => setLatitude(e.target.value)}
                              placeholder="49.2652047"
                              className={INPUT_CLASS + ' tabular-nums'}
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="signup-longitude"
                              className="block text-sm font-medium text-gray-700"
                            >
                              {t('signup.longitudeLabel')}
                            </label>
                            <input
                              id="signup-longitude"
                              required
                              type="number"
                              min="-180"
                              max="180"
                              step="any"
                              value={longitude}
                              onChange={(e) => setLongitude(e.target.value)}
                              placeholder="-122.7789"
                              className={INPUT_CLASS + ' tabular-nums'}
                            />
                          </div>
                        </div>
                      </div>
                    </details>
                    <div>
                      <label
                        htmlFor="signup-website"
                        className="block text-sm font-medium text-gray-700"
                      >
                        {t('signup.websiteLabel')}
                      </label>
                      <input
                        id="signup-website"
                        type="url"
                        value={websiteUrl}
                        onChange={(e) => setWebsiteUrl(e.target.value)}
                        placeholder={t('signup.websitePlaceholder')}
                        className={INPUT_CLASS}
                      />
                      <p className="mt-1.5 text-xs text-gray-500">{t('signup.websiteHint')}</p>
                    </div>
                    <div>
                      <label
                        htmlFor="signup-theme-color"
                        className="block text-sm font-medium text-gray-700"
                      >
                        {t('signup.themeColorLabel')}
                      </label>
                      <div className="mt-1.5 flex min-h-[44px] items-center gap-3 rounded-lg border border-gray-300 bg-white px-3 py-1.5">
                        <input
                          id="signup-theme-color"
                          type="color"
                          value={themeColor}
                          onChange={(e) => {
                            setThemeColor(normalizeThemeColor(e.target.value));
                            setColorAutoExtracted(false);
                          }}
                          className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                        />
                        <span className="font-mono text-sm text-gray-800">{themeColor}</span>
                        {colorAutoExtracted && (
                          <span className="ms-auto text-xs text-gray-500">
                            {t('signup.autoFromLogo')}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={
                        submittingMasjid ||
                        !masjidName.trim() ||
                        !slug.trim() ||
                        !latitude ||
                        !longitude
                      }
                      className="min-h-[44px] w-full rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white shadow-theme-xs transition-colors hover:bg-brand-600 disabled:opacity-50"
                    >
                      {submittingMasjid
                        ? t('signup.submittingMasjid')
                        : t('signup.submitMasjidButton')}
                    </button>
                  </>
                )}
              </form>
            )}
          </section>
        ) : (
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-theme-sm sm:p-8">
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
              {t('signup.pendingTitle')}
            </h1>
            <p className="mt-2 max-w-[60ch] text-sm leading-6 text-gray-600">
              {t('signup.pendingBody', {
                masjid:
                  submittedMasjidName ||
                  pendingRequest?.requestedMasjid?.name ||
                  pendingRequest?.requestedMasjidName ||
                  t('signup.yourMasjidFallback'),
                email: 'noreply@theisbc.ca',
              })}
            </p>

            <div className="mt-6 space-y-4">
              <h2 className="text-base font-semibold text-gray-900">
                {t('signup.whatHappensNextTitle')}
              </h2>
              <ol className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  t('signup.nextStepReview'),
                  t('signup.nextStepEmail'),
                  t('signup.nextStepSetup'),
                ].map((label, index) => (
                  <li
                    key={label}
                    className="flex min-w-0 items-start gap-3 rounded-xl bg-gray-50 p-3"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                      {index + 1}
                    </span>
                    <span className="pt-1 text-sm leading-5 text-gray-700">{label}</span>
                  </li>
                ))}
              </ol>
              <Link
                to="/how-to"
                className="inline-flex min-h-[44px] items-center font-medium text-brand-600 underline-offset-4 hover:underline"
              >
                {t('signup.howToLink')}
              </Link>
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => void handleCheckStatus()}
                disabled={checkingStatus}
                className="min-h-[44px] flex-1 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-brand-600 disabled:opacity-50"
              >
                {checkingStatus ? t('onboarding.checkingStatus') : t('onboarding.checkStatus')}
              </button>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="min-h-[44px] rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors duration-150 hover:bg-gray-50"
              >
                {t('onboarding.signOut')}
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
