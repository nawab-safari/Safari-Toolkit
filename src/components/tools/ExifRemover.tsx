import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, RotateCcw, Upload } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';
import { downloadBlob, formatBytes, loadImageFromFile } from '../../lib/files';

export default function ExifRemover() {
  const [file, setFile] = useState<File | null>(null);
  const [cleanBlob, setCleanBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    recordRecentTool('exif-remover');
  }, []);

  const handleFile = async (next: File) => {
    if (!next.type.startsWith('image/')) {
      setError('Please choose an image file.');
      return;
    }
    setFile(next);
    setCleanBlob(null);
    setError(null);
    try {
      const { bitmap, width, height } = await loadImageFromFile(next);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('no-ctx');
      ctx.drawImage(bitmap, 0, 0);
      bitmap.close();
      const outType = next.type === 'image/png' ? 'image/png' : 'image/jpeg';
      const blob = await new Promise<Blob>((res, rej) =>
        canvas.toBlob((b) => (b ? res(b) : rej(new Error('fail'))), outType, 0.94)
      );
      setCleanBlob(blob);
    } catch {
      setError('Could not strip metadata from this image.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-6 text-center">
        <input ref={fileInputRef} id="exif-rm-in" type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleFile(f); }} />
        <label htmlFor="exif-rm-in" className="cursor-pointer inline-flex flex-col items-center gap-2">
          <Upload className="w-7 h-7 text-emerald-600" />
          <span className="font-bold text-slate-900 dark:text-white">{file ? file.name : 'Choose an image to clean'}</span>
          <span className="text-xs text-slate-500">Redraws on Canvas to drop GPS, camera, and EXIF metadata.</span>
        </label>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {file && cleanBlob && (
        <p role="status" className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-4 py-3 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
          Metadata removed! Clean file: {formatBytes(cleanBlob.size)} (original {formatBytes(file.size)}).
        </p>
      )}

      <div className="grid sm:grid-cols-2 gap-3">
        <button type="button" disabled={!cleanBlob} onClick={() => cleanBlob && file && downloadBlob(cleanBlob, `clean-${file.name}`)} className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl bg-emerald-600 text-white font-semibold disabled:opacity-45">
          <Download className="w-5 h-5" /> Download clean image
        </button>
        <button type="button" onClick={() => { setFile(null); setCleanBlob(null); setError(null); if (fileInputRef.current) fileInputRef.current.value = ''; }} className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 font-semibold">
          <RotateCcw className="w-5 h-5" /> Reset
        </button>
      </div>
    </div>
  );
}
