import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, RotateCcw, Upload } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';
import { downloadBlob, loadImageFromFile } from '../../lib/files';

export default function BackgroundRemover() {
  const [file, setFile] = useState<File | null>(null);
  const [tolerance, setTolerance] = useState(40);
  const [bgColor, setBgColor] = useState('#ffffff');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    recordRecentTool('background-remover');
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, []);

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    const targetR = parseInt(bgColor.slice(1, 3), 16);
    const targetG = parseInt(bgColor.slice(3, 5), 16);
    const targetB = parseInt(bgColor.slice(5, 7), 16);

    loadImageFromFile(file)
      .then(({ bitmap, width, height }) => {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('no-ctx');
        ctx.drawImage(bitmap, 0, 0);
        bitmap.close();
        const img = ctx.getImageData(0, 0, width, height);
        const d = img.data;

        for (let i = 0; i < d.length; i += 4) {
          const dist = Math.hypot(d[i] - targetR, d[i + 1] - targetG, d[i + 2] - targetB);
          if (dist <= tolerance) d[i + 3] = 0;
        }
        ctx.putImageData(img, 0, 0);
        return new Promise<Blob>((resolve, reject) => {
          canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('fail'))), 'image/png');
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
        if (!cancelled) setError('Could not process this image.');
      });

    return () => {
      cancelled = true;
    };
  }, [file, tolerance, bgColor]);

  return (
    <div className="space-y-5">
      <p className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
        Browser-only note: Uses fast color-key transparency for solid backgrounds (like white or green screens). Complex portrait hair/scenes work best with dedicated ML models.
      </p>

      <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-6 text-center">
        <input
          ref={fileInputRef}
          id="bg-rem-input"
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f && f.type.startsWith('image/')) {
              setError(null);
              setFile(f);
            } else {
              setError('Please choose an image file.');
            }
          }}
        />
        <label htmlFor="bg-rem-input" className="cursor-pointer inline-flex flex-col items-center gap-2">
          <Upload className="w-7 h-7 text-emerald-600" />
          <span className="font-bold text-slate-900 dark:text-white">{file ? file.name : 'Choose an image'}</span>
        </label>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50 dark:bg-slate-950">
        <div>
          <label htmlFor="bg-color" className="block text-sm font-semibold mb-1">Background color to remove</label>
          <input id="bg-color" type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-full h-11 rounded-lg cursor-pointer" />
        </div>
        <div>
          <div className="flex justify-between text-sm font-semibold mb-1">
            <label htmlFor="bg-tol">Tolerance</label>
            <span>{tolerance}</span>
          </div>
          <input id="bg-tol" type="range" min={5} max={150} value={tolerance} onChange={(e) => setTolerance(Number(e.target.value))} className="w-full accent-emerald-600" />
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {previewUrl && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 bg-[repeating-conic-gradient(#e2e8f0_0%_25%,#ffffff_0%_50%)] bg-[length:20px_20px]">
          <img src={previewUrl} alt="Transparent background preview" className="max-h-72 mx-auto" />
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => resultBlob && downloadBlob(resultBlob, 'no-background.png')}
          disabled={!resultBlob}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-45"
        >
          <Download className="w-5 h-5" /> Download PNG
        </button>
        <button
          type="button"
          onClick={() => {
            setFile(null);
            setResultBlob(null);
            setPreviewUrl(null);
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
