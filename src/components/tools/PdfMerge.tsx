import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, Loader2, RotateCcw, Upload } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';
import { downloadBlob, formatBytes } from '../../lib/files';

export default function PdfMerge() {
  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    recordRecentTool('pdf-merge');
  }, []);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const valid = Array.from(list).filter((f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'));
    if (valid.length === 0) {
      setError('Please select PDF files only.');
      return;
    }
    setError(null);
    setResultBlob(null);
    setFiles((prev) => [...prev, ...valid]);
  };

  const handleMerge = async () => {
    if (files.length < 2) {
      setError('Please add at least 2 PDF files to merge.');
      return;
    }
    setIsLoading(true);
    setProgress(5);
    setError(null);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const merged = await PDFDocument.create();

      for (let i = 0; i < files.length; i++) {
        const bytes = await files[i].arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const copiedPages = await merged.copyPages(doc, doc.getPageIndices());
        copiedPages.forEach((p) => merged.addPage(p));
        setProgress(Math.round(((i + 1) / files.length) * 90));
        await new Promise((r) => setTimeout(r, 0));
      }

      const outBytes = await merged.save();
      setResultBlob(new Blob([outBytes], { type: 'application/pdf' }));
      setProgress(100);
    } catch {
      setError('Could not merge these PDFs. Make sure none of them are password-protected or corrupted.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setFiles([]);
    setResultBlob(null);
    setProgress(0);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-6 text-center">
        <input
          ref={fileInputRef}
          id="pdf-merge-input"
          type="file"
          accept="application/pdf,.pdf"
          multiple
          className="sr-only"
          onChange={(e) => addFiles(e.target.files)}
        />
        <label htmlFor="pdf-merge-input" className="cursor-pointer inline-flex flex-col items-center gap-2">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
            <Upload className="w-6 h-6" />
          </span>
          <span className="font-bold text-slate-900 dark:text-white">Choose 2 or more PDF files</span>
          <span className="text-sm text-slate-600 dark:text-slate-400">Merged in your browser. Never uploaded.</span>
        </label>
      </div>

      {files.length > 0 && (
        <ul className="divide-y divide-slate-200 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
          {files.map((f, idx) => (
            <li key={`${f.name}-${idx}`} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
              <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                {idx + 1}. {f.name}
              </span>
              <span className="text-slate-500 shrink-0">{formatBytes(f.size)}</span>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={() => void handleMerge()}
        disabled={files.length < 2 || isLoading}
        className="w-full min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-45 transition"
      >
        {isLoading ? (
          <span className="inline-flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Merging ({progress}%)...</span>
        ) : (
          `Merge ${files.length} PDF${files.length === 1 ? '' : 's'}`
        )}
      </button>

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

      {resultBlob && (
        <p role="status" className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-4 py-3 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
          Merged PDF ready ({formatBytes(resultBlob.size)}).
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => resultBlob && downloadBlob(resultBlob, 'merged.pdf')}
          disabled={!resultBlob}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-45 transition"
        >
          <Download className="w-5 h-5" />
          Download merged PDF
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
