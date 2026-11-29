import { useEffect, useState } from 'react';
import { I18nProvider } from '@/i18n/I18nContext';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { Dashboard } from '@/pages/Dashboard';
import { PartsCatalog } from '@/pages/PartsCatalog';
import { Placeholder } from '@/pages/Placeholder';
import { PartDetailModal } from '@/components/PartDetailModal';
import { fetchParts } from '@/data/parts';
import type { SparePart } from '@/types';

function AppShell() {
  const [route, setRoute] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [parts, setParts] = useState<SparePart[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<SparePart | null>(null);

  useEffect(() => {
    fetchParts().then((data) => {
      setParts(data);
      setLoading(false);
    });
  }, []);

  const handleNavigate = (key: string) => {
    if (key === 'search') {
      setRoute('parts');
      return;
    }
    setRoute(key);
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        current={route}
        onNavigate={handleNavigate}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header onMenuClick={() => setSidebarOpen(true)} onSearchClick={() => setRoute('parts')} />

        <main className="flex-1 p-4 lg:p-6 overflow-x-hidden">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-xl shadow-card border border-slate-200/70 p-4 h-32 animate-pulse">
                  <div className="h-10 w-10 rounded-lg bg-slate-200 mb-3" />
                  <div className="h-4 w-2/3 bg-slate-200 rounded mb-2" />
                  <div className="h-3 w-1/2 bg-slate-100 rounded" />
                </div>
              ))}
            </div>
          ) : (
            <>
              {route === 'dashboard' && (
                <Dashboard
                  parts={parts}
                  onPartClick={setSelected}
                  onViewAll={() => setRoute('parts')}
                />
              )}
              {route === 'parts' && (
                <PartsCatalog parts={parts} onPartClick={setSelected} />
              )}
              {['reports', 'sap', 'settings'].includes(route) && <Placeholder navKey={route} />}
            </>
          )}
        </main>
      </div>

      <PartDetailModal part={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <AppShell />
    </I18nProvider>
  );
}
