import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, Loader2, RotateCcw, Upload } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';
import { downloadBlob, formatBytes, loadImageFromFile } from '../../lib/files';

export default function ImageCompress() {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(75);
  const [format, setFormat] = useState<'image/jpeg' | 'image/webp'>('image/jpeg');
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    recordRecentTool('image-compress');
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, []);

  const handleFile = (next: File) => {
    if (!next.type.startsWith('image/')) {
      setError('Please choose an image file (JPG, PNG, or WebP).');
      return;
    }
    setError(null);
    setFile(next);
  };

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    loadImageFromFile(file)
      .then(({ bitmap, width, height }) => {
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

        return new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (blob) => (blob ? resolve(blob) : reject(new Error('toBlob-failed'))),
            format,
            quality / 100
          );
        });
      })
      .then((blob) => {
        if (cancelled) return;
        setResultBlob(blob);
        setPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });
      })
      .catch(() => {
        if (!cancelled) setError('Could not compress this image. Try a smaller file or another format.');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [file, quality, format]);

  const savedPercent =
    file && resultBlob && file.size > 0
      ? Math.round((1 - resultBlob.size / file.size) * 100)
      : 0;

  const handleDownload = () => {
    if (!resultBlob || !file) return;
    const ext = format === 'image/webp' ? 'webp' : 'jpg';
    const base = file.name.replace(/\.[^.]+$/, '');
    downloadBlob(resultBlob, `${base}-compressed.${ext}`);
  };

  const handleReset = () => {
    setFile(null);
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
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const dropped = e.dataTransfer.files?.[0];
          if (dropped) handleFile(dropped);
        }}
        className={`rounded-2xl border-2 border-dashed p-6 text-center transition ${
          isDragging
            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50'
            : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40'
        }`}
      >
        <input
          ref={fileInputRef}
          id="img-compress-input"
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            const chosen = e.target.files?.[0];
            if (chosen) handleFile(chosen);
          }}
        />
        <label htmlFor="img-compress-input" className="cursor-pointer inline-flex flex-col items-center gap-2">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
            <Upload className="w-6 h-6" />
          </span>
          <span className="font-bold text-slate-900 dark:text-white">
            {file ? file.name : 'Choose an image or drop it here'}
          </span>
          <span className="text-sm text-slate-600 dark:text-slate-400">
            Processed 100% on your device. Never uploaded.
          </span>
        </label>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5">
        <div>
          <div className="flex justify-between mb-2">
            <label htmlFor="cmp-quality" className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Quality
            </label>
            <span className="font-bold text-emerald-700 dark:text-emerald-400">{quality}%</span>
          </div>
          <input
            id="cmp-quality"
            type="range"
            min={10}
            max={95}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-full accent-emerald-600"
          />
        </div>
        <div>
          <label htmlFor="cmp-format" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
            Output format
          </label>
          <select
            id="cmp-format"
            value={format}
            onChange={(e) => setFormat(e.target.value as 'image/jpeg' | 'image/webp')}
            className="w-full min-h-[44px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm font-semibold text-slate-900 dark:text-slate-100"
          >
            <option value="image/jpeg">JPG (best compatibility)</option>
            <option value="image/webp">WebP (smallest file)</option>
          </select>
        </div>
      </div>

      {isLoading && (
        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Compressing image...</span>
        </div>
      )}

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/60 px-4 py-3 text-sm text-red-800 dark:text-red-200">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {file && resultBlob && previewUrl && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 bg-white dark:bg-slate-950">
              <div className="text-xs font-semibold text-slate-500">Original</div>
              <div className="text-lg font-bold text-slate-900 dark:text-white">{formatBytes(file.size)}</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 bg-white dark:bg-slate-950">
              <div className="text-xs font-semibold text-slate-500">Compressed</div>
              <div className="text-lg font-bold text-emerald-700 dark:text-emerald-400">{formatBytes(resultBlob.size)}</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 bg-white dark:bg-slate-950">
              <div className="text-xs font-semibold text-slate-500">Saved</div>
              <div className="text-lg font-bold text-slate-900 dark:text-white">
                {savedPercent >= 0 ? `${savedPercent}%` : 'Larger'}
              </div>
            </div>
          </div>
          <img src={previewUrl} alt="Compressed preview" className="max-h-72 mx-auto rounded-xl border border-slate-200 dark:border-slate-700" />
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
