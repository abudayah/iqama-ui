import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAdminAuth } from '../components/AdminAuthGate';
import { MasjidOnboardingRequestsPanel } from '../components/MasjidOnboardingRequestsPanel';
import { MasjidLinksCard } from '../components/MasjidLinksCard';
import { MasjidPlaceSearch } from '../components/MasjidPlaceSearch';
import { useAddressGeocode } from '../hooks/useAddressGeocode';
import { normalizeThemeColor } from '../logic/masjid-theme';
import { slugifyMasjidName } from '../logic/slug';
import { normalizeWebsiteUrl } from '../logic/website-url';
import type { PlaceDetails } from '../services/places-service';
import {
  listMasjids,
  provisionMasjid,
  updateMasjid,
  listMasjidAdmins,
  listApiCredentials,
  createMasjidAdmin,
  updateMasjidAdmin,
  issueApiCredential,
  revokeApiCredential,
  listAccessRequests,
  approveAccessRequest,
  rejectAccessRequest,
  deleteMasjid,
  deleteMasjidAdmin,
  listAllPlatformUsers,
  deletePlatformUser,
  type PlatformMasjid,
  type MasjidStaffRole,
  type PlatformAdminRecord,
  type ApiCredentialRecord,
  type ApprovalRole,
  type PlatformAccessRequest,
  type PlatformUserRecord,
} from '../services/platform-service';

const INPUT_CLASS =
  'mt-1.5 block w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 min-h-[44px]';

function StatusBadge({
  status,
  active,
  activeLabel,
  inactiveLabel,
}: {
  status?: PlatformMasjid['status'];
  active: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
}) {
  const { t } = useTranslation();
  const value = status ?? (active ? 'ACTIVE' : 'SUSPENDED');
  const styles =
    value === 'ACTIVE'
      ? 'bg-emerald-50 text-emerald-700'
      : value === 'PENDING_APPROVAL'
        ? 'bg-amber-50 text-amber-800'
        : 'bg-rose-50 text-rose-700';
  const label =
    status === undefined && (activeLabel || inactiveLabel)
      ? active
        ? (activeLabel ?? t('masjidStatus.active'))
        : (inactiveLabel ?? t('masjidStatus.suspended'))
      : value === 'ACTIVE'
        ? t('masjidStatus.active')
        : value === 'PENDING_APPROVAL'
          ? t('masjidStatus.pending')
          : t('masjidStatus.suspended');
  const dot =
    value === 'ACTIVE'
      ? 'bg-emerald-500'
      : value === 'PENDING_APPROVAL'
        ? 'bg-amber-500'
        : 'bg-rose-500';
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
        styles,
      ].join(' ')}
    >
      <span aria-hidden="true" className={['h-1.5 w-1.5 rounded-full', dot].join(' ')} />
      {label}
    </span>
  );
}
type PlatformTab = 'overview' | 'onboarding' | 'access-requests' | 'masjids' | 'users';

