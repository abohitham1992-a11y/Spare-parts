import { useI18n } from '@/i18n/I18nContext';
import { Construction } from 'lucide-react';

interface PlaceholderProps {
  navKey: string;
}

export function Placeholder({ navKey }: PlaceholderProps) {
  const { t, tr } = useI18n();
  const titleMap: Record<string, { ar: string; en: string }> = {
    search: tr.nav.search,
    reports: tr.nav.reports,
    sap: tr.nav.sap,
    settings: tr.nav.settings,
  };
  const title = titleMap[navKey] ?? tr.nav.dashboard;

  const sapNote =
    navKey === 'sap'
      ? {
          ar: 'هذه الواجهة جاهزة لربط نظام SAP S/4HANA مستقبلاً. سيتم جلب البيانات من الماستر ماتيريال عبر OData.',
          en: 'This screen is prepared for future SAP S/4HANA integration. Data will be pulled from the material master via OData.',
        }
      : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-brand-900">{t(title)}</h1>
      </div>
      <div className="bg-white rounded-xl shadow-card border border-slate-200/70 py-20 text-center">
        <Construction className="w-12 h-12 mx-auto text-brand-300 mb-3" />
        <p className="text-sm font-semibold text-brand-800">
          {t({ ar: 'هذه الصفحة قيد التطوير', en: 'This page is under construction' })}
        </p>
        {sapNote && <p className="text-xs text-slate-500 mt-2 max-w-md mx-auto">{t(sapNote)}</p>}
      </div>
    </div>
  );
}
