import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, Loader2, RotateCcw, Upload } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';
import { downloadBlob, formatBytes } from '../../lib/files';

export default function PdfWatermark() {
  const [file, setFile] = useState<File | null>(null);
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [addPageNumbers, setAddPageNumbers] = useState(true);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    recordRecentTool('pdf-watermark');
  }, []);

  const apply = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const { PDFDocument, StandardFonts, rgb, degrees } = await import('pdf-lib');
      const doc = await PDFDocument.load(await file.arrayBuffer());
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const pages = doc.getPages();

      pages.forEach((page, i) => {
        const { width, height } = page.getSize();
        if (watermarkText.trim()) {
          page.drawText(watermarkText.trim(), {
            x: width * 0.18,
            y: height * 0.45,
            size: 42,
            font,
            color: rgb(0.5, 0.5, 0.5),
            opacity: 0.25,
            rotate: degrees(35),
          });
        }
        if (addPageNumbers) {
          page.drawText(`Page ${i + 1} of ${pages.length}`, {
            x: width / 2 - 36,
            y: 24,
            size: 10,
            font,
            color: rgb(0.35, 0.35, 0.35),
          });
        }
      });

      setResultBlob(new Blob([await doc.save()], { type: 'application/pdf' }));
    } catch {
      setError('Could not stamp this PDF. Make sure it is not password-protected.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-6 text-center">
        <input ref={fileInputRef} id="pw-in" type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setFile(f); setResultBlob(null); setError(null); } }} />
        <label htmlFor="pw-in" className="cursor-pointer inline-flex flex-col items-center gap-2">
          <Upload className="w-7 h-7 text-emerald-600" />
          <span className="font-bold text-slate-900 dark:text-white">{file ? file.name : 'Choose a PDF file'}</span>
        </label>
      </div>

      <div>
        <label htmlFor="wm-text" className="block text-sm font-semibold mb-1.5">Watermark text (optional)</label>
        <input id="wm-text" type="text" value={watermarkText} onChange={(e) => setWatermarkText(e.target.value)} className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4" />
      </div>

      <label className="flex items-center gap-2.5 text-sm font-medium cursor-pointer">
        <input type="checkbox" checked={addPageNumbers} onChange={(e) => setAddPageNumbers(e.target.checked)} className="w-5 h-5 accent-emerald-600" />
        Add page numbers (Page X of Y)
      </label>

      <button type="button" disabled={!file || loading} onClick={() => void apply()} className="w-full min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-45">
        {loading ? <span className="inline-flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Applying...</span> : 'Apply to PDF'}
      </button>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"><AlertCircle className="w-5 h-5 shrink-0" /><span>{error}</span></div>
      )}

      {resultBlob && <p role="status" className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">PDF ready ({formatBytes(resultBlob.size)}).</p>}

      <div className="grid sm:grid-cols-2 gap-3">
        <button type="button" disabled={!resultBlob} onClick={() => resultBlob && downloadBlob(resultBlob, 'watermarked.pdf')} className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl bg-emerald-600 text-white font-semibold disabled:opacity-45">
          <Download className="w-5 h-5" /> Download PDF
        </button>
        <button type="button" onClick={() => { setFile(null); setResultBlob(null); setError(null); if (fileInputRef.current) fileInputRef.current.value = ''; }} className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 font-semibold">
          <RotateCcw className="w-5 h-5" /> Reset
        </button>
      </div>
    </div>
  );
}
