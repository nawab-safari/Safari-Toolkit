import { useEffect, useState } from 'react';
import { AlertCircle, Check, Copy, RotateCcw } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

export default function UrlEncoder() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    recordRecentTool('url-encoder');
  }, []);

  const encode = () => {
    setError(null);
    setOutput(encodeURIComponent(input));
  };

  const decode = () => {
    setError(null);
    try {
      setOutput(decodeURIComponent(input));
    } catch {
      setError('Invalid percent-encoded URL text.');
    }
  };

  return (
    <div className="space-y-5">
      <textarea rows={5} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste URL or text here..." className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 font-mono text-sm" />

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={encode} className="min-h-[44px] px-5 rounded-xl bg-emerald-600 text-white font-bold">Encode URL</button>
        <button type="button" onClick={decode} className="min-h-[44px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 font-bold">Decode URL</button>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"><AlertCircle className="w-5 h-5 shrink-0" /><span>{error}</span></div>
      )}

      <textarea readOnly rows={5} value={output} placeholder="Output will appear here..." className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-sm" />

      <div className="grid sm:grid-cols-2 gap-3">
        <button type="button" disabled={!output} onClick={async () => { await navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1800); }} className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl bg-emerald-600 text-white font-semibold disabled:opacity-45">
          {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />} {copied ? 'Copied!' : 'Copy'}
        </button>
        <button type="button" onClick={() => { setInput(''); setOutput(''); setError(null); }} className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 font-semibold">
          <RotateCcw className="w-5 h-5" /> Reset
        </button>
      </div>
    </div>
  );
}
