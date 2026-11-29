import { useI18n } from '@/i18n/I18nContext';
import { PartIcon } from '@/components/PartIcons';
import type { SparePart } from '@/types';

interface PartCardProps {
  part: SparePart;
  onClick: () => void;
}

export function PartCard({ part, onClick }: PartCardProps) {
  const { lang, t, tr } = useI18n();

  const name = lang === 'ar' ? part.nameAr : part.nameEn;
  const location = lang === 'ar' ? part.locationAr : part.locationEn;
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

  const stockColor = outOfStock
    ? 'text-rose-600'
    : lowStock
      ? 'text-amber-600'
      : 'text-emerald-600';

  return (
    <button
      onClick={onClick}
      className="group text-start bg-white rounded-xl shadow-card hover:shadow-card-hover border border-slate-200/70 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 animate-fade-in-up"
    >
      {/* Image area */}
      <div className="relative h-36 bg-gradient-to-br from-brand-50 to-brand-100 grid place-items-center overflow-hidden">
        <PartIcon
          category={part.category}
          className="w-24 h-24 transition-transform duration-300 group-hover:scale-110"
        />
        <span className={`absolute top-3 end-3 text-[10px] font-semibold px-2 py-1 rounded-full ${critColor}`}>
          {criticalityLabel}
        </span>
      </div>

      {/* Body */}
      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-brand-900 text-sm leading-snug line-clamp-2">{name}</h3>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <Tag label={`${t(tr.parts.partNumber)}: ${part.partNumber}`} />
          <Tag label={`${t(tr.parts.factoryNumber)}: ${part.factoryNumber}`} />
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <PinIcon />
          <span className="truncate">{location}</span>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <span className="text-[11px] text-slate-400">{categoryLabel}</span>
          <span className={`text-sm font-bold ${stockColor}`}>
            {outOfStock
              ? t(tr.parts.outOfStock)
              : `${part.stock} ${lang === 'ar' ? part.unitAr : part.unitEn}`}
          </span>
        </div>
      </div>
    </button>
  );
}

function Tag({ label }: { label: string }) {
  return (
    <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600">
      {label}
    </span>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 21s-6-6.3-6-11a6 6 0 1112 0c0 4.7-6 11-6 11z" strokeLinejoin="round" />
      <circle cx="12" cy="10" r="2.2" />
    </svg>
  );
}
