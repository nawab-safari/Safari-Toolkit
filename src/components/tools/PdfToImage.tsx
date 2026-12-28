import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, Loader2, RotateCcw, Upload } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';
import { downloadBlob } from '../../lib/files';

interface RenderedPage {
  pageNumber: number;
  blob: Blob;
  url: string;
}

export default function PdfToImage() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [pages, setPages] = useState<RenderedPage[]>([]);
  const [progress, setProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    recordRecentTool('pdf-to-image');
    return () => {
      pages.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, []);

  const handleFile = async (next: File) => {
    if (next.type !== 'application/pdf' && !next.name.toLowerCase().endsWith('.pdf')) {
      setError('Please choose a PDF file.');
      return;
    }
    setError(null);
    setFile(next);
    pages.forEach((p) => URL.revokeObjectURL(p.url));
    setPages([]);
    setProgress(0);
  };

  const handleConvert = async () => {
    if (!file) return;
    setIsLoading(true);
    setProgress(5);
    setError(null);
    pages.forEach((p) => URL.revokeObjectURL(p.url));
    setPages([]);

    try {
      const pdfjs = await import('pdfjs-dist');
      const workerUrl = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
      pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

      const bytes = new Uint8Array(await file.arrayBuffer());
      const pdf = await pdfjs.getDocument({ data: bytes }).promise;
      const rendered: RenderedPage[] = [];

      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('no-ctx');
        await page.render({ canvasContext: ctx, viewport }).promise;

        const blob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('fail'))), format, 0.92);
        });
        rendered.push({
          pageNumber: pageNum,
          blob,
          url: URL.createObjectURL(blob),
        });
        setProgress(Math.round((pageNum / pdf.numPages) * 100));
        await new Promise((r) => setTimeout(r, 0));
      }

      setPages(rendered);
    } catch {
      setError('Could not render this PDF. Make sure it is not password-protected or corrupted.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    pages.forEach((p) => URL.revokeObjectURL(p.url));
    setPages([]);
    setFile(null);
    setProgress(0);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const ext = format === 'image/png' ? 'png' : 'jpg';

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-6 text-center">
        <input
          ref={fileInputRef}
          id="pdf-to-img-input"
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          onChange={(e) => {
            const chosen = e.target.files?.[0];
            if (chosen) void handleFile(chosen);
          }}
        />
        <label htmlFor="pdf-to-img-input" className="cursor-pointer inline-flex flex-col items-center gap-2">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
            <Upload className="w-6 h-6" />
          </span>
          <span className="font-bold text-slate-900 dark:text-white">
            {file ? file.name : 'Choose a PDF file to convert'}
          </span>
          <span className="text-sm text-slate-600 dark:text-slate-400">Rendered on your device using a background worker.</span>
        </label>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 items-end">
        <div>
          <label htmlFor="pti-fmt" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
            Output format
          </label>
          <select
            id="pti-fmt"
            value={format}
            onChange={(e) => setFormat(e.target.value as 'image/png' | 'image/jpeg')}
            className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            <option value="image/png">PNG (sharp text)</option>
            <option value="image/jpeg">JPG (smaller files)</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => void handleConvert()}
          disabled={!file || isLoading}
          className="min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-45 transition"
        >
          {isLoading ? (
            <span className="inline-flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Rendering ({progress}%)...</span>
          ) : (
            `Convert to ${ext.toUpperCase()}`
          )}
        </button>
      </div>

      {isLoading && (
        <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div className="h-full bg-emerald-600 transition-all" style={{ width: `${progress}%` }} />
        </div>
      )}

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/60 px-4 py-3 text-sm text-red-800 dark:text-red-200">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {pages.length > 0 && (
        <div className="grid sm:grid-cols-2 gap-4">
          {pages.map((p) => (
            <div key={p.pageNumber} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 space-y-2">
              <img src={p.url} alt={`Page ${p.pageNumber}`} className="w-full rounded-lg border border-slate-200 dark:border-slate-800" />
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">Page {p.pageNumber}</span>
                <button
                  type="button"
                  onClick={() => downloadBlob(p.blob, `page-${p.pageNumber}.${ext}`)}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                >
                  <Download className="w-4 h-4" />
                  Save {ext.toUpperCase()}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={handleReset}
        disabled={!file && pages.length === 0}
        className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/50 font-semibold disabled:opacity-45 transition"
      >
        <RotateCcw className="w-5 h-5" />
        Reset
      </button>
    </div>
  );
}
