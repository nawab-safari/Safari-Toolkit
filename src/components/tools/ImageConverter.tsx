import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, Loader2, RotateCcw, Upload } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';
import { downloadBlob, formatBytes, loadImageFromFile } from '../../lib/files';

type OutputFormat = 'image/png' | 'image/jpeg' | 'image/webp';

export default function ImageConverter() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<OutputFormat>('image/webp');
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    recordRecentTool('image-converter');
  }, []);

  const handleFile = (next: File) => {
    if (!next.type.startsWith('image/')) {
      setError('Please choose an image file (JPG, PNG, or WebP).');
      return;
    }
    setError(null);
    setFile(next);
    setResultBlob(null);
  };

  const handleConvert = async () => {
    if (!file) return;
    setIsLoading(true);
    setError(null);
    try {
      const { bitmap, width, height } = await loadImageFromFile(file);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('no-ctx');
      if (format === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
      }
      ctx.drawImage(bitmap, 0, 0);
      bitmap.close();

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('fail'))), format, 0.92);
      });
      setResultBlob(blob);
    } catch {
      setError('Could not convert this image. Try another file or output format.');
    } finally {
      setIsLoading(false);
    }
  };

  const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';

  const handleDownload = () => {
    if (!resultBlob || !file) return;
    const base = file.name.replace(/\.[^.]+$/, '');
    downloadBlob(resultBlob, `${base}.${ext}`);
  };

  const handleReset = () => {
    setFile(null);
    setResultBlob(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-6 text-center">
        <input
          ref={fileInputRef}
          id="img-conv-input"
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            const chosen = e.target.files?.[0];
            if (chosen) handleFile(chosen);
          }}
        />
        <label htmlFor="img-conv-input" className="cursor-pointer inline-flex flex-col items-center gap-2">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
            <Upload className="w-6 h-6" />
          </span>
          <span className="font-bold text-slate-900 dark:text-white">
            {file ? `${file.name} (${formatBytes(file.size)})` : 'Choose an image to convert'}
          </span>
          <span className="text-sm text-slate-600 dark:text-slate-400">Runs 100% locally in your browser.</span>
        </label>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 items-end">
        <div>
          <label htmlFor="conv-fmt" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
            Convert to
          </label>
          <select
            id="conv-fmt"
            value={format}
            onChange={(e) => {
              setFormat(e.target.value as OutputFormat);
              setResultBlob(null);
            }}
            className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            <option value="image/webp">WebP (modern & compact)</option>
            <option value="image/png">PNG (sharp, supports transparency)</option>
            <option value="image/jpeg">JPG (widely supported)</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => void handleConvert()}
          disabled={!file || isLoading}
          className="min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-45 transition"
        >
          {isLoading ? (
            <span className="inline-flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Converting...</span>
          ) : (
            `Convert to ${ext.toUpperCase()}`
          )}
        </button>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/60 px-4 py-3 text-sm text-red-800 dark:text-red-200">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {resultBlob && (
        <p role="status" className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-4 py-3 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
          Converted to {ext.toUpperCase()} — {formatBytes(resultBlob.size)}. Ready to download!
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={handleDownload}
          disabled={!resultBlob}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-45 transition"
        >
          <Download className="w-5 h-5" />
          Download {ext.toUpperCase()}
        </button>
        <button
          type="button"
          onClick={handleReset}
          disabled={!file}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/50 font-semibold disabled:opacity-45 transition"
        >
          <RotateCcw className="w-5 h-5" />
          Reset
        </button>
      </div>
    </div>
  );
}
