/**
 * IqamaTabLayout — the single "Iqama" admin tab.
 *
 * A segmented control switches between Overrides (/admin, the default) and
 * Rules (/admin/iqama). The Rules draft lives here so it survives the switch;
 * a dot on "Rules" shows that it holds unsaved changes.
 */
import { useRef } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useIqamaRulesDraft } from '../hooks/useIqamaRulesDraft';
import { useAdminAuth } from '../components/AdminAuthGate';
import { hasPermission } from '../logic/permissions';

const TABS = [
  { id: 'rules', labelKey: 'admin.rules', path: '/admin/iqama' },
  { id: 'overrides', labelKey: 'admin.overrides', path: '/admin/iqama/overrides' },
] as const;

export function IqamaTabLayout() {
  const { t } = useTranslation();
  const { principal } = useAdminAuth();
  const visibleTabs = TABS.filter((item) =>
    item.id === 'rules'
      ? hasPermission(principal, 'masjid:iqama:write')
      : hasPermission(principal, 'masjid:overrides:write'),
  );
  const draft = useIqamaRulesDraft();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = Math.max(
    0,
    visibleTabs.findIndex(
      (item) => item.id === (pathname.startsWith('/admin/iqama/overrides') ? 'overrides' : 'rules'),
    ),
  );

  const go = (i: number) => {
    navigate(visibleTabs[i]!.path);
    refs.current[i]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') go((active + 1) % visibleTabs.length);
    else if (e.key === 'ArrowLeft') go((active + visibleTabs.length - 1) % visibleTabs.length);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(visibleTabs.length - 1);
    else return;
    e.preventDefault();
  };

  return (
    <div>
      <div className="mb-6">
        <div
          role="tablist"
          aria-label={t('admin.iqamaTabs')}
          className="inline-flex w-full max-w-md rounded-xl border border-gray-200 bg-gray-100 p-1"
          onKeyDown={onKeyDown}
        >
          {visibleTabs.map((tItem, i) => (
            <button
              key={tItem.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              role="tab"
              id={`iqama-tab-${tItem.id}`}
              aria-selected={active === i}
              aria-controls="iqama-tabpanel"
              tabIndex={active === i ? 0 : -1}
              onClick={() => go(i)}
              className={`flex-1 min-h-[44px] rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition ${
                active === i
                  ? 'bg-white text-gray-900 shadow-theme-xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {t(tItem.labelKey)}
              {tItem.id === 'rules' && draft.hasChanges && (
                <span
                  data-testid="rules-unsaved-dot"
                  role="img"
                  aria-label={t('admin.unsavedDot')}
                  className="inline-block h-2 w-2 rounded-full bg-brand-500"
                />
              )}
            </button>
          ))}
        </div>
      </div>
      <div
        role="tabpanel"
        id="iqama-tabpanel"
        aria-labelledby={`iqama-tab-${visibleTabs[active]!.id}`}
      >
        <Outlet context={draft} />
      </div>
    </div>
  );
}
