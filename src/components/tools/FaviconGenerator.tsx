import { useEffect, useRef, useState } from 'react';
import { Download, RotateCcw, Upload } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';
import { downloadBlob, loadImageFromFile } from '../../lib/files';

const SIZES = [16, 32, 48, 180, 512];

export default function FaviconGenerator() {
  const [file, setFile] = useState<File | null>(null);
  const [icons, setIcons] = useState<Array<{ size: number; blob: Blob; url: string }>>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    recordRecentTool('favicon-generator');
    return () => icons.forEach((i) => URL.revokeObjectURL(i.url));
  }, []);

  const handleFile = async (next: File) => {
    if (!next.type.startsWith('image/')) return;
    setFile(next);
    icons.forEach((i) => URL.revokeObjectURL(i.url));
    const { bitmap } = await loadImageFromFile(next);
    const out: Array<{ size: number; blob: Blob; url: string }> = [];

    for (const size of SIZES) {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      canvas.getContext('2d')?.drawImage(bitmap, 0, 0, size, size);
      const blob = await new Promise<Blob>((res, rej) =>
        canvas.toBlob((b) => (b ? res(b) : rej(new Error('fail'))), 'image/png')
      );
      out.push({ size, blob, url: URL.createObjectURL(blob) });
    }
    bitmap.close();
    setIcons(out);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-6 text-center">
        <input ref={fileInputRef} id="fav-in" type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleFile(f); }} />
        <label htmlFor="fav-in" className="cursor-pointer inline-flex flex-col items-center gap-2">
          <Upload className="w-7 h-7 text-emerald-600" />
          <span className="font-bold text-slate-900 dark:text-white">{file ? file.name : 'Choose a square logo or image'}</span>
        </label>
      </div>

      {icons.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {icons.map((ic) => (
            <div key={ic.size} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-center space-y-2">
              <img src={ic.url} alt={`${ic.size}x${ic.size}`} className="w-12 h-12 mx-auto object-contain rounded" />
              <div className="text-xs font-bold">{ic.size}×{ic.size}</div>
              <button type="button" onClick={() => downloadBlob(ic.blob, `favicon-${ic.size}x${ic.size}.png`)} className="w-full inline-flex items-center justify-center gap-1 min-h-[34px] rounded-lg bg-emerald-600 text-white text-xs font-bold">
                <Download className="w-3.5 h-3.5" /> PNG
              </button>
            </div>
          ))}
        </div>
      )}

      <button type="button" onClick={() => { icons.forEach((i) => URL.revokeObjectURL(i.url)); setIcons([]); setFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }} className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-200 dark:border-slate-700 font-semibold">
        <RotateCcw className="w-5 h-5" /> Reset
      </button>
    </div>
  );
}
