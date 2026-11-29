import { useI18n } from '@/i18n/I18nContext';
import { LayoutDashboard, Boxes, Search, BarChart3, Database, Settings, X, Cpu, Send, Home } from 'lucide-react';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  current: string;
  onNavigate: (key: string) => void;
}

export function Sidebar({ open, onClose, current, onNavigate }: SidebarProps) {
  const { t, tr } = useI18n();

  const items = [
    { key: 'dashboard', label: t(tr.nav.dashboard), icon: LayoutDashboard },
    { key: 'parts', label: t(tr.nav.parts), icon: Boxes },
    { key: 'search', label: t(tr.nav.search), icon: Search },
    { key: 'reports', label: t(tr.nav.reports), icon: BarChart3 },
    { key: 'sap', label: t(tr.nav.sap), icon: Database },
    { key: 'settings', label: t(tr.nav.settings), icon: Settings },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-brand-900/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed z-40 top-0 h-screen w-64 bg-brand-800 text-brand-100 flex flex-col transition-transform duration-300 lg:translate-x-0 lg:sticky lg:top-0 lg:z-auto lg:h-screen shrink-0 ${
          open ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full'
        }`}
        style={{ insetInlineStart: 0 }}
      >
        {/* Brand header */}
        <div className="flex items-center justify-between gap-3 px-5 h-16 border-b border-brand-700/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-accent-500 grid place-items-center shadow-md">
              <Cpu className="w-5 h-5 text-white" />
            </div>
            <div className="leading-tight">
              <div className="font-bold text-white text-sm">{t(tr.appName)}</div>
              <div className="text-[10px] text-brand-300">{t(tr.common.sapReady)}</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden text-brand-300 hover:text-white p-1"
            aria-label="close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto scrollbar-thin py-4 px-3 space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            const active = current === item.key;
            return (
              <button
                key={item.key}
                onClick={() => {
                  onNavigate(item.key);
                  onClose();
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? 'bg-accent-500 text-white shadow-md'
                    : 'text-brand-200 hover:bg-brand-700/60 hover:text-white'
                }`}
              >
                <Icon className={`w-5 h-5 shrink-0 ${active ? '' : 'text-brand-300'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer badge */}
        <div className="px-4 py-3 border-t border-brand-700/60 shrink-0">
          <div className="flex items-center gap-2 text-[11px] text-brand-300">
            <span className="w-2 h-2 rounded-full bg-accent-400 animate-pulse" />
            {t(tr.common.demoMode)}
          </div>
        </div>
      </aside>
    </>
  );
}
