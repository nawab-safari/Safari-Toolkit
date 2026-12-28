import { useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowDown, ArrowUp, Download, Loader2, RotateCcw, Trash2, Upload } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';
import { downloadBlob, formatBytes } from '../../lib/files';

export default function PdfReorder() {
  const [file, setFile] = useState<File | null>(null);
  const [order, setOrder] = useState<number[]>([]);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    recordRecentTool('pdf-reorder');
  }, []);

  const handleFile = async (next: File) => {
    setFile(next);
    setResultBlob(null);
    setError(null);
    setLoading(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.load(await next.arrayBuffer());
      setOrder(doc.getPageIndices());
    } catch {
      setError('Could not load this PDF.');
      setOrder([]);
    } finally {
      setLoading(false);
    }
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= order.length) return;
    const copy = [...order];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setOrder(copy);
    setResultBlob(null);
  };

  const remove = (idx: number) => {
    setOrder(order.filter((_, i) => i !== idx));
    setResultBlob(null);
  };

  const save = async () => {
    if (!file || order.length === 0) {
      setError('Keep at least one page before saving.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const src = await PDFDocument.load(await file.arrayBuffer());
      const out = await PDFDocument.create();
      const pages = await out.copyPages(src, order);
      pages.forEach((p) => out.addPage(p));
      setResultBlob(new Blob([await out.save()], { type: 'application/pdf' }));
    } catch {
      setError('Could not rebuild this PDF.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-6 text-center">
        <input ref={fileInputRef} id="po-in" type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleFile(f); }} />
        <label htmlFor="po-in" className="cursor-pointer inline-flex flex-col items-center gap-2">
          <Upload className="w-7 h-7 text-emerald-600" />
          <span className="font-bold text-slate-900 dark:text-white">{file ? `${file.name} (${order.length} pages)` : 'Choose a PDF file'}</span>
        </label>
      </div>

      {order.length > 0 && (
        <ul className="divide-y divide-slate-200 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 max-h-72 overflow-y-auto">
          {order.map((pageIndex, idx) => (
            <li key={`${pageIndex}-${idx}`} className="flex items-center justify-between px-4 py-2.5 text-sm">
              <span className="font-semibold">Page {pageIndex + 1}</span>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} aria-label="Move up" className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"><ArrowUp className="w-4 h-4" /></button>
                <button type="button" onClick={() => move(idx, 1)} disabled={idx === order.length - 1} aria-label="Move down" className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"><ArrowDown className="w-4 h-4" /></button>
                <button type="button" onClick={() => remove(idx)} aria-label="Delete page" className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50"><Trash2 className="w-4 h-4" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <button type="button" disabled={!file || order.length === 0 || loading} onClick={() => void save()} className="w-full min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-45">
        {loading ? <span className="inline-flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Working...</span> : 'Save new PDF order'}
      </button>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"><AlertCircle className="w-5 h-5 shrink-0" /><span>{error}</span></div>
      )}

      {resultBlob && <p role="status" className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">Updated PDF ready ({formatBytes(resultBlob.size)}).</p>}

      <div className="grid sm:grid-cols-2 gap-3">
        <button type="button" disabled={!resultBlob} onClick={() => resultBlob && downloadBlob(resultBlob, 'reordered.pdf')} className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl bg-emerald-600 text-white font-semibold disabled:opacity-45">
          <Download className="w-5 h-5" /> Download PDF
        </button>
        <button type="button" onClick={() => { setFile(null); setOrder([]); setResultBlob(null); setError(null); if (fileInputRef.current) fileInputRef.current.value = ''; }} className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 font-semibold">
          <RotateCcw className="w-5 h-5" /> Reset
        </button>
      </div>
    </div>
  );
}
