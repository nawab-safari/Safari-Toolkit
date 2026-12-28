import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, Copy, RotateCcw, Upload } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

export default function ExifViewer() {
  const [file, setFile] = useState<File | null>(null);
  const [exifData, setExifData] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    recordRecentTool('exif-viewer');
  }, []);

  const handleFile = async (next: File) => {
    if (!next.type.startsWith('image/')) {
      setError('Please choose an image file (JPG, PNG, HEIC, or TIFF).');
      return;
    }
    setFile(next);
    setExifData(null);
    setError(null);
    try {
      const exifr = await import('exifr');
      const parsed = await exifr.parse(next, true);
      if (!parsed || Object.keys(parsed).length === 0) {
        setError('No EXIF metadata was found in this image.');
        return;
      }
      setExifData(parsed);
    } catch {
      setError('Could not read metadata from this image.');
    }
  };

  const jsonText = exifData ? JSON.stringify(exifData, null, 2) : '';

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-6 text-center">
        <input ref={fileInputRef} id="exif-in" type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleFile(f); }} />
        <label htmlFor="exif-in" className="cursor-pointer inline-flex flex-col items-center gap-2">
          <Upload className="w-7 h-7 text-emerald-600" />
          <span className="font-bold text-slate-900 dark:text-white">{file ? file.name : 'Choose an image to inspect EXIF'}</span>
        </label>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {jsonText && (
        <pre className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs overflow-x-auto max-h-96">
          {jsonText}
        </pre>
      )}

      <div className="grid sm:grid-cols-2 gap-3">
        <button type="button" disabled={!jsonText} onClick={async () => { await navigator.clipboard.writeText(jsonText); setCopied(true); setTimeout(() => setCopied(false), 1800); }} className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl bg-emerald-600 text-white font-semibold disabled:opacity-45">
          {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />} {copied ? 'Copied!' : 'Copy JSON'}
        </button>
        <button type="button" onClick={() => { setFile(null); setExifData(null); setError(null); if (fileInputRef.current) fileInputRef.current.value = ''; }} className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 font-semibold">
          <RotateCcw className="w-5 h-5" /> Reset
        </button>
      </div>
    </div>
  );
}
