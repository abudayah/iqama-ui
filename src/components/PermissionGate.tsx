import { useTranslation } from 'react-i18next';
import { hasPermission } from '../logic/permissions';
import { useAdminAuth } from './AdminAuthGate';
import type { Permission } from '../store/session-store';

export function PermissionGate({ permission, children }: { permission: Permission; children: React.ReactNode }) {
  const { principal } = useAdminAuth();
  const { t } = useTranslation();
  if (!hasPermission(principal, permission)) {
    return <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{t('auth.permissionDenied')}</div>;
  }
  return <>{children}</>;
}
