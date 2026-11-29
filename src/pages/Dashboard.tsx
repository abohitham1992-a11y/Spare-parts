import { useMemo } from 'react';
import { useI18n } from '@/i18n/I18nContext';
import { PartIcon } from '@/components/PartIcons';
import type { SparePart, Category } from '@/types';
import { Boxes, AlertTriangle, ShieldAlert, Layers, ArrowRight, ArrowLeft } from 'lucide-react';

interface DashboardProps {
  parts: SparePart[];
  onPartClick: (part: SparePart) => void;
  onViewAll: () => void;
}

const CATEGORY_ORDER: Category[] = [
  'bearing',
  'gear',
  'pump',
  'valve',
  'motor',
  'filter',
  'seal',
  'belt',
];

export function Dashboard({ parts, onPartClick, onViewAll }: DashboardProps) {
  const { lang, t, tr } = useI18n();

  const stats = useMemo(() => {
    const lowStock = parts.filter((p) => p.stock > 0 && p.stock <= 15).length;
    const critical = parts.filter((p) => p.criticality === 'high').length;
    const outOfStock = parts.filter((p) => p.stock === 0).length;
    const totalUnits = parts.reduce((s, p) => s + p.stock, 0);

    const byCategory = CATEGORY_ORDER.map((cat) => ({
      category: cat,
      count: parts.filter((p) => p.category === cat).length,
      stock: parts.filter((p) => p.category === cat).reduce((s, p) => s + p.stock, 0),
    }));
    const maxCatCount = Math.max(1, ...byCategory.map((c) => c.count));

    const byCriticality = [
      { key: 'high' as const, count: parts.filter((p) => p.criticality === 'high').length },
      { key: 'medium' as const, count: parts.filter((p) => p.criticality === 'medium').length },
      { key: 'low' as const, count: parts.filter((p) => p.criticality === 'low').length },
    ];
    const totalCrit = parts.length || 1;

    return { lowStock, critical, outOfStock, totalUnits, byCategory, maxCatCount, byCriticality, totalCrit };
  }, [parts]);

  const recent = useMemo(
    () =>
      [...parts]
        .sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated))
        .slice(0, 5),
    [parts],
  );

  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div>
        <h1 className="text-2xl font-bold text-brand-900">{t(tr.dashboard.title)}</h1>
        <p className="text-sm text-slate-500 mt-1">{t(tr.dashboard.subtitle)}</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi
          icon={Boxes}
          color="brand"
          label={t(tr.dashboard.totalParts)}
          value={parts.length}
          sub={`${stats.totalUnits} ${t(tr.dashboard.units)}`}
        />
        <Kpi
          icon={AlertTriangle}
          color="amber"
          label={t(tr.dashboard.lowStock)}
          value={stats.lowStock}
          sub={`${stats.outOfStock} ${t(tr.parts.outOfStock)}`}
        />
        <Kpi
          icon={ShieldAlert}
          color="rose"
          label={t(tr.dashboard.critical)}
          value={stats.critical}
          sub={t(tr.parts.criticality)}
        />
        <Kpi
          icon={Layers}
          color="accent"
          label={t(tr.dashboard.categories)}
          value={stats.byCategory.filter((c) => c.count > 0).length}
          sub={t(tr.dashboard.stockByCategory)}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Stock by category — bar chart */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-card border border-slate-200/70 p-5">
          <h2 className="text-sm font-semibold text-brand-900 mb-4">
            {t(tr.dashboard.stockByCategory)}
          </h2>
          <div className="space-y-3">
            {stats.byCategory.map((c) => (
              <div key={c.category} className="flex items-center gap-3">
                <div className="w-28 sm:w-32 shrink-0 text-xs text-slate-600 truncate">
                  {t(tr.categories[c.category])}
                </div>
                <div className="flex-1 h-7 bg-slate-100 rounded-md overflow-hidden relative">
                  <div
                    className="h-full bg-gradient-to-r from-brand-500 to-accent-500 rounded-md animate-bar transition-all"
                    style={{ width: `${(c.count / stats.maxCatCount) * 100}%` }}
                  />
                </div>
                <div className="w-8 text-end text-xs font-semibold text-brand-700">{c.count}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Criticality donut */}
        <div className="bg-white rounded-xl shadow-card border border-slate-200/70 p-5">
          <h2 className="text-sm font-semibold text-brand-900 mb-4">
            {t(tr.dashboard.criticalityDistribution)}
          </h2>
          <Donut
            segments={[
              { value: stats.byCriticality[0].count, color: '#e11d48' },
              { value: stats.byCriticality[1].count, color: '#d97706' },
              { value: stats.byCriticality[2].count, color: '#059669' },
            ]}
          />
          <div className="mt-4 space-y-2">
            {stats.byCriticality.map((c) => (
              <div key={c.key} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-600">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      c.key === 'high'
                        ? 'bg-rose-600'
                        : c.key === 'medium'
                          ? 'bg-amber-600'
                          : 'bg-emerald-600'
                    }`}
                  />
                  {t(tr.criticality[c.key])}
                </span>
                <span className="font-semibold text-brand-900">
                  {Math.round((c.count / stats.totalCrit) * 100)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent parts */}
      <div className="bg-white rounded-xl shadow-card border border-slate-200/70 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-brand-900">{t(tr.dashboard.recentParts)}</h2>
          <button
            onClick={onViewAll}
            className="flex items-center gap-1 text-xs font-semibold text-accent-600 hover:text-accent-700"
          >
            {t(tr.dashboard.viewAll)}
            <Arrow className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-start text-[11px] uppercase tracking-wide text-slate-400 border-b border-slate-100">
                <th className="text-start font-medium py-2 px-2">{t(tr.parts.partNumber)}</th>
                <th className="text-start font-medium py-2 px-2 hidden sm:table-cell">{t(tr.parts.factoryNumber)}</th>
                <th className="text-start font-medium py-2 px-2">{t(tr.parts.category)}</th>
                <th className="text-start font-medium py-2 px-2 hidden md:table-cell">{t(tr.parts.stock)}</th>
                <th className="text-start font-medium py-2 px-2 hidden md:table-cell">{t(tr.parts.criticality)}</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((part) => {
                const lowStock = part.stock > 0 && part.stock <= 15;
                return (
                  <tr
                    key={part.id}
                    onClick={() => onPartClick(part)}
                    className="cursor-pointer hover:bg-brand-50/50 transition-colors border-b border-slate-50 last:border-0"
                  >
                    <td className="py-2.5 px-2">
                      <div className="flex items-center gap-2">
                        <PartIcon category={part.category} className="w-7 h-7 shrink-0" />
                        <span className="font-medium text-brand-900 text-xs">
                          {lang === 'ar' ? part.nameAr : part.nameEn}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5 ps-9">{part.partNumber}</div>
                    </td>
                    <td className="py-2.5 px-2 text-xs text-slate-500 hidden sm:table-cell">{part.factoryNumber}</td>
                    <td className="py-2.5 px-2">
                      <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {t(tr.categories[part.category])}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 hidden md:table-cell">
                      <span
                        className={`text-xs font-semibold ${
                          part.stock === 0 ? 'text-rose-600' : lowStock ? 'text-amber-600' : 'text-emerald-600'
                        }`}
                      >
                        {part.stock}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 hidden md:table-cell">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full ${
                          part.criticality === 'high'
                            ? 'bg-rose-100 text-rose-700'
                            : part.criticality === 'medium'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {t(tr.criticality[part.criticality])}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Kpi({
  icon: Icon,
  color,
  label,
  value,
  sub,
}: {
  icon: typeof Boxes;
  color: 'brand' | 'amber' | 'rose' | 'accent';
  label: string;
  value: number;
  sub: string;
}) {
  const colors = {
    brand: 'bg-brand-50 text-brand-600',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
    accent: 'bg-accent-500/10 text-accent-600',
  };
  return (
    <div className="bg-white rounded-xl shadow-card border border-slate-200/70 p-4 hover:shadow-card-hover transition-shadow">
      <div className="flex items-center justify-between">
        <div className={`w-10 h-10 rounded-lg grid place-items-center ${colors[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="text-2xl font-bold text-brand-900">{value}</div>
      </div>
      <div className="mt-3 text-xs text-slate-500">{label}</div>
      <div className="text-[11px] text-slate-400 mt-0.5">{sub}</div>
    </div>
  );
}

function Donut({ segments }: { segments: { value: number; color: string }[] }) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const radius = 54;
  const circ = 2 * Math.PI * radius;
  let offset = 0;
  return (
    <div className="relative w-36 h-36 mx-auto">
      <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
        <circle cx="70" cy="70" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="14" />
        {segments.map((seg, i) => {
          const len = (seg.value / total) * circ;
          const el = (
            <circle
              key={i}
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth="14"
              strokeDasharray={`${len} ${circ - len}`}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
            />
          );
          offset += len;
          return el;
        })}
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <div className="text-2xl font-bold text-brand-900">{total}</div>
          <div className="text-[10px] text-slate-400">total</div>
        </div>
      </div>
    </div>
  );
}
