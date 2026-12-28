import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, Loader2, RotateCcw, Upload } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';
import { downloadBlob, formatBytes, parsePageRanges } from '../../lib/files';

export default function PdfSplit() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [ranges, setRanges] = useState('1');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    recordRecentTool('pdf-split');
  }, []);

  const handleFile = async (next: File) => {
    if (next.type !== 'application/pdf' && !next.name.toLowerCase().endsWith('.pdf')) {
      setError('Please choose a PDF file.');
      return;
    }
    setError(null);
    setResultBlob(null);
    setFile(next);
    setIsLoading(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.load(await next.arrayBuffer());
      setPageCount(doc.getPageCount());
      setRanges(doc.getPageCount() > 1 ? `1-${Math.min(2, doc.getPageCount())}` : '1');
    } catch {
      setError('Could not open this PDF. It may be password-protected or corrupted.');
      setFile(null);
      setPageCount(0);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSplit = async () => {
    if (!file || pageCount < 1) return;
    const { indices, error: rangeError } = parsePageRanges(ranges, pageCount);
    if (rangeError) {
      setError(rangeError);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const src = await PDFDocument.load(await file.arrayBuffer());
      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, indices);
      copied.forEach((p) => out.addPage(p));
      const outBytes = await out.save();
      setResultBlob(new Blob([outBytes], { type: 'application/pdf' }));
    } catch {
      setError('Could not extract those pages.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPageCount(0);
    setRanges('1');
    setResultBlob(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-6 text-center">
        <input
          ref={fileInputRef}
          id="pdf-split-input"
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          onChange={(e) => {
            const chosen = e.target.files?.[0];
            if (chosen) void handleFile(chosen);
          }}
        />
        <label htmlFor="pdf-split-input" className="cursor-pointer inline-flex flex-col items-center gap-2">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
            <Upload className="w-6 h-6" />
          </span>
          <span className="font-bold text-slate-900 dark:text-white">
            {file ? `${file.name} (${pageCount} page${pageCount === 1 ? '' : 's'})` : 'Choose a PDF file to split'}
          </span>
          <span className="text-sm text-slate-600 dark:text-slate-400">Runs 100% locally in your browser.</span>
        </label>
      </div>

      {file && (
        <div className="space-y-3">
          <label htmlFor="pdf-ranges" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
            Pages to extract (example: 1-3, 5)
          </label>
          <input
            id="pdf-ranges"
            type="text"
            value={ranges}
            onChange={(e) => setRanges(e.target.value)}
            className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base text-slate-900 dark:text-slate-100"
          />
          <button
            type="button"
            onClick={() => void handleSplit()}
            disabled={isLoading}
            className="w-full min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition"
          >
            {isLoading ? (
              <span className="inline-flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Extracting...</span>
            ) : (
              'Extract pages'
            )}
          </button>
        </div>
      )}

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/60 px-4 py-3 text-sm text-red-800 dark:text-red-200">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {resultBlob && (
        <p role="status" className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-4 py-3 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
          New PDF ready ({formatBytes(resultBlob.size)}).
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => resultBlob && downloadBlob(resultBlob, 'split.pdf')}
          disabled={!resultBlob}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-45 transition"
        >
          <Download className="w-5 h-5" />
          Download PDF
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/50 font-semibold transition"
        >
          <RotateCcw className="w-5 h-5" />
          Reset
        </button>
      </div>
    </div>
  );
}
