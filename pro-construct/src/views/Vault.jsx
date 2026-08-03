import { useState } from 'react';
import { deleteDoc } from 'firebase/firestore';
import { FileText, ChevronDown, Download, Trash2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { useToast } from '@/context/ToastContext';
import { useUserCollection } from '@/hooks/useUserCollection';
import { userDoc, COLLECTIONS } from '@/lib/collections';
import { formatDateTime, formatCurrency, estimatesToCsv, downloadText } from '@/lib/format';
import { computeTotal, computeLineCost } from '@/lib/pricing';
import { printTakeoff } from '@/lib/printTakeoff';

export default function Vault() {
  const { user } = useAuth();
  const { t, company, unitCosts } = useSettings();
  const toast = useToast();
  const { data: estimates, loading } = useUserCollection(user?.uid, COLLECTIONS.estimates);
  const [expanded, setExpanded] = useState(null);

  const remove = async (id) => {
    if (!user) return;
    try {
      await deleteDoc(userDoc(user.uid, COLLECTIONS.estimates, id));
      toast.info('Estimate deleted.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not delete estimate.');
    }
  };

  const exportCsv = (est) => {
    const stamp = (est.tradeName || 'takeoff').toLowerCase().replace(/\s+/g, '-');
    downloadText(`${stamp}-${est.id.slice(0, 6)}.csv`, estimatesToCsv(est), 'text/csv');
  };

  const exportPdf = (est) => {
    try {
      printTakeoff(est, { company, costs: unitCosts });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Export failed.');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-black text-white uppercase tracking-tight">
        {t('vault.title')}
      </h2>

      {loading ? (
        <p className="text-sm text-slate-500">{t('common.loading')}</p>
      ) : estimates.length === 0 ? (
        <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[2.5rem]">
          <p className="text-sm text-slate-400">{t('vault.empty')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {estimates.map((est) => {
            const isOpen = expanded === est.id;
            const computed = computeTotal(est.materials || [], unitCosts).total;
            return (
              <div
                key={est.id}
                className="bg-slate-900/40 border border-slate-800 rounded-[2rem] overflow-hidden"
              >
                <div className="p-5 flex items-center justify-between gap-3">
                  <button
                    onClick={() => setExpanded(isOpen ? null : est.id)}
                    aria-expanded={isOpen}
                    className="flex items-center gap-3 min-w-0 text-left flex-1"
                  >
                    <span className="p-3 bg-slate-950 rounded-xl text-neon shrink-0">
                      <FileText size={22} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-bold text-white uppercase text-xs truncate">
                        {est.tradeName || est.trade || 'Takeoff'}
                      </span>
                      <span className="block mono text-[10px] text-slate-500">
                        {formatDateTime(est.timestamp)}
                      </span>
                    </span>
                    <ChevronDown
                      size={18}
                      aria-hidden="true"
                      className={`text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  <span className="mono text-sm font-black text-neon shrink-0">
                    {formatCurrency(computed)}
                  </span>
                  <div className="flex gap-1 shrink-0">
                    <button
                      onClick={() => exportPdf(est)}
                      aria-label={`${t('common.exportPdf')} ${est.tradeName || ''}`}
                      className="p-2 text-slate-500 hover:text-neon transition-colors"
                    >
                      <FileText size={18} aria-hidden="true" />
                    </button>
                    <button
                      onClick={() => exportCsv(est)}
                      aria-label={`${t('common.export')} CSV ${est.tradeName || ''}`}
                      className="p-2 text-slate-500 hover:text-neon transition-colors"
                    >
                      <Download size={18} aria-hidden="true" />
                    </button>
                    <button
                      onClick={() => remove(est.id)}
                      aria-label={`${t('common.delete')} ${est.tradeName || ''}`}
                      className="p-2 text-slate-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={18} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="px-5 pb-5 space-y-2 border-t border-slate-800 pt-4">
                    {(est.materials || []).length ? (
                      est.materials.map((m, i) => {
                        const line = computeLineCost(m, unitCosts);
                        return (
                          <div
                            key={`${m.item}-${i}`}
                            className="flex justify-between items-center gap-3 text-xs"
                          >
                            <span className="text-slate-300 truncate">
                              {m.item}
                              {m.notes ? (
                                <span className="text-slate-600"> — {m.notes}</span>
                              ) : null}
                            </span>
                            <span className="flex items-center gap-3 shrink-0">
                              <span className="mono font-bold text-neon">{m.quantity}</span>
                              {line > 0 && (
                                <span className="mono text-slate-500 w-16 text-right">
                                  {formatCurrency(line)}
                                </span>
                              )}
                            </span>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-xs text-slate-500">No line items.</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
