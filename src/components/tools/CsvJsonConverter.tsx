import { useEffect, useState } from 'react';
import { AlertCircle, Check, Copy, Loader2 } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

export default function CsvJsonConverter() {
  const [input, setInput] = useState('name,city,role\nAli,Karachi,Developer\nSara,Lahore,Designer');
  const [output, setOutput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    recordRecentTool('csv-json-converter');
  }, []);

  const csvToJson = async () => {
    setBusy(true);
    setError(null);
    try {
      const Papa = (await import('papaparse')).default;
      const result = Papa.parse(input.trim(), { header: true, skipEmptyLines: true });
      if (result.errors.length > 0) setError(result.errors[0].message);
      setOutput(JSON.stringify(result.data, null, 2));
    } catch {
      setError('Could not parse CSV.');
    } finally {
      setBusy(false);
    }
  };

  const jsonToCsv = async () => {
    setBusy(true);
    setError(null);
    try {
      const data = JSON.parse(input);
      const Papa = (await import('papaparse')).default;
      setOutput(Papa.unparse(Array.isArray(data) ? data : [data]));
    } catch {
      setError('Invalid JSON array or object.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <textarea rows={6} value={input} onChange={(e) => setInput(e.target.value)} className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 font-mono text-sm" />
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={csvToJson} className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-emerald-600 text-white font-bold">
          {busy && <Loader2 className="w-4 h-4 animate-spin" />} CSV → JSON
        </button>
        <button type="button" disabled={busy} onClick={jsonToCsv} className="min-h-[44px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 font-bold">JSON → CSV</button>
      </div>
      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"><AlertCircle className="w-5 h-5 shrink-0" /><span>{error}</span></div>
      )}
      <textarea readOnly rows={8} value={output} className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-sm" />
      <button type="button" disabled={!output} onClick={async () => { await navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1800); }} className="inline-flex items-center justify-center gap-2 min-h-[48px] w-full rounded-xl bg-emerald-600 text-white font-semibold disabled:opacity-45">
        {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />} {copied ? 'Copied!' : 'Copy output'}
      </button>
    </div>
  );
}