export function PlatformPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { t } = useTranslation();
  const { principal, setActiveMasjidId } = useAdminAuth();
  const initialTabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState<PlatformTab>(() =>
    initialTabParam === 'overview' ||
    initialTabParam === 'onboarding' ||
    initialTabParam === 'access-requests' ||
    initialTabParam === 'masjids' ||
    initialTabParam === 'users'
      ? initialTabParam
      : 'overview',
  );
  const [masjids, setMasjids] = useState<PlatformMasjid[]>([]);
  const [accessRequests, setAccessRequests] = useState<PlatformAccessRequest[]>([]);
  const [requestChoices, setRequestChoices] = useState<
    Record<number, { masjidId: string; role: ApprovalRole; reviewNote: string }>
  >({});
  const [processingRequestId, setProcessingRequestId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const initialStatusParam = searchParams.get('status');
  const [statusFilter, setStatusFilter] = useState<
    'ALL' | 'ACTIVE' | 'PENDING_APPROVAL' | 'SUSPENDED'
  >(() =>
    initialStatusParam === 'ACTIVE' ||
    initialStatusParam === 'PENDING_APPROVAL' ||
    initialStatusParam === 'SUSPENDED'
      ? initialStatusParam
      : 'ALL',
  );

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (
      tabParam === 'overview' ||
      tabParam === 'onboarding' ||
      tabParam === 'access-requests' ||
      tabParam === 'masjids' ||
      tabParam === 'users'
    ) {
      setActiveTab(tabParam);
    }
    const statusParam = searchParams.get('status');
    if (
      statusParam === 'ALL' ||
      statusParam === 'ACTIVE' ||
      statusParam === 'PENDING_APPROVAL' ||
      statusParam === 'SUSPENDED'
    ) {
      setStatusFilter(statusParam);
    }
  }, [searchParams]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [allUsers, setAllUsers] = useState<PlatformUserRecord[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [confirmDeleteMasjidId, setConfirmDeleteMasjidId] = useState<number | null>(null);
  const [deletingMasjidId, setDeletingMasjidId] = useState<number | null>(null);
  const [confirmDeleteAdminId, setConfirmDeleteAdminId] = useState<number | null>(null);
  const [deletingAdminId, setDeletingAdminId] = useState<number | null>(null);
  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState<number | null>(null);
  const [deletingUserId, setDeletingUserId] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [showProvision, setShowProvision] = useState(false);
  const [oneTimeKey, setOneTimeKey] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [admins, setAdmins] = useState<PlatformAdminRecord[]>([]);
  const [credentials, setCredentials] = useState<ApiCredentialRecord[]>([]);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminRole, setAdminRole] = useState<MasjidStaffRole>('MASJID_ADMIN');
  const [resetAdminId, setResetAdminId] = useState<number | null>(null);
  const [resetPassword, setResetPassword] = useState('');
  const [credentialName, setCredentialName] = useState('Public display');
  const [form, setForm] = useState({
    name: '',
    address: '',
    websiteUrl: '',
    latitude: '',
    longitude: '',
    timezone: 'America/Vancouver',
    adminEmail: '',
    adminPassword: '',
  });
  const generatedSlug = slugifyMasjidName(form.name);
  const [provisionAddressDirty, setProvisionAddressDirty] = useState(false);
  const [provisionExpanded, setProvisionExpanded] = useState(false);
  const [provisionLocationOpen, setProvisionLocationOpen] = useState(false);

  const handleProvisionGeocode = useCallback(
    ({ latitude, longitude }: { latitude: number; longitude: number }) => {
      setForm((prev) => ({
        ...prev,
        latitude: String(latitude),
        longitude: String(longitude),
      }));
    },
    [],
  );

  const {
    lookingUp: lookingUpAddress,
    matchedName: matchedAddress,
    lookupError: addressLookupError,
    lookupNow: lookupProvisionAddress,
    reset: resetProvisionGeocode,
  } = useAddressGeocode({
    address: form.address,
    dirty: showProvision && provisionAddressDirty,
    onResolve: handleProvisionGeocode,
  });

  const closeProvisionModal = useCallback(() => {
    setShowProvision(false);
    setProvisionExpanded(false);
    setProvisionLocationOpen(false);
    setProvisionAddressDirty(false);
    resetProvisionGeocode();
    setError('');
  }, [resetProvisionGeocode]);

  const handleProvisionPlaceSelect = useCallback((details: PlaceDetails) => {
    setProvisionAddressDirty(false);
    setForm((prev) => ({
      ...prev,
      name: details.name,
      address: details.address,
      latitude: String(details.latitude),
      longitude: String(details.longitude),
      ...(details.websiteUrl ? { websiteUrl: details.websiteUrl } : {}),
      ...(details.timezone ? { timezone: details.timezone } : {}),
    }));
    setProvisionExpanded(true);
  }, []);

  async function refresh() {
    setLoading(true);
    setError('');
    try {
      const [items, pendingRequests] = await Promise.all([
        listMasjids(),
        listAccessRequests('PENDING').catch(() => [] as PlatformAccessRequest[]),
      ]);
      setMasjids(items);
      setAccessRequests(pendingRequests);
      const defaultMasjidId =
        items.find((m) => (m.status ?? (m.isActive ? 'ACTIVE' : 'SUSPENDED')) !== 'SUSPENDED')
          ?.id ?? items[0]?.id;
      setRequestChoices((prev) => {
        const next: Record<number, { masjidId: string; role: ApprovalRole; reviewNote: string }> =
          {};
        for (const req of pendingRequests) {
          const existing = prev[req.id];
          next[req.id] = existing ?? {
            masjidId: String(req.requestedMasjidId ?? defaultMasjidId ?? ''),
            role: 'MASJID_ADMIN',
            reviewNote: '',
          };
        }
        return next;
      });
      window.dispatchEvent(
        new CustomEvent<PlatformMasjid[]>('platform-masjids-updated', { detail: items }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load masjids.');
    } finally {
      setLoading(false);
    }
  }

  const loadAllUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const items = await listAllPlatformUsers();
      setAllUsers(items);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load users.');
    } finally {
      setUsersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'users') {
      void loadAllUsers();
    }
  }, [activeTab, loadAllUsers]);

  async function handleDeleteMasjid(m: PlatformMasjid) {
    setDeletingMasjidId(m.id);
    setError('');
    try {
      await deleteMasjid(m.id);
      setConfirmDeleteMasjidId(null);
      if (selected === m.id) {
        setSelected(null);
      }
      setStatusMessage(t('platformDelete.masjidDeletedNotice', { name: m.name }));
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to delete masjid.');
    } finally {
      setDeletingMasjidId(null);
    }
  }

  async function handleDeleteMasjidAdmin(masjidId: number, a: PlatformAdminRecord) {
    setDeletingAdminId(a.id);
    setError('');
    try {
      await deleteMasjidAdmin(masjidId, a.id);
      setConfirmDeleteAdminId(null);
      setStatusMessage(t('platformDelete.userDeletedNotice', { email: a.email }));
      await Promise.all([manage(masjidId), refresh()]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to delete user.');
    } finally {
      setDeletingAdminId(null);
    }
  }

  async function handleDeletePlatformUser(u: PlatformUserRecord) {
    setDeletingUserId(u.id);
    setError('');
    try {
      await deletePlatformUser(u.id);
      setConfirmDeleteUserId(null);
      setStatusMessage(t('platformDelete.userDeletedNotice', { email: u.email }));
      await Promise.all([loadAllUsers(), refresh()]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to delete user.');
    } finally {
      setDeletingUserId(null);
    }
  }

  async function handleApproveRequest(req: PlatformAccessRequest) {
    const choice = requestChoices[req.id];
    const targetRole: ApprovalRole = choice?.role ?? 'MASJID_ADMIN';
    const isSuperAdmin = targetRole === 'PLATFORM_ADMIN';
    const targetMasjidId = isSuperAdmin
      ? undefined
      : Number(choice?.masjidId || req.requestedMasjidId || 0);
    if (!isSuperAdmin && !targetMasjidId) {
      setError('Select a masjid to assign this applicant to.');
      return;
    }
    setProcessingRequestId(req.id);
    setError('');
    setStatusMessage('');
    try {
      await approveAccessRequest(req.id, {
        ...(targetMasjidId ? { masjidId: targetMasjidId } : {}),
        role: targetRole,
        ...(choice?.reviewNote.trim() ? { reviewNote: choice.reviewNote.trim() } : {}),
      });
      if (isSuperAdmin) {
        setStatusMessage(`Approved ${req.applicant.email} as Super Admin (all masjids).`);
      } else {
        const masjidName =
          masjids.find((m) => m.id === targetMasjidId)?.name ?? `Masjid #${targetMasjidId}`;
        setStatusMessage(
          `Approved ${req.applicant.email} and assigned to ${masjidName} as ${targetRole.replace('MASJID_', '').toLowerCase()}.`,
        );
      }
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to approve access request.');
    } finally {
      setProcessingRequestId(null);
    }
  }

  async function handleRejectRequest(req: PlatformAccessRequest) {
    const choice = requestChoices[req.id];
    setProcessingRequestId(req.id);
    setError('');
    setStatusMessage('');
    try {
      await rejectAccessRequest(req.id, {
        ...(choice?.reviewNote.trim() ? { reviewNote: choice.reviewNote.trim() } : {}),
      });
      setStatusMessage(`Rejected access request from ${req.applicant.email}.`);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to reject access request.');
    } finally {
      setProcessingRequestId(null);
    }
  }

  useEffect(() => {
    if (principal.role === 'PLATFORM_ADMIN') void refresh();
  }, [principal.role]);

  useEffect(() => {
    if (!showProvision && !oneTimeKey) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (oneTimeKey) {
          setOneTimeKey('');
          setCopiedKey(false);
        } else if (showProvision) {
          closeProvisionModal();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [showProvision, oneTimeKey, closeProvisionModal]);

  async function provision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setStatusMessage('');

    const normalizedWebsite = normalizeWebsiteUrl(form.websiteUrl);
    if (!normalizedWebsite.valid) {
      setError('Enter a valid website URL (for example, https://yourmasjid.org).');
      return;
    }

    const trimmedAdminEmail = form.adminEmail.trim();
    const hasEmail = Boolean(trimmedAdminEmail);
    const hasPassword = Boolean(form.adminPassword);
    if (hasEmail !== hasPassword) {
      setError('Enter both admin email and password, or leave both blank.');
      return;
    }
    if (hasPassword && form.adminPassword.length < 11) {
      setError('Admin password must be at least 11 characters.');
      return;
    }

    try {
      const result = await provisionMasjid({
        name: form.name,
        slug: generatedSlug,
        ...(form.address ? { address: form.address } : {}),
        ...(normalizedWebsite.value ? { websiteUrl: normalizedWebsite.value } : {}),
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        timezone: form.timezone,
        ...(hasEmail && hasPassword
          ? { adminEmail: trimmedAdminEmail, adminPassword: form.adminPassword }
          : {}),
      });
      setOneTimeKey(result.apiCredential?.key ?? '');
      setCopiedKey(false);
      closeProvisionModal();
      setForm({
        name: '',
        address: '',
        websiteUrl: '',
        latitude: '',
        longitude: '',
        timezone: 'America/Vancouver',
        adminEmail: '',
        adminPassword: '',
      });
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to provision masjid.');
    }
  }

  useEffect(() => {
    if (selected === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  async function manage(id: number) {
    setSelected(id);
    setDetailsLoading(true);
    setResetAdminId(null);
    setResetPassword('');
    try {
      const [a, c] = await Promise.all([listMasjidAdmins(id), listApiCredentials(id)]);
      setAdmins(a);
      setCredentials(c);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load masjid details.');
    } finally {
      setDetailsLoading(false);
    }
  }

  async function handleSetMasjidStatus(
    m: PlatformMasjid,
    status: 'ACTIVE' | 'PENDING_APPROVAL' | 'SUSPENDED',
  ) {
    if (
      status === 'SUSPENDED' &&
      !window.confirm(
        `Deactivate ${m.name}? Public schedules, API keys, and active admin sessions will be blocked immediately.`,
      )
    ) {
      return;
    }
    if (
      status === 'PENDING_APPROVAL' &&
      !window.confirm(
        `Unpublish ${m.name}? It will be hidden from the public Select Masjid dropdown until published again.`,
      )
    ) {
      return;
    }
    setError('');
    setStatusMessage('');
    try {
      await updateMasjid(m.id, { status });
      setStatusMessage(
        m.name +
          (status === 'ACTIVE'
            ? ' approved and published.'
            : status === 'PENDING_APPROVAL'
              ? ' unpublished.'
              : ' deactivated.'),
      );
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to update masjid status.');
    }
  }

  async function handleToggleAdminStatus(masjidId: number, admin: PlatformAdminRecord) {
    if (
      admin.isActive &&
      !window.confirm(`Deactivate ${admin.email}? Their active sessions will be revoked.`)
    ) {
      return;
    }
    setError('');
    setStatusMessage('');
    try {
      await updateMasjidAdmin(masjidId, admin.id, { isActive: !admin.isActive });
      setStatusMessage(`${admin.email} ${admin.isActive ? 'deactivated' : 'activated'}.`);
      await manage(masjidId);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to update administrator.');
    }
  }

  async function handleChangeAdminRole(
    masjidId: number,
    admin: PlatformAdminRecord,
    role: MasjidStaffRole,
  ) {
    setError('');
    setStatusMessage('');
    try {
      await updateMasjidAdmin(masjidId, admin.id, { role });
      setStatusMessage(`Updated role for ${admin.email} to ${role}.`);
      await manage(masjidId);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to update role.');
    }
  }

  async function handleResetAdminPassword(
    event: FormEvent<HTMLFormElement>,
    masjidId: number,
    admin: PlatformAdminRecord,
  ) {
    event.preventDefault();
    setError('');
    setStatusMessage('');
    try {
      await updateMasjidAdmin(masjidId, admin.id, { password: resetPassword });
      setStatusMessage(`Password reset for ${admin.email}. Existing sessions revoked.`);
      setResetAdminId(null);
      setResetPassword('');
      await manage(masjidId);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to reset password.');
    }
  }

  if (principal.role !== 'PLATFORM_ADMIN') {
    return (
      <div
        className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700"
        role="alert"
      >
        Platform administrator access is required.
      </div>
    );
  }

  const pendingMasjids = masjids.filter(
    (m) => (m.status ?? (m.isActive ? 'ACTIVE' : 'SUSPENDED')) === 'PENDING_APPROVAL',
  );
  const activeMasjidCount = masjids.filter(
    (m) => (m.status ?? (m.isActive ? 'ACTIVE' : 'SUSPENDED')) === 'ACTIVE',
  ).length;
  const totalAdmins = masjids.reduce((sum, m) => sum + (m._count?.admins ?? 0), 0);
  const totalApiKeys = masjids.reduce((sum, m) => sum + (m._count?.apiCredentials ?? 0), 0);
  const selectedMasjid = masjids.find((m) => m.id === selected) ?? null;

  const trimmedSearch = searchQuery.trim().toLowerCase();
  const statusRank = { PENDING_APPROVAL: 0, ACTIVE: 1, SUSPENDED: 2 } as const;
  const filteredMasjids = masjids
    .filter((m) => {
      const matchesSearch =
        !trimmedSearch ||
        m.name.toLowerCase().includes(trimmedSearch) ||
        m.slug.toLowerCase().includes(trimmedSearch) ||
        m.timezone.toLowerCase().includes(trimmedSearch);
      const status = m.status ?? (m.isActive ? 'ACTIVE' : 'SUSPENDED');
      return matchesSearch && (statusFilter === 'ALL' || status === statusFilter);
    })
    .sort((a, b) => {
      const sa = a.status ?? (a.isActive ? 'ACTIVE' : 'SUSPENDED');
      const sb = b.status ?? (b.isActive ? 'ACTIVE' : 'SUSPENDED');
      const rankDiff = (statusRank[sa] ?? 1) - (statusRank[sb] ?? 1);
      if (rankDiff !== 0) return rankDiff;
      return a.name.localeCompare(b.name);
    });

  return (
    <section className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
            Platform administration
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Provision and manage partner masjids, administrators, and display credentials.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowProvision(true)}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white shadow-theme-xs transition hover:bg-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 sm:w-auto"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          <span>Add a masjid</span>
        </button>
      </div>

      <div
        role="tablist"
        aria-label={t('platformTabs.ariaLabel')}
        className="inline-flex w-full max-w-2xl flex-wrap rounded-xl border border-gray-200 bg-gray-100 p-1"
      >
        {(
          [
            { id: 'overview', label: t('platformTabs.overview') },
            { id: 'onboarding', label: t('platformTabs.onboarding') },
            { id: 'access-requests', label: t('platformTabs.accessRequests') },
            { id: 'masjids', label: t('platformTabs.masjids') },
            { id: 'users', label: t('platformTabs.users') },
          ] as const
        ).map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={[
                'min-h-[44px] flex-1 rounded-lg px-3 text-sm font-medium transition-colors duration-150 motion-reduce:transition-none',
                selected
                  ? 'bg-white text-gray-900 shadow-theme-xs'
                  : 'text-gray-600 hover:text-gray-900',
              ].join(' ')}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Summary Metric Cards */}
      {activeTab === 'overview' && (
        <div id="platform-overview" className="space-y-6">
          {pendingMasjids.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-semibold text-gray-900">
                    Pending masjid approvals ({pendingMasjids.length})
                  </h2>
                  <p className="mt-0.5 text-sm text-gray-600">
                    Review and approve new masjids before they appear in the public directory.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('PENDING_APPROVAL');
                    setActiveTab('masjids');
                  }}
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg border border-amber-300 bg-white px-3.5 text-xs font-medium text-amber-900 transition-colors hover:bg-amber-50"
                >
                  View all in Masjids
                </button>
              </div>
              <ul className="mt-4 divide-y divide-amber-200/70 rounded-xl border border-amber-200/80 bg-white">
                {pendingMasjids.map((m) => (
                  <li
                    key={m.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-gray-900">{m.name}</p>
                      <p className="truncate text-xs text-gray-500">
                        <span className="font-mono">{m.slug}</span>
                        {m.address ? ` · ${m.address}` : ''}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveMasjidId(m.id);
                          navigate('/admin');
                        }}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-brand-50 px-3.5 text-xs font-medium text-brand-600 transition-colors hover:bg-brand-100"
                      >
                        Select
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleSetMasjidStatus(m, 'ACTIVE')}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-emerald-600 px-4 text-xs font-semibold text-white shadow-theme-xs transition-colors hover:bg-emerald-700"
                      >
                        {t('masjidStatus.approve')}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-gray-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-100 text-gray-700">
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 21h18M5 21V11l7-5 7 5v10M9 21v-5a3 3 0 0 1 6 0v5" />
                  </svg>
                </span>
                <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                  {activeMasjidCount} active
                </span>
              </div>
              <p className="mt-4 text-sm text-gray-500">Partner masjids</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">{masjids.length}</p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-100 text-gray-700">
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </span>
              </div>
              <p className="mt-4 text-sm text-gray-500">Masjid administrators</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">{totalAdmins}</p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-100 text-gray-700">
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="7.5" cy="15.5" r="5.5" />
                    <path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3" />
                  </svg>
                </span>
              </div>
              <p className="mt-4 text-sm text-gray-500">Display API keys</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">{totalApiKeys}</p>
            </div>
          </div>
        </div>
      )}

      {/* Feedback Alerts */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}
      {statusMessage && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          {statusMessage}
        </div>
      )}

      {activeTab === 'onboarding' && (
        <div id="platform-onboarding">
          <MasjidOnboardingRequestsPanel />
        </div>
      )}

      {/* Pending Access Requests */}
      {activeTab === 'access-requests' && (
        <div id="platform-access-requests" className="rounded-2xl border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-semibold text-gray-900">Access requests</h2>
              <span
                className={[
                  'rounded-full px-2.5 py-0.5 text-xs font-medium',
                  accessRequests.length > 0
                    ? 'bg-amber-50 text-amber-800'
                    : 'bg-gray-100 text-gray-600',
                ].join(' ')}
              >
                {accessRequests.length} pending
              </span>
            </div>
          </div>
          {accessRequests.length === 0 ? (
            <p className="px-5 py-5 text-sm text-gray-500">No pending signup requests right now.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {accessRequests.map((req) => {
                const assignableMasjids = masjids.filter(
                  (m) => (m.status ?? (m.isActive ? 'ACTIVE' : 'SUSPENDED')) !== 'SUSPENDED',
                );
                const choice = requestChoices[req.id] ?? {
                  masjidId: String(req.requestedMasjidId ?? assignableMasjids[0]?.id ?? ''),
                  role: 'MASJID_ADMIN' as ApprovalRole,
                  reviewNote: '',
                };
                const isSuperAdmin = choice.role === 'PLATFORM_ADMIN';
                const busy = processingRequestId === req.id;
                return (
                  <div key={req.id} className="space-y-4 p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-gray-900">
                            {req.applicant.displayName || req.applicant.email}
                          </p>
                          <span className="text-xs text-gray-500">{req.applicant.email}</span>
                        </div>
                        <p className="text-xs text-gray-500">
                          Requested masjid:{' '}
                          <span className="font-medium text-gray-800">
                            {req.requestedMasjid?.name ??
                              (req.requestedMasjidName
                                ? `${req.requestedMasjidName} (not listed)`
                                : 'Not specified')}
                          </span>
                        </p>
                        <p className="mt-2 rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm whitespace-pre-wrap text-gray-700">
                          {req.message}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
                      <label className="block text-xs font-medium text-gray-600 sm:col-span-4">
                        Assign masjid
                        <select
                          value={isSuperAdmin ? '' : choice.masjidId}
                          disabled={busy || isSuperAdmin}
                          onChange={(e) =>
                            setRequestChoices((prev) => ({
                              ...prev,
                              [req.id]: { ...choice, masjidId: e.target.value },
                            }))
                          }
                          className={
                            INPUT_CLASS + (isSuperAdmin ? ' bg-gray-100 text-gray-500' : '')
                          }
                        >
                          {isSuperAdmin ? (
                            <option value="">All masjids (Super Admin)</option>
                          ) : (
                            <>
                              <option value="" disabled>
                                Select masjid…
                              </option>
                              {assignableMasjids.map((m) => (
                                <option key={m.id} value={String(m.id)}>
                                  {m.name}
                                </option>
                              ))}
                            </>
                          )}
                        </select>
                      </label>
                      <label className="block text-xs font-medium text-gray-600 sm:col-span-3">
                        Role
                        <select
                          value={choice.role}
                          disabled={busy}
                          onChange={(e) =>
                            setRequestChoices((prev) => ({
                              ...prev,
                              [req.id]: {
                                ...choice,
                                role: e.target.value as ApprovalRole,
                              },
                            }))
                          }
                          className={INPUT_CLASS}
                        >
                          <option value="MASJID_EDITOR">Editor</option>
                          <option value="MASJID_ADMIN">Admin</option>
                          <option value="MASJID_OWNER">Owner</option>
                          <option value="PLATFORM_ADMIN">Super Admin (all masjids)</option>
                        </select>
                      </label>
                      <label className="block text-xs font-medium text-gray-600 sm:col-span-3">
                        Note (optional)
                        <input
                          type="text"
                          maxLength={300}
                          disabled={busy}
                          value={choice.reviewNote}
                          placeholder="Optional note…"
                          onChange={(e) =>
                            setRequestChoices((prev) => ({
                              ...prev,
                              [req.id]: { ...choice, reviewNote: e.target.value },
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                      </label>
                      <div className="flex gap-2 sm:col-span-2">
                        <button
                          type="button"
                          disabled={busy || (!isSuperAdmin && !choice.masjidId)}
                          onClick={() => void handleApproveRequest(req)}
                          className="min-h-[44px] flex-1 rounded-lg bg-brand-500 px-3 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleRejectRequest(req)}
                          className="min-h-[44px] rounded-lg border border-rose-200 px-3 text-sm font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Masjids Table / Cards Container */}
      {activeTab === 'masjids' && (
        <div id="platform-masjids" className="rounded-2xl border border-gray-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-semibold text-gray-900">Masjids</h2>
              <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
                {filteredMasjids.length}
              </span>
            </div>
            {masjids.length > 0 && (
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                {masjids.length > 1 && (
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search masjids…"
                    aria-label="Search masjids"
                    className="min-h-[40px] w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 sm:w-64"
                  />
                )}
                <select
                  aria-label={t('masjidStatus.filterLabel')}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                  className="min-h-[40px] w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm text-gray-800 shadow-theme-xs sm:w-48"
                >
                  <option value="ALL">{t('masjidStatus.filterAll')}</option>
                  <option value="PENDING_APPROVAL">{t('masjidStatus.pending')}</option>
                  <option value="ACTIVE">{t('masjidStatus.active')}</option>
                  <option value="SUSPENDED">{t('masjidStatus.suspended')}</option>
                </select>
              </div>
            )}
          </div>

          {loading ? (
            <div role="status" className="space-y-3 p-5">
              {[0, 1].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-xl bg-gray-100" />
              ))}
              <span className="sr-only">Loading masjids…</span>
            </div>
          ) : filteredMasjids.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-gray-500">
              No masjids match your search.
            </div>
          ) : (
            <>
              {/* Mobile Stacked Cards (< md) — zero horizontal clipping */}
              <div className="divide-y divide-gray-100 md:hidden">
                {filteredMasjids.map((m) => (
                  <div key={m.id} className="space-y-4 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          aria-hidden="true"
                          style={{ backgroundColor: normalizeThemeColor(m.themeColor) }}
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-semibold text-white shadow-theme-xs"
                        >
                          {m.name.slice(0, 1).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-gray-900">{m.name}</p>
                          <p className="truncate font-mono text-xs text-gray-500">{m.slug}</p>
                        </div>
                      </div>
                      <StatusBadge status={m.status} active={m.isActive} />
                    </div>

                    <dl className="grid grid-cols-3 gap-2 rounded-xl bg-gray-50 p-3 text-xs">
                      <div className="col-span-3 sm:col-span-1">
                        <dt className="text-gray-500">Timezone</dt>
                        <dd className="mt-0.5 truncate font-medium text-gray-800">{m.timezone}</dd>
                      </div>
                      <div>
                        <dt className="text-gray-500">Admins</dt>
                        <dd className="mt-0.5 font-semibold text-gray-900">
                          {m._count?.admins ?? '—'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-gray-500">API keys</dt>
                        <dd className="mt-0.5 font-semibold text-gray-900">
                          {m._count?.apiCredentials ?? '—'}
                        </dd>
                      </div>
                    </dl>

                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveMasjidId(m.id);
                          navigate('/admin');
                        }}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-brand-50 px-2.5 text-xs font-medium text-brand-600 transition-colors hover:bg-brand-100"
                      >
                        Select
                      </button>
                      <button
                        type="button"
                        onClick={() => void manage(m.id)}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 shadow-theme-xs transition-colors hover:bg-gray-50"
                      >
                        Details
                      </button>
                      {(m.status ?? (m.isActive ? 'ACTIVE' : 'SUSPENDED')) === 'ACTIVE' && (
                        <button
                          type="button"
                          onClick={() => void handleSetMasjidStatus(m, 'PENDING_APPROVAL')}
                          className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-amber-200 bg-amber-50 px-2.5 text-xs font-medium text-amber-800 transition-colors hover:bg-amber-100"
                        >
                          {t('masjidStatus.unpublish')}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          void handleSetMasjidStatus(
                            m,
                            (m.status ?? (m.isActive ? 'ACTIVE' : 'SUSPENDED')) === 'ACTIVE' ||
                              m.status === 'PENDING_APPROVAL'
                              ? 'SUSPENDED'
                              : 'ACTIVE',
                          )
                        }
                        className={[
                          'inline-flex min-h-[44px] items-center justify-center rounded-lg border px-2.5 text-xs font-medium transition-colors',
                          (m.status ?? (m.isActive ? 'ACTIVE' : 'SUSPENDED')) === 'ACTIVE' ||
                          m.status === 'PENDING_APPROVAL'
                            ? 'border-gray-200 bg-white text-gray-700 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
                        ].join(' ')}
                      >
                        {(m.status ?? (m.isActive ? 'ACTIVE' : 'SUSPENDED')) === 'ACTIVE' ||
                        m.status === 'PENDING_APPROVAL'
                          ? t('masjidStatus.suspend')
                          : t('masjidStatus.activate')}
                      </button>
                      {m.status === 'PENDING_APPROVAL' && (
                        <button
                          type="button"
                          onClick={() => void handleSetMasjidStatus(m, 'ACTIVE')}
                          className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-emerald-600 px-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                        >
                          {t('masjidStatus.approve')}
                        </button>
                      )}
                      {confirmDeleteMasjidId === m.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={deletingMasjidId === m.id}
                            onClick={() => void handleDeleteMasjid(m)}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-rose-600 px-2.5 text-xs font-medium text-white transition hover:bg-rose-700 disabled:opacity-50"
                          >
                            {t('platformDelete.confirmDeleteAction')}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteMasjidId(null)}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                          >
                            {t('common.cancel')}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteMasjidId(m.id)}
                          className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-rose-200 bg-white px-2.5 text-xs font-medium text-rose-700 transition hover:bg-rose-50"
                        >
                          {t('platformDelete.deleteMasjid')}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Data Table (md+) */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-start text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50/60">
                      {['Masjid', 'Timezone', 'Status', 'Admins', 'API keys', 'Actions'].map(
                        (col, idx) => (
                          <th
                            key={col}
                            className={[
                              'px-5 py-3.5 text-xs font-medium uppercase tracking-wider text-gray-500',
                              idx === 5 ? 'text-end' : '',
                            ].join(' ')}
                          >
                            {col}
                          </th>
                        ),
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredMasjids.map((m) => (
                      <tr
                        key={m.id}
                        className={[
                          'transition-colors hover:bg-gray-50/70',
                          selected === m.id ? 'bg-brand-25/60' : '',
                        ].join(' ')}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <span
                              aria-hidden="true"
                              style={{ backgroundColor: normalizeThemeColor(m.themeColor) }}
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-semibold text-white shadow-theme-xs"
                            >
                              {m.name.slice(0, 1).toUpperCase()}
                            </span>
                            <div>
                              <p className="font-medium text-gray-900">{m.name}</p>
                              <p className="font-mono text-xs text-gray-500">{m.slug}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-gray-600">{m.timezone}</td>
                        <td className="px-5 py-4">
                          <StatusBadge status={m.status} active={m.isActive} />
                        </td>
                        <td className="px-5 py-4 font-medium text-gray-700">
                          {m._count?.admins ?? '—'}
                        </td>
                        <td className="px-5 py-4 font-medium text-gray-700">
                          {m._count?.apiCredentials ?? '—'}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMasjidId(m.id);
                                navigate('/admin');
                              }}
                              className="inline-flex min-h-[36px] items-center rounded-lg bg-brand-50 px-3 text-xs font-medium text-brand-600 transition-colors hover:bg-brand-100"
                            >
                              Select
                            </button>
                            <button
                              type="button"
                              onClick={() => void manage(m.id)}
                              className="inline-flex min-h-[36px] items-center rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 shadow-theme-xs transition-colors hover:bg-gray-50"
                            >
                              Details
                            </button>
                            {m.status === 'PENDING_APPROVAL' && (
                              <button
                                type="button"
                                onClick={() => void handleSetMasjidStatus(m, 'ACTIVE')}
                                className="inline-flex min-h-[36px] items-center rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                              >
                                {t('masjidStatus.approve')}
                              </button>
                            )}
                            {(m.status ?? (m.isActive ? 'ACTIVE' : 'SUSPENDED')) === 'ACTIVE' && (
                              <button
                                type="button"
                                onClick={() => void handleSetMasjidStatus(m, 'PENDING_APPROVAL')}
                                className="inline-flex min-h-[36px] items-center rounded-lg border border-amber-200 bg-amber-50 px-3 text-xs font-medium text-amber-800 transition-colors hover:bg-amber-100"
                              >
                                {t('masjidStatus.unpublish')}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                void handleSetMasjidStatus(
                                  m,
                                  (m.status ?? (m.isActive ? 'ACTIVE' : 'SUSPENDED')) ===
                                    'ACTIVE' || m.status === 'PENDING_APPROVAL'
                                    ? 'SUSPENDED'
                                    : 'ACTIVE',
                                )
                              }
                              className={[
                                'inline-flex min-h-[36px] items-center rounded-lg border px-3 text-xs font-medium transition-colors',
                                (m.status ?? (m.isActive ? 'ACTIVE' : 'SUSPENDED')) === 'ACTIVE' ||
                                m.status === 'PENDING_APPROVAL'
                                  ? 'border-gray-200 bg-white text-gray-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700'
                                  : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
                              ].join(' ')}
                            >
                              {(m.status ?? (m.isActive ? 'ACTIVE' : 'SUSPENDED')) === 'ACTIVE' ||
                              m.status === 'PENDING_APPROVAL'
                                ? t('masjidStatus.suspend')
                                : t('masjidStatus.activate')}
                            </button>
                            {confirmDeleteMasjidId === m.id ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={deletingMasjidId === m.id}
                                  onClick={() => void handleDeleteMasjid(m)}
                                  className="inline-flex min-h-[36px] items-center rounded-lg bg-rose-600 px-3 text-xs font-medium text-white transition hover:bg-rose-700 disabled:opacity-50"
                                >
                                  {t('platformDelete.confirmDeleteAction')}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteMasjidId(null)}
                                  className="inline-flex min-h-[36px] items-center rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 hover:bg-gray-50"
                                >
                                  {t('common.cancel')}
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteMasjidId(m.id)}
                                className="inline-flex min-h-[36px] items-center rounded-lg border border-rose-200 bg-white px-3 text-xs font-medium text-rose-700 transition hover:bg-rose-50"
                              >
                                {t('platformDelete.deleteMasjid')}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {activeTab === 'users' && (
        <div className="rounded-2xl border border-gray-200 bg-white shadow-theme-sm">
          <div className="flex flex-col gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-gray-900">
                {t('platformDelete.usersHeading')}
              </h2>
              <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
                {allUsers.length}
              </span>
            </div>
            <input
              type="search"
              value={userSearchQuery}
              onChange={(e) => setUserSearchQuery(e.target.value)}
              placeholder={t('platformDelete.usersSearchPlaceholder')}
              className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 sm:max-w-xs min-h-[44px]"
            />
          </div>

          {usersLoading ? (
            <p className="p-6 text-sm text-gray-500" role="status">
              Loading…
            </p>
          ) : (
            (() => {
              const q = userSearchQuery.trim().toLowerCase();
              const filteredUsers = q
                ? allUsers.filter(
                    (u) =>
                      u.email.toLowerCase().includes(q) ||
                      (u.displayName ?? '').toLowerCase().includes(q) ||
                      (u.masjid?.name ?? '').toLowerCase().includes(q),
                  )
                : allUsers;

              if (filteredUsers.length === 0) {
                return (
                  <p className="p-6 text-sm text-gray-500">{t('platformDelete.usersEmpty')}</p>
                );
              }

              return (
                <>
                  {/* Mobile cards */}
                  <div className="divide-y divide-gray-100 md:hidden">
                    {filteredUsers.map((u) => {
                      const isSelf = u.email === principal.email;
                      return (
                        <div key={u.id} className="space-y-2.5 p-4">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-gray-900">
                                {u.email}
                              </p>
                              {u.displayName && (
                                <p className="truncate text-xs text-gray-500">{u.displayName}</p>
                              )}
                            </div>
                            <StatusBadge active={u.isActive} />
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-gray-600">
                            <span className="rounded-md bg-gray-100 px-2 py-0.5 font-medium text-gray-700">
                              {u.role}
                            </span>
                            <span>
                              {u.masjid ? u.masjid.name : t('platformDelete.unassignedMasjid')}
                            </span>
                          </div>
                          {!isSelf && (
                            <div className="pt-1">
                              {confirmDeleteUserId === u.id ? (
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={deletingUserId === u.id}
                                    onClick={() => void handleDeletePlatformUser(u)}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-rose-600 px-3 text-xs font-medium text-white transition hover:bg-rose-700 disabled:opacity-50"
                                  >
                                    {t('platformDelete.confirmDeleteAction')}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteUserId(null)}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 hover:bg-gray-50"
                                  >
                                    {t('common.cancel')}
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteUserId(u.id)}
                                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-rose-200 bg-white px-3 text-xs font-medium text-rose-700 transition hover:bg-rose-50"
                                >
                                  {t('platformDelete.deleteUser')}
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop table */}
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full text-start text-sm">
                      <thead>
                        <tr className="border-b border-gray-100 bg-gray-50/60">
                          <th className="px-5 py-3.5 text-xs font-medium uppercase tracking-wider text-gray-500">
                            Email
                          </th>
                          <th className="px-5 py-3.5 text-xs font-medium uppercase tracking-wider text-gray-500">
                            Role
                          </th>
                          <th className="px-5 py-3.5 text-xs font-medium uppercase tracking-wider text-gray-500">
                            Masjid
                          </th>
                          <th className="px-5 py-3.5 text-xs font-medium uppercase tracking-wider text-gray-500">
                            Status
                          </th>
                          <th className="px-5 py-3.5 text-end text-xs font-medium uppercase tracking-wider text-gray-500">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {filteredUsers.map((u) => {
                          const isSelf = u.email === principal.email;
                          return (
                            <tr key={u.id} className="transition-colors hover:bg-gray-50/70">
                              <td className="px-5 py-3.5">
                                <p className="font-medium text-gray-900">{u.email}</p>
                                {u.displayName && (
                                  <p className="text-xs text-gray-500">{u.displayName}</p>
                                )}
                              </td>
                              <td className="px-5 py-3.5">
                                <span className="inline-flex rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
                                  {u.role}
                                </span>
                              </td>
                              <td className="px-5 py-3.5 text-gray-600">
                                {u.masjid ? u.masjid.name : t('platformDelete.unassignedMasjid')}
                              </td>
                              <td className="px-5 py-3.5">
                                <StatusBadge active={u.isActive} />
                              </td>
                              <td className="px-5 py-3.5 text-end">
                                {!isSelf && (
                                  <div className="inline-flex items-center justify-end gap-1.5">
                                    {confirmDeleteUserId === u.id ? (
                                      <>
                                        <button
                                          type="button"
                                          disabled={deletingUserId === u.id}
                                          onClick={() => void handleDeletePlatformUser(u)}
                                          className="inline-flex min-h-[36px] items-center rounded-lg bg-rose-600 px-3 text-xs font-medium text-white transition hover:bg-rose-700 disabled:opacity-50"
                                        >
                                          {t('platformDelete.confirmDeleteAction')}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setConfirmDeleteUserId(null)}
                                          className="inline-flex min-h-[36px] items-center rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 hover:bg-gray-50"
                                        >
                                          {t('common.cancel')}
                                        </button>
                                      </>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteUserId(u.id)}
                                        className="inline-flex min-h-[36px] items-center rounded-lg border border-rose-200 bg-white px-3 text-xs font-medium text-rose-700 transition hover:bg-rose-50"
                                      >
                                        {t('platformDelete.deleteUser')}
                                      </button>
                                    )}
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              );
            })()
          )}
        </div>
      )}

      {/* Masjid Details Modal */}
      {selected !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="masjid-details-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4 backdrop-blur-[1px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-theme-lg">
            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
              <div>
                <h2 id="masjid-details-title" className="text-base font-semibold text-gray-900">
                  {selectedMasjid ? `${selectedMasjid.name} — Details` : 'Masjid details'}
                </h2>
                {selectedMasjid && (
                  <p className="font-mono text-xs text-gray-500">{selectedMasjid.slug}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close details"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            {detailsLoading && (
              <p className="px-5 pt-4 text-sm text-gray-500" role="status">
                Loading masjid details…
              </p>
            )}

            {selectedMasjid && (
              <div className="px-5 pt-5">
                <MasjidLinksCard
                  slug={selectedMasjid.slug}
                  masjidName={selectedMasjid.name}
                  status={selectedMasjid.status}
                  compact
                />
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 p-5 lg:grid-cols-2">
              {/* Administrators */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-900">Users & Roles</h3>
                  <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
                    {admins.length}
                  </span>
                </div>

                {admins.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-gray-200 p-4 text-sm text-gray-500">
                    No masjid users yet.
                  </p>
                ) : (
                  <div className="divide-y divide-gray-100 rounded-xl border border-gray-200">
                    {admins.map((a) => (
                      <div key={a.id} className="p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-medium text-gray-900">{a.email}</span>
                            <StatusBadge active={a.isActive} />
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              aria-label={`Role for ${a.email}`}
                              value={a.role}
                              onChange={(e) =>
                                void handleChangeAdminRole(
                                  selected,
                                  a,
                                  e.target.value as MasjidStaffRole,
                                )
                              }
                              className="min-h-[36px] rounded-lg border border-gray-200 bg-white px-2 text-xs font-medium text-gray-700"
                            >
                              <option value="MASJID_OWNER">Owner</option>
                              <option value="MASJID_ADMIN">Admin</option>
                              <option value="MASJID_EDITOR">Editor</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => {
                                setResetAdminId(resetAdminId === a.id ? null : a.id);
                                setResetPassword('');
                              }}
                              className="inline-flex min-h-[36px] items-center rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                            >
                              Reset password
                            </button>
                            {confirmDeleteAdminId === a.id ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={deletingAdminId === a.id}
                                  onClick={() => void handleDeleteMasjidAdmin(selected, a)}
                                  className="inline-flex min-h-[36px] items-center rounded-lg bg-rose-600 px-2.5 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-50"
                                >
                                  {t('platformDelete.confirmDeleteAction')}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteAdminId(null)}
                                  className="inline-flex min-h-[36px] items-center rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                                >
                                  {t('common.cancel')}
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteAdminId(a.id)}
                                className="inline-flex min-h-[36px] items-center rounded-lg border border-rose-200 bg-white px-2.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                              >
                                {t('platformDelete.deleteUser')}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => void handleToggleAdminStatus(selected, a)}
                              className="inline-flex min-h-[36px] items-center rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                            >
                              {a.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                          </div>
                        </div>

                        {resetAdminId === a.id && (
                          <form
                            className="mt-3 flex flex-col gap-2 sm:flex-row"
                            onSubmit={(e) => void handleResetAdminPassword(e, selected, a)}
                          >
                            <input
                              required
                              minLength={11}
                              type="password"
                              placeholder="New password (11+ chars)"
                              aria-label={`New password for ${a.email}`}
                              value={resetPassword}
                              onChange={(e) => setResetPassword(e.target.value)}
                              className="min-h-[44px] flex-1 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
                            />
                            <div className="flex gap-2">
                              <button className="min-h-[44px] flex-1 rounded-lg bg-brand-500 px-3.5 text-sm font-medium text-white hover:bg-brand-600 sm:flex-none">
                                Save password
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setResetAdminId(null);
                                  setResetPassword('');
                                }}
                                className="min-h-[44px] flex-1 rounded-lg border border-gray-300 bg-white px-3.5 text-sm font-medium text-gray-700 hover:bg-gray-50 sm:flex-none"
                              >
                                Cancel
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <form
                  className="flex flex-col gap-2"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setError('');
                    try {
                      await createMasjidAdmin(selected, adminEmail, adminPassword, adminRole);
                      setAdminEmail('');
                      setAdminPassword('');
                      setAdminRole('MASJID_ADMIN');
                      await manage(selected);
                    } catch (err) {
                      setError(err instanceof Error ? err.message : 'Unable to create user.');
                    }
                  }}
                >
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      required
                      type="email"
                      placeholder="Email address"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      className="min-h-[44px] flex-1 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
                    />
                    <select
                      aria-label="New user role"
                      value={adminRole}
                      onChange={(e) => setAdminRole(e.target.value as MasjidStaffRole)}
                      className="min-h-[44px] rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
                    >
                      <option value="MASJID_OWNER">Owner</option>
                      <option value="MASJID_ADMIN">Admin</option>
                      <option value="MASJID_EDITOR">Editor</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      required
                      minLength={11}
                      type="password"
                      placeholder="Temporary password (11+ chars)"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      className="min-h-[44px] flex-1 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
                    />
                    <button className="min-h-[44px] shrink-0 rounded-lg bg-gray-900 px-4 text-sm font-medium text-white transition hover:bg-gray-800">
                      Add user
                    </button>
                  </div>
                </form>
              </div>

              {/* API Credentials */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-900">API credentials</h3>
                  <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
                    {credentials.length}
                  </span>
                </div>

                {credentials.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-gray-200 p-4 text-sm text-gray-500">
                    No API credentials issued yet.
                  </p>
                ) : (
                  <div className="divide-y divide-gray-100 rounded-xl border border-gray-200">
                    {credentials.map((c) => (
                      <div
                        key={c.id}
                        className="flex flex-wrap items-center justify-between gap-2 p-3.5 text-sm"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-gray-900">{c.name}</span>
                          <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-xs text-gray-600">
                            {c.keyPrefix}
                          </code>
                          <StatusBadge
                            active={!c.revokedAt}
                            activeLabel="Active"
                            inactiveLabel="Revoked"
                          />
                        </div>
                        {!c.revokedAt && (
                          <button
                            type="button"
                            className="inline-flex min-h-[36px] items-center rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
                            onClick={async () => {
                              setError('');
                              try {
                                await revokeApiCredential(selected, c.id);
                                await manage(selected);
                              } catch (err) {
                                setError(
                                  err instanceof Error
                                    ? err.message
                                    : 'Unable to revoke credential.',
                                );
                              }
                            }}
                          >
                            Revoke
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <form
                  className="flex flex-col gap-2 sm:flex-row"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setError('');
                    try {
                      const result = await issueApiCredential(selected, credentialName);
                      setOneTimeKey(result.key);
                      setCopiedKey(false);
                      await manage(selected);
                    } catch (err) {
                      setError(err instanceof Error ? err.message : 'Unable to issue API key.');
                    }
                  }}
                >
                  <input
                    value={credentialName}
                    onChange={(e) => setCredentialName(e.target.value)}
                    required
                    placeholder="Key label"
                    className="min-h-[44px] flex-1 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
                  />
                  <button className="min-h-[44px] shrink-0 rounded-lg bg-gray-900 px-4 text-sm font-medium text-white transition hover:bg-gray-800">
                    Issue key
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Provision Masjid Modal */}
      {showProvision && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="provision-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4 backdrop-blur-[1px]"
        >
          <form
            onSubmit={provision}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-lg sm:p-6"
          >
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <h2 id="provision-title" className="text-lg font-semibold text-gray-900">
                  Add a masjid
                </h2>
                <p className="mt-0.5 text-sm text-gray-500">Add a new masjid to the platform.</p>
              </div>
              <button
                type="button"
                onClick={closeProvisionModal}
                aria-label="Close modal"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
              >
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div className={provisionExpanded ? 'border-b border-gray-100 pb-4' : ''}>
                <MasjidPlaceSearch
                  id="provision-place-search"
                  inlineResults
                  onSelect={handleProvisionPlaceSelect}
                />
              </div>

              {!provisionExpanded ? (
                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={() => setProvisionExpanded(true)}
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
                    <span>Can't find your masjid? Enter details manually</span>
                  </button>
                  <button
                    type="button"
                    onClick={closeProvisionModal}
                    className="min-h-[44px] rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Masjid name
                      <input
                        required
                        minLength={2}
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Masjid al-Hidayah"
                        className={INPUT_CLASS}
                      />
                    </label>
                    <label className="block text-sm font-medium text-gray-700">
                      Slug
                      <input
                        readOnly
                        tabIndex={-1}
                        value={generatedSlug}
                        placeholder="Auto-generated from name"
                        className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 font-mono text-sm text-gray-500"
                      />
                    </label>
                  </div>

                  <div>
                    <label
                      htmlFor="provision-address"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Address
                    </label>
                    <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                      <input
                        id="provision-address"
                        type="text"
                        value={form.address}
                        onChange={(e) => {
                          setProvisionAddressDirty(true);
                          setForm({ ...form, address: e.target.value });
                        }}
                        placeholder="e.g. 123 Main St, Vancouver, BC"
                        className="block min-h-[44px] flex-1 rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
                      />
                      {(provisionAddressDirty || !form.latitude || !form.longitude) && (
                        <button
                          type="button"
                          onClick={lookupProvisionAddress}
                          disabled={lookingUpAddress || form.address.trim().length < 5}
                          className="min-h-[44px] shrink-0 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 shadow-theme-xs transition-colors hover:bg-gray-50 disabled:opacity-50"
                        >
                          {lookingUpAddress ? 'Looking up…' : 'Find coordinates'}
                        </button>
                      )}
                    </div>
                    {lookingUpAddress && (
                      <p className="mt-1.5 text-xs text-gray-500" role="status">
                        Looking up latitude and longitude…
                      </p>
                    )}
                    {matchedAddress && !lookingUpAddress && (
                      <p className="mt-1.5 text-xs text-emerald-700" role="status">
                        Coordinates updated from: {matchedAddress}
                      </p>
                    )}
                    {addressLookupError && !lookingUpAddress && (
                      <p className="mt-1.5 text-xs text-amber-700" role="status">
                        {addressLookupError}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="provision-website"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Masjid website (optional)
                    </label>
                    <input
                      id="provision-website"
                      type="url"
                      value={form.websiteUrl}
                      onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
                      placeholder="https://yourmasjid.org"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <details
                    open={provisionLocationOpen || Boolean(addressLookupError)}
                    onToggle={(e) => setProvisionLocationOpen(e.currentTarget.open)}
                    className="rounded-xl border border-gray-200 bg-gray-50/60 px-4 py-3"
                  >
                    <summary className="min-h-[44px] cursor-pointer py-2 text-sm font-semibold text-gray-800">
                      Location details (auto-detected)
                    </summary>
                    <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Latitude
                        <input
                          required
                          type="number"
                          min="-90"
                          max="90"
                          step="any"
                          value={form.latitude}
                          onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                          placeholder="49.2652047"
                          className={INPUT_CLASS + ' tabular-nums'}
                        />
                      </label>
                      <label className="block text-sm font-medium text-gray-700">
                        Longitude
                        <input
                          required
                          type="number"
                          min="-180"
                          max="180"
                          step="any"
                          value={form.longitude}
                          onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                          placeholder="-122.7789"
                          className={INPUT_CLASS + ' tabular-nums'}
                        />
                      </label>
                    </div>
                  </details>

                  <div className="border-t border-gray-100 pt-4">
                    <h3 className="text-sm font-semibold text-gray-900">
                      Initial administrator (optional)
                    </h3>
                    <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Admin email
                        <input
                          required={Boolean(form.adminPassword)}
                          type="email"
                          value={form.adminEmail}
                          onChange={(e) => setForm({ ...form, adminEmail: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </label>
                      <label className="block text-sm font-medium text-gray-700">
                        Admin password (11+ chars)
                        <input
                          required={Boolean(form.adminEmail.trim())}
                          minLength={11}
                          type="password"
                          value={form.adminPassword}
                          onChange={(e) => setForm({ ...form, adminPassword: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={closeProvisionModal}
                      className="min-h-[44px] rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button className="min-h-[44px] rounded-lg bg-brand-500 px-5 py-2 text-sm font-medium text-white shadow-theme-xs hover:bg-brand-600">
                      Create masjid
                    </button>
                  </div>
                </>
              )}
            </div>
          </form>
        </div>
      )}

      {/* One-Time API Key Modal */}
      {oneTimeKey && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="key-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-lg sm:p-6">
            <h2 id="key-title" className="text-lg font-semibold text-gray-900">
              Save this API key now
            </h2>
            <p className="mt-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              This key will not be shown again. Copy it and store it securely.
            </p>
            <code className="mt-3 block break-all rounded-xl border border-gray-200 bg-gray-50 p-3.5 font-mono text-xs text-gray-800">
              {oneTimeKey}
            </code>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(oneTimeKey);
                  setCopiedKey(true);
                }}
                className="min-h-[44px] rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50"
              >
                {copiedKey ? 'Copied!' : 'Copy key'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOneTimeKey('');
                  setCopiedKey(false);
                }}
                className="min-h-[44px] rounded-lg bg-brand-500 px-5 py-2 text-sm font-medium text-white shadow-theme-xs hover:bg-brand-600"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
