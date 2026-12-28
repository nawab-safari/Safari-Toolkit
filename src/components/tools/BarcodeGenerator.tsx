import { useEffect, useRef, useState } from 'react';
import JsBarcode from 'jsbarcode';
import { AlertCircle, Check, Copy, Download, RotateCcw } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

type BarcodeFormat = 'CODE128' | 'EAN13' | 'UPC' | 'CODE39';

export default function BarcodeGenerator() {
  const [value, setValue] = useState('123456789012');
  const [format, setFormat] = useState<BarcodeFormat>('CODE128');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    recordRecentTool('barcode-generator');
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const trimmed = value.trim();
    if (!trimmed) {
      svg.innerHTML = '';
      setError(null);
      return;
    }

    try {
      JsBarcode(svg, trimmed, {
        format,
        lineColor: '#0f172a',
        background: '#ffffff',
        width: 2,
        height: 88,
        displayValue: true,
        margin: 12,
      });
      setError(null);
    } catch {
      svg.innerHTML = '';
      if (format === 'EAN13') {
        setError('EAN-13 needs 12 or 13 digits only (for example: 5901234123457).');
      } else if (format === 'UPC') {
        setError('UPC needs 11 or 12 digits only (for example: 123456789012).');
      } else {
        setError(`This value is not valid for ${format}. Try switching to CODE128.`);
      }
    }
  }, [value, format]);

  const handleCopy = async () => {
    if (!value.trim()) return;
    try {
      await navigator.clipboard.writeText(value.trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Could not copy automatically.');
    }
  };

  const handleDownloadSvg = () => {
    const svg = svgRef.current;
    if (!svg || !value.trim() || error) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `barcode-${format.toLowerCase()}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setValue('');
    setError(null);
    setCopied(false);
  };

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="bc-value" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
            Barcode value
          </label>
          <input
            id="bc-value"
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Enter numbers or text"
            className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-600"
          />
        </div>

        <div>
          <label htmlFor="bc-format" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
            Format
          </label>
          <select
            id="bc-format"
            value={format}
            onChange={(e) => setFormat(e.target.value as BarcodeFormat)}
            className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-600"
          >
            <option value="CODE128">CODE128 (letters & numbers)</option>
            <option value="EAN13">EAN-13 (12–13 digits)</option>
            <option value="UPC">UPC (11–12 digits)</option>
            <option value="CODE39">CODE39</option>
          </select>
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/60 px-4 py-3 text-sm text-red-800 dark:text-red-200">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 bg-white p-6 min-h-[160px] overflow-x-auto">
        <svg ref={svgRef} aria-label="Generated barcode" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => void handleCopy()}
          disabled={!value.trim()}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-45 disabled:cursor-not-allowed transition"
        >
          {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
          {copied ? 'Copied!' : 'Copy value'}
        </button>
        <button
          type="button"
          onClick={handleDownloadSvg}
          disabled={!value.trim() || Boolean(error)}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold disabled:opacity-45 disabled:cursor-not-allowed transition"
        >
          <Download className="w-5 h-5" />
          Download SVG
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/50 font-semibold transition"
        >
          <RotateCcw className="w-5 h-5" />
          Reset
        </button>
      </div>
    </div>
  );
}
