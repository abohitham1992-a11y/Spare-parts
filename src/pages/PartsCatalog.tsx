import { useMemo, useState } from 'react';
import { useI18n } from '@/i18n/I18nContext';
import { PartCard } from '@/components/PartCard';
import { Search, X, Image as ImageIcon, Filter, PackageSearch } from 'lucide-react';
import type { SparePart, Category } from '@/types';

interface PartsCatalogProps {
  parts: SparePart[];
  onPartClick: (part: SparePart) => void;
}

const CATEGORIES: Category[] = [
  'bearing',
  'gear',
  'pump',
  'valve',
  'motor',
  'filter',
  'seal',
  'belt',
];

export function PartsCatalog({ parts, onPartClick }: PartsCatalogProps) {
  const { lang, t, tr } = useI18n();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | 'all'>('all');
  const [criticality, setCriticality] = useState<'all' | 'low' | 'medium' | 'high'>('all');
  const [showImageSearch, setShowImageSearch] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return parts.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (criticality !== 'all' && p.criticality !== criticality) return false;
      if (!q) return true;
      const haystack = [
        p.partNumber,
        p.factoryNumber,
        p.nameAr,
        p.nameEn,
        p.locationAr,
        p.locationEn,
        p.descriptionAr,
        p.descriptionEn,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [parts, query, category, criticality]);

  const hasFilters = query.trim() !== '' || category !== 'all' || criticality !== 'all';

  const clearFilters = () => {
    setQuery('');
    setCategory('all');
    setCriticality('all');
  };

  return (
    <div className="space-y-5">
      {/* Heading */}
      <div>
        <h1 className="text-2xl font-bold text-brand-900">{t(tr.parts.title)}</h1>
        <p className="text-sm text-slate-500 mt-1">{t(tr.parts.subtitle)}</p>
      </div>

      {/* Search & filters */}
      <div className="bg-white rounded-xl shadow-card border border-slate-200/70 p-4 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute top-1/2 -translate-y-1/2 start-3 w-4 h-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(tr.parts.searchPlaceholder)}
              className="w-full ps-9 pe-9 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-sm text-brand-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent transition"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute top-1/2 -translate-y-1/2 end-3 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowImageSearch((v) => !v)}
            className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold border transition-colors ${
              showImageSearch
                ? 'bg-accent-500 text-white border-accent-500'
                : 'bg-white text-accent-600 border-accent-200 hover:bg-accent-500/10'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            {t(tr.parts.imageSearch)}
          </button>
        </div>

        {/* Image search placeholder panel */}
        {showImageSearch && (
          <div className="rounded-lg border-2 border-dashed border-accent-300 bg-accent-500/5 p-6 text-center animate-fade-in-up">
            <ImageIcon className="w-8 h-8 mx-auto text-accent-500 mb-2" />
            <p className="text-sm font-medium text-brand-800">{t(tr.parts.imageSearch)}</p>
            <p className="text-xs text-slate-500 mt-1">{t(tr.parts.imageSearchHint)}</p>
          </div>
        )}

        {/* Filter row */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Filter className="w-3.5 h-3.5" />
            {t(tr.parts.category)}:
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Category | 'all')}
            className="text-sm px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-brand-800 focus:outline-none focus:ring-2 focus:ring-brand-400"
          >
            <option value="all">{t(tr.parts.allCategories)}</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {t(tr.categories[c])}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            {t(tr.parts.criticality)}:
          </div>
          <select
            value={criticality}
            onChange={(e) => setCriticality(e.target.value as typeof criticality)}
            className="text-sm px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-brand-800 focus:outline-none focus:ring-2 focus:ring-brand-400"
          >
            <option value="all">{t(tr.parts.allCriticality)}</option>
            <option value="high">{t(tr.criticality.high)}</option>
            <option value="medium">{t(tr.criticality.medium)}</option>
            <option value="low">{t(tr.criticality.low)}</option>
          </select>

          {hasFilters && (
            <button
              onClick={clearFilters}
              className="ms-auto flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
            >
              <X className="w-3.5 h-3.5" />
              {t(tr.parts.clearFilters)}
            </button>
          )}
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-500">
          {filtered.length} {t(tr.parts.results)}
        </span>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl shadow-card border border-slate-200/70 py-16 text-center">
          <PackageSearch className="w-12 h-12 mx-auto text-slate-300 mb-3" />
          <p className="text-sm font-semibold text-brand-800">{t(tr.parts.noResults)}</p>
          <p className="text-xs text-slate-400 mt-1">{t(tr.parts.noResultsHint)}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((part) => (
            <PartCard key={part.id} part={part} onClick={() => onPartClick(part)} />
          ))}
        </div>
      )}
    </div>
  );
}
