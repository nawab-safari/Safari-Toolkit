import { useEffect, useState } from 'react';
import { AlertCircle, Check, Copy, Download, RotateCcw } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

export default function JsonFormatter() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    recordRecentTool('json-formatter');
  }, []);

  const formatJson = (spaces: number | 0) => {
    setError(null);
    if (!input.trim()) {
      setOutput('');
      setError('Please paste some JSON first.');
      return;
    }
    try {
      const parsed = JSON.parse(input);
      setOutput(spaces === 0 ? JSON.stringify(parsed) : JSON.stringify(parsed, null, spaces));
    } catch (err) {
      setOutput('');
      setError(
        err instanceof Error
          ? `Invalid JSON: ${err.message}`
          : 'Invalid JSON. Please check for missing quotes, commas, or brackets.'
      );
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Could not copy automatically.');
    }
  };

  const handleDownload = () => {
    if (!output) return;
    const blob = new Blob([output], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'formatted.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="json-input" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
          Input JSON
        </label>
        <textarea
          id="json-input"
          rows={7}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            if (error) setError(null);
          }}
          placeholder='{"name":"Safari Toolkit","free":true}'
          className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 font-mono text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-600"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => formatJson(2)}
          className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition"
        >
          Format (2 spaces)
        </button>
        <button
          type="button"
          onClick={() => formatJson(4)}
          className="min-h-[44px] px-4 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm font-semibold hover:border-emerald-500 transition"
        >
          Format (4 spaces)
        </button>
        <button
          type="button"
          onClick={() => formatJson(0)}
          className="min-h-[44px] px-4 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm font-semibold hover:border-emerald-500 transition"
        >
          Minify
        </button>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/60 px-4 py-3 text-sm text-red-800 dark:text-red-200">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label htmlFor="json-output" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
          Output
        </label>
        <textarea
          id="json-output"
          readOnly
          rows={7}
          value={output}
          placeholder="Formatted JSON will appear here..."
          className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-sm text-slate-900 dark:text-slate-100"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => void handleCopy()}
          disabled={!output}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-45 transition"
        >
          {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!output}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold disabled:opacity-45 transition"
        >
          <Download className="w-5 h-5" />
          Download
        </button>
        <button
          type="button"
          onClick={() => {
            setInput('');
            setOutput('');
            setError(null);
          }}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/50 font-semibold transition"
        >
          <RotateCcw className="w-5 h-5" />
          Reset
        </button>
      </div>
    </div>
  );
}
