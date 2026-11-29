import { useI18n } from '@/i18n/I18nContext';
import { PartIcon } from '@/components/PartIcons';
import { X, Package, Factory, MapPin, AlertTriangle, Calendar, Tag } from 'lucide-react';
import type { SparePart } from '@/types';

interface PartDetailModalProps {
  part: SparePart | null;
  onClose: () => void;
}

export function PartDetailModal({ part, onClose }: PartDetailModalProps) {
  const { lang, t, tr } = useI18n();
  if (!part) return null;

  const name = lang === 'ar' ? part.nameAr : part.nameEn;
  const location = lang === 'ar' ? part.locationAr : part.locationEn;
  const description = lang === 'ar' ? part.descriptionAr : part.descriptionEn;
  const categoryLabel = t(tr.categories[part.category]);
  const criticalityLabel = t(tr.criticality[part.criticality]);

  const outOfStock = part.stock === 0;
  const lowStock = part.stock > 0 && part.stock <= 15;

  const critColor =
    part.criticality === 'high'
      ? 'bg-rose-100 text-rose-700'
      : part.criticality === 'medium'
        ? 'bg-amber-100 text-amber-700'
        : 'bg-emerald-100 text-emerald-700';

  return (
    <div
      className="fixed inset-0 z-50 bg-brand-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in-up"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto scrollbar-thin"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header image */}
        <div className="relative h-44 bg-gradient-to-br from-brand-50 to-brand-100 grid place-items-center">
          <PartIcon category={part.category} className="w-28 h-28" />
          <button
            onClick={onClose}
            className="absolute top-3 end-3 p-2 rounded-full bg-white/80 hover:bg-white text-brand-700 shadow-sm"
            aria-label={t(tr.parts.close)}
          >
            <X className="w-4 h-4" />
          </button>
          <span className={`absolute top-3 start-3 text-xs font-semibold px-2.5 py-1 rounded-full ${critColor}`}>
            {criticalityLabel}
          </span>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          <div>
            <h2 className="text-xl font-bold text-brand-900">{name}</h2>
            <span className="inline-block mt-1 text-xs font-medium px-2 py-0.5 rounded bg-brand-50 text-brand-600">
              {categoryLabel}
            </span>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">{description}</p>

          {/* Key facts grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Fact icon={Tag} label={t(tr.parts.partNumber)} value={part.partNumber} />
            <Fact icon={Factory} label={t(tr.parts.factoryNumber)} value={part.factoryNumber} />
            <Fact icon={MapPin} label={t(tr.parts.location)} value={location} />
            <Fact
              icon={Package}
              label={t(tr.parts.stock)}
              value={
                <span className={outOfStock ? 'text-rose-600' : lowStock ? 'text-amber-600' : 'text-emerald-600'}>
                  {outOfStock
                    ? t(tr.parts.outOfStock)
                    : `${part.stock} ${lang === 'ar' ? part.unitAr : part.unitEn}`}
                </span>
              }
            />
            <Fact icon={AlertTriangle} label={t(tr.parts.criticality)} value={criticalityLabel} />
            <Fact icon={Calendar} label={t(tr.parts.lastUpdated)} value={part.lastUpdated} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Fact({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Tag;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100">
      <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 grid place-items-center shrink-0">
        <Icon className="w-4 h-4" />
      </div>
      <div className="min-w-0">
        <div className="text-[11px] text-slate-400">{label}</div>
        <div className="text-sm font-semibold text-brand-900 truncate">{value}</div>
      </div>
    </div>
  );
}
