import { useI18n } from '@/i18n/I18nContext';
import { PartIcon } from '@/components/PartIcons';
import { X, Package, Factory, MapPin, AlertTriangle, Calendar, Tag, DollarSign, FileText } from 'lucide-react';
import type { SparePartWithRelations, CategoryKey } from '@/types';

interface PartDetailModalProps {
  part: SparePartWithRelations | null;
  onClose: () => void;
}

export function PartDetailModal({ part, onClose }: PartDetailModalProps) {
  const { lang, t, tr } = useI18n();
  if (!part) return null;

  const categoryKey: CategoryKey | null = part.category?.key ?? null;
  const locationLabel = part.location
    ? lang === 'ar'
      ? part.location.name_ar
      : part.location.name_en
    : null;
  const categoryLabel = part.category
    ? lang === 'ar'
      ? part.category.name_ar
      : part.category.name_en
    : null;

  const outOfStock = part.stock === 0;
  const lowStock = part.stock > 0 && part.stock <= part.min_stock;

  const critColor =
    part.criticality === 'high'
      ? 'bg-rose-100 text-rose-700'
      : part.criticality === 'medium'
        ? 'bg-amber-100 text-amber-700'
        : 'bg-emerald-100 text-emerald-700';

  const dash = '—';
  const priceText =
    part.price !== null && part.price !== undefined
      ? `${Number(part.price).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')} ${part.currency ?? ''}`.trim()
      : dash;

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
          {categoryKey && <PartIcon category={categoryKey} className="w-28 h-28" />}
          <button
            onClick={onClose}
            className="absolute top-3 end-3 p-2 rounded-full bg-white/80 hover:bg-white text-brand-700 shadow-sm"
            aria-label={t(tr.parts.close)}
          >
            <X className="w-4 h-4" />
          </button>
          <span className={`absolute top-3 start-3 text-xs font-semibold px-2.5 py-1 rounded-full ${critColor}`}>
            {t(tr.criticality[part.criticality])}
          </span>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Part Name (English) — bold prominent */}
          <div>
            <h2 className="text-xl font-bold text-brand-900">{part.name_en || dash}</h2>
            {categoryLabel && (
              <span className="inline-block mt-1 text-xs font-medium px-2 py-0.5 rounded bg-brand-50 text-brand-600">
                {categoryLabel}
              </span>
            )}
          </div>

          {/* Arabic Description */}
          <div className="flex items-start gap-2">
            <FileText className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <p className="text-sm text-slate-600 leading-relaxed">{part.description_ar || dash}</p>
          </div>

          {/* Key facts grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Fact icon={Tag} label={t(tr.parts.sapMaterialNumber)} value={part.sp_number || dash} />
            <Fact icon={Package} label={t(tr.parts.partNumberShort)} value={part.part_number || dash} />
            <Fact icon={Factory} label={t(tr.parts.manufacturerNumber)} value={part.manufacturer_number || dash} />
            <Fact icon={MapPin} label={t(tr.parts.storageLocation)} value={locationLabel || dash} />
            <Fact icon={DollarSign} label={t(tr.parts.partPrice)} value={priceText} />
            <Fact
              icon={Package}
              label={t(tr.parts.availableQty)}
              value={
                <span className={outOfStock ? 'text-rose-600' : lowStock ? 'text-amber-600' : 'text-emerald-600'}>
                  {outOfStock
                    ? t(tr.parts.outOfStock)
                    : `${part.stock} ${lang === 'ar' ? part.unit_ar : part.unit_en}`}
                </span>
              }
            />
            <Fact icon={AlertTriangle} label={t(tr.parts.criticality)} value={t(tr.criticality[part.criticality])} />
            <Fact icon={Calendar} label={t(tr.parts.lastUpdated)} value={part.last_updated || dash} />
          </div>

          {/* Images gallery */}
          {part.images && part.images.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-slate-500 mb-2">{t(tr.parts.images)}</h3>
              <div className="flex flex-wrap gap-2">
                {part.images.map((img) => (
                  <img
                    key={img.id}
                    src={img.image_url}
                    alt={img.caption ?? ''}
                    className="w-20 h-20 object-cover rounded-lg border border-slate-200"
                  />
                ))}
              </div>
            </div>
          )}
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
