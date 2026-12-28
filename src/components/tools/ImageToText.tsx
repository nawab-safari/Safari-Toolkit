import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, Copy, Download, Loader2, RotateCcw, Upload } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';
import { downloadBlob } from '../../lib/files';

export default function ImageToText() {
  const [file, setFile] = useState<File | null>(null);
  const [lang, setLang] = useState<'eng' | 'urd' | 'eng+urd'>('eng');
  const [text, setText] = useState('');
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    recordRecentTool('image-to-text');
  }, []);

  const runOcr = async (target: File) => {
    if (!target.type.startsWith('image/')) {
      setError('Please choose an image file (PNG, JPG, or WebP).');
      return;
    }
    setFile(target);
    setText('');
    setError(null);
    setProgress(0);
    setStatus('Loading OCR engine...');
    setIsLoading(true);
    try {
      const Tesseract = await import('tesseract.js');
      const result = await Tesseract.recognize(target, lang, {
        logger: (m) => {
          if (typeof m.progress === 'number') setProgress(Math.round(m.progress * 100));
          if (m.status) setStatus(m.status);
        },
      });
      setText(result.data.text || '');
      if (!result.data.text.trim()) {
        setError('No readable text was found in this image. Try a clearer, higher-contrast photo.');
      }
    } catch {
      setError('Could not run OCR. Make sure your device can download the English language model on first use.');
    } finally {
      setIsLoading(false);
      setStatus('');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="ocr-lang" className="block text-sm font-semibold mb-1.5">Language</label>
        <select
          id="ocr-lang"
          value={lang}
          onChange={(e) => setLang(e.target.value as 'eng' | 'urd' | 'eng+urd')}
          className="w-full sm:w-64 min-h-[46px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 font-semibold"
        >
          <option value="eng">English</option>
          <option value="urd">Urdu (اردو)</option>
          <option value="eng+urd">English + Urdu</option>
        </select>
      </div>

      <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-6 text-center">
        <input
          ref={fileInputRef}
          id="ocr-input"
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void runOcr(f);
          }}
        />
        <label htmlFor="ocr-input" className="cursor-pointer inline-flex flex-col items-center gap-2">
          <Upload className="w-7 h-7 text-emerald-600" />
          <span className="font-bold text-slate-900 dark:text-white">{file ? file.name : 'Choose a photo or screenshot'}</span>
          <span className="text-xs text-slate-500">Powered by Tesseract.js inside your browser.</span>
        </label>
      </div>

      {isLoading && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{status || 'Reading text'} ({progress}%)...</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-emerald-600 transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <textarea
        readOnly
        rows={7}
        value={text}
        placeholder="Extracted text will appear here..."
        className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 text-sm text-slate-900 dark:text-slate-100"
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={async () => {
            if (!text) return;
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          }}
          disabled={!text}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-45"
        >
          {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
        <button
          type="button"
          onClick={() => text && downloadBlob(new Blob([text], { type: 'text/plain' }), 'ocr-text.txt')}
          disabled={!text}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 font-semibold disabled:opacity-45"
        >
          <Download className="w-5 h-5" /> Download .txt
        </button>
        <button
          type="button"
          onClick={() => {
            setFile(null);
            setText('');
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
