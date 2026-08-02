import { useMemo, useRef, useState } from 'react';
import { addDoc, serverTimestamp } from 'firebase/firestore';
import {
  UploadCloud,
  Camera,
  X,
  Zap,
  Download,
  FileText,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Maximize2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { useToast } from '@/context/ToastContext';
import { analyzeBlueprint } from '@/lib/gemini';
import { TRADE_LIST, getTradeConfig } from '@/config/trades';
import { userCol, COLLECTIONS } from '@/lib/collections';
import { formatCurrency, estimatesToCsv, downloadText } from '@/lib/format';
import { computeTotal, computeLineCost } from '@/lib/pricing';
import { printTakeoff } from '@/lib/printTakeoff';

const ZOOM_MIN = 50;
const ZOOM_MAX = 300;
const ZOOM_STEP = 25;

const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.readAsDataURL(file);
  });

export default function Estimator() {
  const { user } = useAuth();
  const { t, company, unitCosts } = useSettings();
  const toast = useToast();

  const [tradeId, setTradeId] = useState('foundation');
  const [image, setImage] = useState(null);
  const [zoom, setZoom] = useState(100);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [, setSaved] = useState(false);

  const uploadRef = useRef(null);
  const cameraRef = useRef(null);
  const trade = getTradeConfig(tradeId);

  const totals = useMemo(
    () => computeTotal(result?.materials || [], unitCosts),
    [result, unitCosts],
  );

  const onFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setImage(dataUrl);
      setZoom(100);
      setResult(null);
      setSaved(false);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const reset = () => {
    setImage(null);
    setZoom(100);
    setResult(null);
    setSaved(false);
  };

  const runTakeoff = async () => {
    if (!image) return;
    if (!user) {
      toast.error(t('auth.noSession'));
      return;
    }
    setIsProcessing(true);
    setSaved(false);
    try {
      const analysis = await analyzeBlueprint(image, trade);
      setResult(analysis);

      await addDoc(userCol(user.uid, COLLECTIONS.estimates), {
        materials: analysis.materials || [],
        total_est: Number(analysis.total_est) || 0,
        tradeName: trade.name,
        trade: trade.name,
        timestamp: serverTimestamp(),
      });
      setSaved(true);
      toast.success(t('estimator.saved'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Takeoff failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const exportResult = (format) => {
    if (!result) return;
    const stamp = new Date().toISOString().slice(0, 10);
    try {
      if (format === 'pdf') {
        printTakeoff({ ...result, tradeName: trade.name }, { company, costs: unitCosts });
      } else if (format === 'json') {
        downloadText(
          `takeoff-${trade.id}-${stamp}.json`,
          JSON.stringify({ trade: trade.name, ...result }, null, 2),
          'application/json',
        );
      } else {
        downloadText(`takeoff-${trade.id}-${stamp}.csv`, estimatesToCsv(result), 'text/csv');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Export failed.');
    }
  };

  const adjustZoom = (delta) => setZoom((z) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z + delta)));

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Trade selector */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-[2.5rem] p-6 flex flex-wrap items-center justify-between gap-4">
        <h3 className="text-xl font-black text-white uppercase tracking-tight">
          {t('estimator.title')}
        </h3>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t('estimator.selectTrade')}>
          {TRADE_LIST.map((tr) => {
            const Icon = tr.icon;
            const isActive = tradeId === tr.id;
            return (
              <button
                key={tr.id}
                onClick={() => setTradeId(tr.id)}
                aria-pressed={isActive}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all border ${
                  isActive
                    ? 'bg-neon border-neon text-slate-950'
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                <Icon size={14} aria-hidden="true" />
                {tr.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Input / preview */}
        <div className="space-y-6">
          {!image ? (
            <div className="grid grid-cols-2 gap-5">
              <button
                onClick={() => uploadRef.current?.click()}
                className="border-4 border-dashed border-slate-800 rounded-[2.5rem] p-14 flex flex-col items-center justify-center cursor-pointer hover:bg-neon/5 hover:border-neon/40 transition-all"
              >
                <UploadCloud size={44} className="text-slate-600 mb-3" aria-hidden="true" />
                <span className="font-black uppercase text-white text-sm">
                  {t('estimator.upload')}
                </span>
              </button>
              <button
                onClick={() => cameraRef.current?.click()}
                className="border-4 border-dashed border-slate-800 rounded-[2.5rem] p-14 flex flex-col items-center justify-center cursor-pointer hover:bg-neon/5 hover:border-neon/40 transition-all"
              >
                <Camera size={44} className="text-slate-600 mb-3" aria-hidden="true" />
                <span className="font-black uppercase text-white text-sm">
                  {t('estimator.camera')}
                </span>
              </button>
              <input
                ref={uploadRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onFile}
              />
              <input
                ref={cameraRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={onFile}
              />
            </div>
          ) : (
            <div className="relative rounded-[2.5rem] overflow-hidden border-2 border-slate-800 bg-black h-[420px]">
              {isProcessing && <div className="scan-line" />}
              <div className="w-full h-full overflow-auto custom-scrollbar">
                <img
                  src={image}
                  alt="Blueprint preview"
                  style={{ width: `${zoom}%` }}
                  className="block min-w-full h-auto"
                />
              </div>

              <button
                onClick={reset}
                aria-label={t('estimator.change')}
                className="absolute top-4 right-4 p-2 bg-black/70 rounded-xl text-white hover:bg-black/90"
              >
                <X size={20} aria-hidden="true" />
              </button>

              <div className="absolute bottom-4 left-4 flex items-center gap-1 bg-black/70 rounded-xl p-1">
                <button
                  onClick={() => adjustZoom(-ZOOM_STEP)}
                  aria-label={t('estimator.zoomOut')}
                  disabled={zoom <= ZOOM_MIN}
                  className="p-2 text-white hover:text-neon disabled:opacity-30"
                >
                  <ZoomOut size={18} aria-hidden="true" />
                </button>
                <span className="mono text-[10px] text-slate-300 w-10 text-center">{zoom}%</span>
                <button
                  onClick={() => adjustZoom(ZOOM_STEP)}
                  aria-label={t('estimator.zoomIn')}
                  disabled={zoom >= ZOOM_MAX}
                  className="p-2 text-white hover:text-neon disabled:opacity-30"
                >
                  <ZoomIn size={18} aria-hidden="true" />
                </button>
                <button
                  onClick={() => setZoom(100)}
                  aria-label={t('estimator.zoomReset')}
                  className="p-2 text-white hover:text-neon"
                >
                  <Maximize2 size={18} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          <button
            onClick={runTakeoff}
            disabled={!image || isProcessing || !user}
            className="w-full py-5 bg-neon rounded-2xl font-black uppercase text-lg text-slate-950 flex items-center justify-center gap-3 shadow-neon active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
          >
            {isProcessing ? (
              t('estimator.analyzing')
            ) : (
              <>
                <Zap size={22} aria-hidden="true" /> {t('estimator.run')}
              </>
            )}
          </button>
        </div>

        {/* Results */}
        <div className="glass rounded-[2.5rem] border border-white/10 p-7 min-h-[420px] flex flex-col">
          <div className="flex items-center justify-between mb-5 gap-3">
            <h4 className="mono text-xs font-black uppercase text-neon tracking-widest">
              {t('estimator.results')}
            </h4>
            {result && (
              <div className="flex gap-3">
                <button
                  onClick={() => exportResult('pdf')}
                  className="mono text-[10px] font-bold uppercase text-slate-400 hover:text-white flex items-center gap-1"
                >
                  <FileText size={14} aria-hidden="true" /> PDF
                </button>
                <button
                  onClick={() => exportResult('csv')}
                  className="mono text-[10px] font-bold uppercase text-slate-400 hover:text-white flex items-center gap-1"
                >
                  <Download size={14} aria-hidden="true" /> CSV
                </button>
                <button
                  onClick={() => exportResult('json')}
                  className="mono text-[10px] font-bold uppercase text-slate-400 hover:text-white flex items-center gap-1"
                >
                  <Download size={14} aria-hidden="true" /> JSON
                </button>
              </div>
            )}
          </div>

          {!result ? (
            <div className="flex-1 flex flex-col items-center justify-center opacity-30 text-center">
              <Camera size={56} className="mb-4" aria-hidden="true" />
              <p className="mono text-[10px] font-bold uppercase">{t('estimator.waiting')}</p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col">
              <div className="flex-1 space-y-3 overflow-y-auto custom-scrollbar max-h-[340px] pr-1">
                {result.materials?.length ? (
                  result.materials.map((m, i) => {
                    const line = computeLineCost(m, unitCosts);
                    return (
                      <div
                        key={`${m.item}-${i}`}
                        className="flex justify-between items-start gap-3 p-4 bg-slate-900/60 rounded-2xl border border-slate-800"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-white text-xs uppercase">{m.item}</p>
                          {m.notes && <p className="text-[10px] text-slate-500 mono">{m.notes}</p>}
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-lg font-black text-neon mono">{m.quantity}</p>
                          {line > 0 && (
                            <p className="text-[10px] text-slate-500 mono">
                              {formatCurrency(line)}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-sm text-slate-500">No line items returned.</p>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-white/10 space-y-2">
                {Number(result.total_est) > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="mono text-[10px] uppercase text-slate-500">
                      {t('estimator.aiEstimate')}
                    </span>
                    <span className="mono text-sm text-slate-300">
                      {formatCurrency(result.total_est)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="mono text-[10px] uppercase text-slate-500">
                    {t('estimator.computed')}{' '}
                    <span className="text-slate-600">
                      ({totals.priced}/{totals.count} {t('estimator.priced')})
                    </span>
                  </span>
                  <span className="text-2xl font-black text-neon mono">
                    {formatCurrency(totals.total)}
                  </span>
                </div>
              </div>

              <button
                onClick={reset}
                className="mt-4 w-full py-3 rounded-2xl bg-slate-800 text-slate-300 font-black uppercase text-xs flex items-center justify-center gap-2 hover:bg-slate-700 transition-all"
              >
                <RotateCcw size={14} aria-hidden="true" /> New Takeoff
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
