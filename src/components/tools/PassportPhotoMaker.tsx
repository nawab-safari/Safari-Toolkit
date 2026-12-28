import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, RotateCcw, Upload } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';
import { downloadBlob, loadImageFromFile } from '../../lib/files';

const SIZES = {
  us: { label: 'US Passport (2×2 in / 600×600)', w: 600, h: 600 },
  pk: { label: 'Pakistan / UK / EU (35×45 mm / 413×531)', w: 413, h: 531 },
  id: { label: 'Standard ID (1.5×1.5 in / 450×450)', w: 450, h: 450 },
} as const;

export default function PassportPhotoMaker() {
  const [file, setFile] = useState<File | null>(null);
  const [preset, setPreset] = useState<keyof typeof SIZES>('pk');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [singleBlob, setSingleBlob] = useState<Blob | null>(null);
  const [sheetBlob, setSheetBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    recordRecentTool('passport-photo-maker');
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, []);

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    const { w, h } = SIZES[preset];

    loadImageFromFile(file)
      .then(async ({ bitmap, width, height }) => {
        const single = document.createElement('canvas');
        single.width = w;
        single.height = h;
        const sctx = single.getContext('2d');
        if (!sctx) throw new Error('no-ctx');
        sctx.fillStyle = bgColor;
        sctx.fillRect(0, 0, w, h);

        const scale = Math.max(w / width, h / height);
        const drawW = width * scale;
        const drawH = height * scale;
        sctx.drawImage(bitmap, (w - drawW) / 2, (h - drawH) / 2, drawW, drawH);
        bitmap.close();

        const sBlob = await new Promise<Blob>((res, rej) =>
          single.toBlob((b) => (b ? res(b) : rej(new Error('fail'))), 'image/jpeg', 0.95)
        );

        // Printable 4x6 inch sheet at 300 DPI (1800x1200)
        const sheet = document.createElement('canvas');
        sheet.width = 1800;
        sheet.height = 1200;
        const shctx = sheet.getContext('2d');
        if (!shctx) throw new Error('no-ctx');
        shctx.fillStyle = '#ffffff';
        shctx.fillRect(0, 0, 1800, 1200);
        const gap = 30;
        const cols = Math.floor((1800 - gap) / (w + gap));
        const rows = Math.floor((1200 - gap) / (h + gap));
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            shctx.drawImage(single, gap + c * (w + gap), gap + r * (h + gap));
          }
        }
        const shBlob = await new Promise<Blob>((res, rej) =>
          sheet.toBlob((b) => (b ? res(b) : rej(new Error('fail'))), 'image/jpeg', 0.95)
        );

        if (cancelled) return;
        setSingleBlob(sBlob);
        setSheetBlob(shBlob);
        setPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(shBlob);
        });
        setError(null);
      })
      .catch(() => {
        if (!cancelled) setError('Could not process this photo. Try a standard JPG or PNG.');
      });

    return () => {
      cancelled = true;
    };
  }, [file, preset, bgColor]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-6 text-center">
        <input
          ref={fileInputRef}
          id="pp-input"
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f && f.type.startsWith('image/')) setFile(f);
            else setError('Please choose an image file.');
          }}
        />
        <label htmlFor="pp-input" className="cursor-pointer inline-flex flex-col items-center gap-2">
          <Upload className="w-7 h-7 text-emerald-600" />
          <span className="font-bold text-slate-900 dark:text-white">{file ? file.name : 'Choose a portrait photo'}</span>
        </label>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="pp-size" className="block text-sm font-semibold mb-1.5">Photo size</label>
          <select id="pp-size" value={preset} onChange={(e) => setPreset(e.target.value as keyof typeof SIZES)} className="w-full min-h-[46px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3">
            {Object.entries(SIZES).map(([key, s]) => (
              <option key={key} value={key}>{s.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="pp-bg" className="block text-sm font-semibold mb-1.5">Background fill</label>
          <input id="pp-bg" type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-full h-[46px] rounded-xl cursor-pointer" />
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {previewUrl && (
        <img src={previewUrl} alt="Printable 4x6 passport photo sheet preview" className="w-full max-w-lg mx-auto rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm" />
      )}

      <div className="grid sm:grid-cols-3 gap-3">
        <button type="button" disabled={!singleBlob} onClick={() => singleBlob && downloadBlob(singleBlob, `passport-${preset}.jpg`)} className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-45">
          <Download className="w-5 h-5" /> Single photo
        </button>
        <button type="button" disabled={!sheetBlob} onClick={() => sheetBlob && downloadBlob(sheetBlob, `passport-sheet-${preset}.jpg`)} className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-xl border-2 border-slate-200 dark:border-slate-700 font-semibold disabled:opacity-45">
          <Download className="w-5 h-5" /> 4×6 sheet
        </button>
        <button type="button" onClick={() => { setFile(null); setSingleBlob(null); setSheetBlob(null); setPreviewUrl(null); setError(null); if (fileInputRef.current) fileInputRef.current.value = ''; }} className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-xl border-2 border-slate-200 dark:border-slate-700 font-semibold">
          <RotateCcw className="w-5 h-5" /> Reset
        </button>
      </div>
    </div>
  );
}
