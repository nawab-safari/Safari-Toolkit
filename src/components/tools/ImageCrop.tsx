import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, Loader2, RotateCcw, Upload } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';
import { downloadBlob, formatBytes, loadImageFromFile } from '../../lib/files';

export default function ImageCrop() {
  const [file, setFile] = useState<File | null>(null);
  const [origW, setOrigW] = useState(0);
  const [origH, setOrigH] = useState(0);
  const [cropX, setCropX] = useState(0);
  const [cropY, setCropY] = useState(0);
  const [cropW, setCropW] = useState(0);
  const [cropH, setCropH] = useState(0);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    recordRecentTool('image-crop');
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
    setResultBlob(null);
    try {
      const { bitmap, width: w, height: h } = await loadImageFromFile(next);
      bitmap.close();
      setOrigW(w);
      setOrigH(h);
      setCropX(0);
      setCropY(0);
      setCropW(w);
      setCropH(h);
    } catch {
      setError('Could not load that image.');
    }
  };

  const applyPreset = (ratioW: number, ratioH: number) => {
    if (!origW || !origH) return;
    const targetRatio = ratioW / ratioH;
    let w = origW;
    let h = Math.round(w / targetRatio);
    if (h > origH) {
      h = origH;
      w = Math.round(h * targetRatio);
    }
    setCropW(w);
    setCropH(h);
    setCropX(Math.floor((origW - w) / 2));
    setCropY(Math.floor((origH - h) / 2));
  };

  const handleCrop = async () => {
    if (!file || cropW < 1 || cropH < 1) {
      setError('Crop width and height must be at least 1 pixel.');
      return;
    }
    if (cropX + cropW > origW || cropY + cropH > origH) {
      setError('The crop area goes outside the image. Reduce X, Y, width, or height.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const { bitmap } = await loadImageFromFile(file);
      const canvas = document.createElement('canvas');
      canvas.width = cropW;
      canvas.height = cropH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('no-ctx');
      ctx.drawImage(bitmap, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
      bitmap.close();

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('fail'))), 'image/png');
      });
      setResultBlob(blob);
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(blob);
      });
    } catch {
      setError('Could not crop this image.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (!resultBlob || !file) return;
    const base = file.name.replace(/\.[^.]+$/, '');
    downloadBlob(resultBlob, `${base}-cropped.png`);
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
      <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-6 text-center">
        <input
          ref={fileInputRef}
          id="img-crop-input"
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            const chosen = e.target.files?.[0];
            if (chosen) void handleFile(chosen);
          }}
        />
        <label htmlFor="img-crop-input" className="cursor-pointer inline-flex flex-col items-center gap-2">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
            <Upload className="w-6 h-6" />
          </span>
          <span className="font-bold text-slate-900 dark:text-white">
            {file ? `${file.name} (${origW} × ${origH})` : 'Choose an image to crop'}
          </span>
          <span className="text-sm text-slate-600 dark:text-slate-400">Processed privately in your browser.</span>
        </label>
      </div>

      {file && (
        <div className="space-y-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => applyPreset(1, 1)} className="min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold">1:1 Square</button>
            <button type="button" onClick={() => applyPreset(16, 9)} className="min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold">16:9 Wide</button>
            <button type="button" onClick={() => applyPreset(4, 3)} className="min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold">4:3 Standard</button>
            <button type="button" onClick={() => applyPreset(9, 16)} className="min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold">9:16 Story</button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label htmlFor="cx" className="block text-xs font-semibold mb-1">Start X</label>
              <input id="cx" type="number" min={0} max={origW} value={cropX} onChange={(e) => setCropX(Number(e.target.value))} className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm" />
            </div>
            <div>
              <label htmlFor="cy" className="block text-xs font-semibold mb-1">Start Y</label>
              <input id="cy" type="number" min={0} max={origH} value={cropY} onChange={(e) => setCropY(Number(e.target.value))} className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm" />
            </div>
            <div>
              <label htmlFor="cw" className="block text-xs font-semibold mb-1">Width</label>
              <input id="cw" type="number" min={1} max={origW} value={cropW} onChange={(e) => setCropW(Number(e.target.value))} className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm" />
            </div>
            <div>
              <label htmlFor="ch" className="block text-xs font-semibold mb-1">Height</label>
              <input id="ch" type="number" min={1} max={origH} value={cropH} onChange={(e) => setCropH(Number(e.target.value))} className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm" />
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleCrop()}
            disabled={isLoading}
            className="w-full min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition"
          >
            {isLoading ? (
              <span className="inline-flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Cropping...</span>
            ) : (
              'Crop image'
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
            Cropped: {cropW} × {cropH} px ({formatBytes(resultBlob.size)})
          </p>
          <img src={previewUrl} alt="Cropped preview" className="max-h-72 mx-auto rounded-xl border border-slate-200 dark:border-slate-700" />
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
          Download PNG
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
