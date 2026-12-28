import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, Loader2, RotateCcw, Upload } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';
import { downloadBlob, formatBytes } from '../../lib/files';

export default function PdfRotate() {
  const [file, setFile] = useState<File | null>(null);
  const [angle, setAngle] = useState<90 | 180 | 270>(90);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    recordRecentTool('pdf-rotate');
  }, []);

  const rotate = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const { PDFDocument, degrees } = await import('pdf-lib');
      const doc = await PDFDocument.load(await file.arrayBuffer());
      for (const page of doc.getPages()) {
        page.setRotation(degrees((page.getRotation().angle + angle) % 360));
      }
      const bytes = await doc.save();
      setResultBlob(new Blob([bytes], { type: 'application/pdf' }));
    } catch {
      setError('Could not rotate this PDF. Make sure it is not password-protected.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-6 text-center">
        <input ref={fileInputRef} id="pr-in" type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setFile(f); setResultBlob(null); setError(null); } }} />
        <label htmlFor="pr-in" className="cursor-pointer inline-flex flex-col items-center gap-2">
          <Upload className="w-7 h-7 text-emerald-600" />
          <span className="font-bold text-slate-900 dark:text-white">{file ? file.name : 'Choose a PDF file'}</span>
        </label>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {([90, 180, 270] as const).map((a) => (
          <button key={a} type="button" onClick={() => setAngle(a)} className={`min-h-[46px] rounded-xl font-bold border-2 ${angle === a ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-200 dark:border-slate-700'}`}>
            {a}°
          </button>
        ))}
      </div>

      <button type="button" disabled={!file || loading} onClick={() => void rotate()} className="w-full min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-45">
        {loading ? <span className="inline-flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Rotating...</span> : `Rotate all pages ${angle}°`}
      </button>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"><AlertCircle className="w-5 h-5 shrink-0" /><span>{error}</span></div>
      )}

      {resultBlob && (
        <p role="status" className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">Rotated PDF ready ({formatBytes(resultBlob.size)}).</p>
      )}

      <div className="grid sm:grid-cols-2 gap-3">
        <button type="button" disabled={!resultBlob} onClick={() => resultBlob && downloadBlob(resultBlob, 'rotated.pdf')} className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl bg-emerald-600 text-white font-semibold disabled:opacity-45">
          <Download className="w-5 h-5" /> Download PDF
        </button>
        <button type="button" onClick={() => { setFile(null); setResultBlob(null); setError(null); if (fileInputRef.current) fileInputRef.current.value = ''; }} className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 font-semibold">
          <RotateCcw className="w-5 h-5" /> Reset
        </button>
      </div>
    </div>
  );
}
