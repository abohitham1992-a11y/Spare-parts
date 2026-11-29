import { useI18n } from '@/i18n/I18nContext';
import type { RequestStatus, Criticality } from '@/types';

const statusStyles: Record<RequestStatus, string> = {
  new: 'bg-slate-100 text-slate-700',
  review: 'bg-blue-100 text-blue-700',
  approved: 'bg-emerald-100 text-emerald-700',
  supplying: 'bg-amber-100 text-amber-700',
  completed: 'bg-brand-100 text-brand-700',
  rejected: 'bg-rose-100 text-rose-700',
};

export function StatusBadge({ status }: { status: RequestStatus }) {
  const { t, tr } = useI18n();
  return (
    <span className={`text-[10px] font-semibold px-2 py-1 rounded-full whitespace-nowrap ${statusStyles[status]}`}>
      {t(tr.statuses[status])}
    </span>
  );
}

const critStyles: Record<Criticality, string> = {
  high: 'bg-rose-100 text-rose-700',
  medium: 'bg-amber-100 text-amber-700',
  low: 'bg-emerald-100 text-emerald-700',
};

export function CriticalityBadge({ level }: { level: Criticality }) {
  const { t, tr } = useI18n();
  return (
    <span className={`text-[10px] font-semibold px-2 py-1 rounded-full whitespace-nowrap ${critStyles[level]}`}>
      {t(tr.criticality[level])}
    </span>
  );
}
