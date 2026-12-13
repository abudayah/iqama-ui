import { useTranslation } from 'react-i18next';
import type { PrayerName } from '../../types/index';
import type { PrayerRule } from '../../types/iqama-rules';
import { describeRule } from '../../logic/iqama-rules';

interface Props {
  prayer: PrayerName;
  rule: PrayerRule;
  edited: boolean;
  todayIqama?: string | null;
  onClick: () => void;
}

export function RuleCard({ prayer, rule, edited, todayIqama, onClick }: Props) {
  const { t, i18n } = useTranslation();

  return (
    <button
      type="button"
      onClick={onClick}
      data-testid={`rule-card-${prayer}`}
      className="w-full text-start bg-white rounded-xl border border-gray-200 px-4 py-3 min-h-[44px] hover:border-brand-300 flex items-center justify-between gap-3"
    >
      <span className="min-w-0">
        <span className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-900">{t(`prayers.${prayer}`)}</span>
          {edited && (
            <span className="text-xs bg-brand-100 text-brand-700 rounded-full px-2 py-0.5">
              {t('rules.edited')}
            </span>
          )}
        </span>
        <span className="block text-sm text-gray-600 mt-0.5">{describeRule(rule)}</span>
      </span>
      <span className="flex shrink-0 items-center gap-3">
        {todayIqama && (
          <span className="text-sm font-semibold tabular-nums text-gray-900" dir="ltr">
            {todayIqama}
          </span>
        )}
        <span
          className={`text-gray-400 ${i18n.dir(i18n.language) === 'rtl' ? 'rotate-180' : ''}`}
          aria-hidden="true"
        >
          ›
        </span>
      </span>
    </button>
  );
}
