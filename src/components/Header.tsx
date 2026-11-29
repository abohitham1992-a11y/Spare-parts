import { useI18n } from '@/i18n/I18nContext';
import { Menu, Languages, Bell, Search } from 'lucide-react';

interface HeaderProps {
  onMenuClick: () => void;
  onSearchClick: () => void;
}

export function Header({ onMenuClick, onSearchClick }: HeaderProps) {
  const { lang, toggleLang, t, tr } = useI18n();

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200 flex items-center gap-3 px-4 lg:px-6">
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-lg hover:bg-slate-100 text-brand-700"
        aria-label={t(tr.common.menu)}
      >
        <Menu className="w-5 h-5" />
      </button>

      <div className="flex-1 max-w-md hidden sm:block">
        <button
          onClick={onSearchClick}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-100 text-slate-400 text-sm hover:bg-slate-200/70 transition-colors"
        >
          <Search className="w-4 h-4" />
          <span>{t(tr.parts.searchPlaceholder)}</span>
        </button>
      </div>

      <div className="flex-1 sm:hidden" />

      <div className="flex items-center gap-2">
        <button
          onClick={toggleLang}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-brand-700 hover:bg-brand-50 transition-colors"
          aria-label="switch language"
        >
          <Languages className="w-4 h-4" />
          <span className="hidden sm:inline">{lang === 'ar' ? 'EN' : 'ع'}</span>
        </button>

        <button
          className="relative p-2 rounded-lg hover:bg-slate-100 text-brand-700"
          aria-label="notifications"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 end-1.5 w-2 h-2 rounded-full bg-rose-500" />
        </button>

        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 grid place-items-center text-white font-semibold text-sm shadow-sm">
          م
        </div>
      </div>
    </header>
  );
}
