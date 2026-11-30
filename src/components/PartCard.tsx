import { useI18n } from '@/i18n/I18nContext';
import { PartIcon } from '@/components/PartIcons';
import { Pencil, Trash2 } from 'lucide-react';
import type { SparePartWithRelations, CategoryKey } from '@/types';

interface PartCardProps {
  part: SparePartWithRelations;
  onClick: () => void;
  onEdit?: (part: SparePartWithRelations) => void;
  onDelete?: (part: SparePartWithRelations) => void;
  selectable?: boolean;
  selected?: boolean;
  onToggleSelect?: (id: string) => void;
}

export function PartCard({ part, onClick, onEdit, onDelete, selectable, selected, onToggleSelect }: PartCardProps) {
  const { lang, t, tr } = useI18n();

  const categoryKey: CategoryKey | null = part.category?.key ?? null;
  const locationLabel = part.location
    ? lang === 'ar'
      ? part.location.name_ar
      : part.location.name_en
    : null;

  const outOfStock = part.stock === 0;
  const lowStock = part.stock > 0 && part.stock <= part.min_stock;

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

  const dash = '—';
  const priceText =
    part.price !== null && part.price !== undefined
      ? `${Number(part.price).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')} ${part.currency ?? ''}`.trim()
      : dash;

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit?.(part);
  };
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete?.(part);
  };
  const handleSelect = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleSelect?.(part.id);
  };

  return (
    <div
      className="group bg-white rounded-xl shadow-card hover:shadow-card-hover border border-slate-200/70 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 animate-fade-in-up flex"
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onClick();
      }}
    >
      {/* LEFT: information fields */}
      <div className="flex-1 p-4 space-y-2 min-w-0">
        {/* Checkbox + action buttons row */}
        {(selectable || onEdit || onDelete) && (
          <div className="flex items-center justify-between mb-1">
            {selectable ? (
              <input
                type="checkbox"
                checked={selected ?? false}
                onChange={() => onToggleSelect?.(part.id)}
                onClick={handleSelect}
                className="w-4 h-4 rounded accent-brand-500"
                aria-label="select part"
              />
            ) : (
              <span />
            )}
            <div className="flex items-center gap-1">
              {onEdit && (
                <button
                  onClick={handleEdit}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors"
                  aria-label={t(tr.parts.edit)}
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}
              {onDelete && (
                <button
                  onClick={handleDelete}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  aria-label={t(tr.parts.delete)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* 1. Part Name (English) — prominent bold */}
        <h3 className="font-bold text-brand-900 text-base leading-snug line-clamp-2">
          {part.name_en || dash}
        </h3>

        {/* 2. Arabic Description */}
        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
          {part.description_ar || dash}
        </p>

        {/* 3. SAP Material Number */}
        <InfoRow label={t(tr.parts.sapMaterialNumber)} value={part.sp_number || dash} />

        {/* 4. Part Number */}
        <InfoRow label={t(tr.parts.partNumberShort)} value={part.part_number || dash} />

        {/* 5. Storage Location */}
        <InfoRow label={t(tr.parts.storageLocation)} value={locationLabel || dash} />

        {/* 6. Part Price */}
        <InfoRow label={t(tr.parts.partPrice)} value={priceText} />

        {/* 7. Criticality badge + 8. Stock — preserved existing */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <span className={`text-[10px] font-semibold px-2 py-1 rounded-full ${critColor}`}>
            {t(tr.criticality[part.criticality])}
          </span>
          <span className={`text-sm font-bold ${stockColor}`}>
            {outOfStock
              ? t(tr.parts.outOfStock)
              : `${part.stock} ${lang === 'ar' ? part.unit_ar : part.unit_en}`}
          </span>
        </div>
      </div>

      {/* RIGHT: image */}
      <div className="w-28 sm:w-32 shrink-0 bg-gradient-to-br from-brand-50 to-brand-100 grid place-items-center relative">
        {categoryKey && (
          <PartIcon
            category={categoryKey}
            className="w-20 h-20 transition-transform duration-300 group-hover:scale-110"
          />
        )}
        {part.images && part.images.length > 0 && (
          <span className="absolute bottom-1.5 end-1.5 text-[9px] font-medium px-1.5 py-0.5 rounded bg-white/80 text-slate-600">
            {part.images.length} 📷
          </span>
        )}
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-1.5 text-xs">
      <span className="text-slate-400 shrink-0">{label}:</span>
      <span className="text-brand-800 font-medium truncate">{value}</span>
    </div>
  );
}
