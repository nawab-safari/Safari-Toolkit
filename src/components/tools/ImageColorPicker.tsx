import { useEffect, useRef, useState } from 'react';
import { Check, Copy, RotateCcw, Upload } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';
import { loadImageFromFile } from '../../lib/files';

export default function ImageColorPicker() {
  const [file, setFile] = useState<File | null>(null);
  const [hex, setHex] = useState('#10b981');
  const [rgb, setRgb] = useState('rgb(16, 185, 129)');
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    recordRecentTool('image-color-picker');
  }, []);

  const handleFile = async (next: File) => {
    if (!next.type.startsWith('image/')) return;
    setFile(next);
    const { bitmap, width, height } = await loadImageFromFile(next);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const maxW = 800;
    const scale = Math.min(1, maxW / width);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
  };

  const pickColor = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const [r, g, b] = ctx.getImageData(x, y, 1, 1).data;
    const toHex = (n: number) => n.toString(16).padStart(2, '0');
    setHex(`#${toHex(r)}${toHex(g)}${toHex(b)}`);
    setRgb(`rgb(${r}, ${g}, ${b})`);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-5 text-center">
        <input ref={fileInputRef} id="cp-in" type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleFile(f); }} />
        <label htmlFor="cp-in" className="cursor-pointer inline-flex flex-col items-center gap-2">
          <Upload className="w-6 h-6 text-emerald-600" />
          <span className="font-bold text-slate-900 dark:text-white">{file ? `${file.name} — tap any pixel below` : 'Choose an image'}</span>
        </label>
      </div>

      <canvas ref={canvasRef} onClick={pickColor} className={file ? 'w-full rounded-xl border border-slate-200 dark:border-slate-700 cursor-crosshair' : 'hidden'} />

      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
        <div className="w-14 h-14 rounded-xl border border-slate-300 dark:border-slate-700 shrink-0" style={{ backgroundColor: hex }} />
        <div className="flex-1 min-w-0">
          <div className="font-mono text-xl font-extrabold">{hex}</div>
          <div className="font-mono text-sm text-slate-500">{rgb}</div>
        </div>
        <button type="button" onClick={async () => { await navigator.clipboard.writeText(hex); setCopied(true); setTimeout(() => setCopied(false), 1800); }} className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-emerald-600 text-white font-semibold">
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} {copied ? 'Copied!' : 'Copy HEX'}
        </button>
        <button type="button" onClick={() => { setFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }} className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold">
          <RotateCcw className="w-4 h-4" /> Reset
        </button>
      </div>
    </div>
  );
}
