import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, Loader2, RotateCcw, Upload } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';
import { downloadBlob, formatBytes, loadImageFromFile } from '../../lib/files';

export default function ImageResize() {
  const [file, setFile] = useState<File | null>(null);
  const [origW, setOrigW] = useState(0);
  const [origH, setOrigH] = useState(0);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [lockRatio, setLockRatio] = useState(true);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    recordRecentTool('image-resize');
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, []);

  const handleFile = async (next: File) => {
    if (!next.type.startsWith('image/')) {
      setError('Please choose an image file (JPG, PNG, or WebP).');
      return;
    }
    setError(null);
    setFile(next);
    try {
      const { bitmap, width: w, height: h } = await loadImageFromFile(next);
      bitmap.close();
      setOrigW(w);
      setOrigH(h);
      setWidth(w);
      setHeight(h);
    } catch {
      setError('Could not read that image.');
    }
  };

  const updateWidth = (nextW: number) => {
    setWidth(nextW);
    if (lockRatio && origW > 0 && nextW > 0) {
      setHeight(Math.max(1, Math.round((nextW / origW) * origH)));
    }
  };

  const updateHeight = (nextH: number) => {
    setHeight(nextH);
    if (lockRatio && origH > 0 && nextH > 0) {
      setWidth(Math.max(1, Math.round((nextH / origH) * origW)));
    }
  };

  const handleResize = async () => {
    if (!file || width < 1 || height < 1) {
      setError('Width and height must be at least 1 pixel.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const { bitmap } = await loadImageFromFile(file);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('no-ctx');
      ctx.drawImage(bitmap, 0, 0, width, height);
      bitmap.close();

      const outType = file.type === 'image/png' ? 'image/png' : file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('fail'))), outType, 0.92);
      });
      setResultBlob(blob);
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(blob);
      });
    } catch {
      setError('Could not resize this image. Try smaller dimensions.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (!resultBlob || !file) return;
    const ext = resultBlob.type === 'image/png' ? 'png' : resultBlob.type === 'image/webp' ? 'webp' : 'jpg';
    const base = file.name.replace(/\.[^.]+$/, '');
    downloadBlob(resultBlob, `${base}-${width}x${height}.${ext}`);
  };

  const handleReset = () => {
    setFile(null);
    setOrigW(0);
    setOrigH(0);
    setWidth(0);
    setHeight(0);
    setResultBlob(null);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-6 text-center">
        <input
          ref={fileInputRef}
          id="img-resize-input"
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            const chosen = e.target.files?.[0];
            if (chosen) void handleFile(chosen);
          }}
        />
        <label htmlFor="img-resize-input" className="cursor-pointer inline-flex flex-col items-center gap-2">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
            <Upload className="w-6 h-6" />
          </span>
          <span className="font-bold text-slate-900 dark:text-white">
            {file ? `${file.name} (${origW} × ${origH})` : 'Choose an image to resize'}
          </span>
          <span className="text-sm text-slate-600 dark:text-slate-400">Runs locally in your browser.</span>
        </label>
      </div>

      {file && (
        <div className="space-y-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="rz-w" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                Width (px)
              </label>
              <input
                id="rz-w"
                type="number"
                min={1}
                max={8000}
                value={width}
                onChange={(e) => updateWidth(Number(e.target.value))}
                className="w-full min-h-[46px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-base text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="rz-h" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                Height (px)
              </label>
              <input
                id="rz-h"
                type="number"
                min={1}
                max={8000}
                value={height}
                onChange={(e) => updateHeight(Number(e.target.value))}
                className="w-full min-h-[46px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-base text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-slate-800 dark:text-slate-200 cursor-pointer">
            <input type="checkbox" checked={lockRatio} onChange={(e) => setLockRatio(e.target.checked)} className="w-5 h-5 accent-emerald-600" />
            Keep original shape (lock aspect ratio)
          </label>

          <button
            type="button"
            onClick={() => void handleResize()}
            disabled={isLoading}
            className="w-full min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition"
          >
            {isLoading ? (
              <span className="inline-flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Resizing...</span>
            ) : (
              'Resize image'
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

      {resultBlob && previewUrl && (
        <div className="space-y-3 text-center">
          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
            Ready: {width} × {height} px ({formatBytes(resultBlob.size)})
          </p>
          <img src={previewUrl} alt="Resized preview" className="max-h-72 mx-auto rounded-xl border border-slate-200 dark:border-slate-700" />
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={handleDownload}
          disabled={!resultBlob}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-45 transition"
        >
          <Download className="w-5 h-5" />
          Download image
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
