import { Suspense, lazy, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import MobileNav from '@/components/MobileNav';
import SettingsModal from '@/components/SettingsModal';
import Spinner from '@/components/Spinner';

const Dashboard = lazy(() => import('@/views/Dashboard'));
const Estimator = lazy(() => import('@/views/Estimator'));
const Vault = lazy(() => import('@/views/Vault'));
const Punchlist = lazy(() => import('@/views/Punchlist'));
const Chat = lazy(() => import('@/views/Chat'));

const VIEWS = {
  dashboard: Dashboard,
  estimate: Estimator,
  vault: Vault,
  punchlist: Punchlist,
  consult: Chat,
};

export default function App() {
  const { user, authReady, authError, retry } = useAuth();
  const { t } = useSettings();
  const [active, setActive] = useState('dashboard');
  const [settingsOpen, setSettingsOpen] = useState(false);

  if (!authReady) {
    return (
      <div className="app-surface h-screen flex flex-col items-center justify-center gap-4">
        <Spinner size={28} className="text-neon" />
        <p className="mono uppercase text-xs tracking-widest text-slate-400">
          {t('auth.initializing')}
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="app-surface h-screen flex items-center justify-center p-6">
        <div className="max-w-lg w-full glass border border-red-500/30 rounded-3xl p-8 space-y-4">
          <h2 className="text-xl font-black uppercase text-red-400">{t('auth.failed')}</h2>
          <p className="text-sm text-slate-300">{authError || t('auth.noSession')}</p>
          <button
            onClick={retry}
            className="px-5 py-3 bg-neon text-slate-950 rounded-xl font-black text-xs uppercase"
          >
            {t('auth.retry')}
          </button>
        </div>
      </div>
    );
  }

  const ActiveView = VIEWS[active] || Dashboard;

  return (
    <div className="app-surface h-screen flex flex-col overflow-hidden selection:bg-neon/30">
      <Header onOpenSettings={() => setSettingsOpen(true)} />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar active={active} onChange={setActive} />

        <main className="flex-1 overflow-y-auto custom-scrollbar p-5 sm:p-10">
          <div className="max-w-6xl mx-auto">
            <Suspense
              fallback={
                <div className="flex justify-center py-24">
                  <Spinner size={28} className="text-neon" />
                </div>
              }
            >
              <ActiveView onNavigate={setActive} />
            </Suspense>
          </div>
        </main>
      </div>

      <MobileNav active={active} onChange={setActive} />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
