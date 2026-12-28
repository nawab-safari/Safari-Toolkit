import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, Loader2, RotateCcw, Upload } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';
import { downloadBlob, formatBytes } from '../../lib/files';

export default function PdfCompressor() {
  const [file, setFile] = useState<File | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    recordRecentTool('pdf-compressor');
  }, []);

  const handleCompress = async (next: File) => {
    if (next.type !== 'application/pdf' && !next.name.toLowerCase().endsWith('.pdf')) {
      setError('Please choose a PDF file.');
      return;
    }
    setFile(next);
    setResultBlob(null);
    setError(null);
    setIsLoading(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.load(await next.arrayBuffer());
      doc.setTitle('');
      doc.setAuthor('');
      doc.setSubject('');
      doc.setKeywords([]);
      doc.setProducer('');
      doc.setCreator('');
      const bytes = await doc.save({ useObjectStreams: true });
      setResultBlob(new Blob([bytes], { type: 'application/pdf' }));
    } catch {
      setError('Could not process this PDF. Make sure it is not password-protected or corrupted.');
    } finally {
      setIsLoading(false);
    }
  };

  const savedPercent =
    file && resultBlob && file.size > 0
      ? Math.round((1 - resultBlob.size / file.size) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <p className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
        Browser-only note: This tool re-saves PDF structure with object streams and strips metadata locally. For heavy image-only PDFs, server-side tools (like Ghostscript) can shrink files further.
      </p>

      <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-6 text-center">
        <input
          ref={fileInputRef}
          id="pdf-comp-input"
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleCompress(f);
          }}
        />
        <label htmlFor="pdf-comp-input" className="cursor-pointer inline-flex flex-col items-center gap-2">
          <Upload className="w-7 h-7 text-emerald-600" />
          <span className="font-bold text-slate-900 dark:text-white">{file ? file.name : 'Choose a PDF to optimize'}</span>
        </label>
      </div>

      {isLoading && (
        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Optimizing PDF locally...</span>
        </div>
      )}

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {file && resultBlob && (
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
            <div className="text-xs text-slate-500">Original</div>
            <div className="font-bold">{formatBytes(file.size)}</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
            <div className="text-xs text-slate-500">Optimized</div>
            <div className="font-bold text-emerald-700 dark:text-emerald-400">{formatBytes(resultBlob.size)}</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
            <div className="text-xs text-slate-500">Saved</div>
            <div className="font-bold">{savedPercent > 0 ? `${savedPercent}%` : '0%'}</div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => resultBlob && downloadBlob(resultBlob, 'compressed.pdf')}
          disabled={!resultBlob}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-45"
        >
          <Download className="w-5 h-5" /> Download PDF
        </button>
        <button
          type="button"
          onClick={() => {
            setFile(null);
            setResultBlob(null);
            setError(null);
            if (fileInputRef.current) fileInputRef.current.value = '';
          }}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 font-semibold"
        >
          <RotateCcw className="w-5 h-5" /> Reset
        </button>
      </div>
    </div>
  );
}
