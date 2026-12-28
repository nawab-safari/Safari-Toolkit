import { useEffect, useState } from 'react';
import { AlertCircle, Check, Copy, Loader2, Sparkles } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

export default function SqlFormatter() {
  const [input, setInput] = useState('SELECT id, name, email FROM users WHERE active = 1 ORDER BY created_at DESC LIMIT 20;');
  const [output, setOutput] = useState('');
  const [language, setLanguage] = useState('sql');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    recordRecentTool('sql-formatter');
  }, []);

  const formatSql = async () => {
    setBusy(true);
    setError(null);
    try {
      const { format } = await import('sql-formatter');
      setOutput(format(input, { language: language as 'sql' | 'postgresql' | 'mysql' | 'sqlite' }));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not format SQL.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <select value={language} onChange={(e) => setLanguage(e.target.value)} className="min-h-[44px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm font-semibold">
          <option value="sql">Standard SQL</option>
          <option value="postgresql">PostgreSQL</option>
          <option value="mysql">MySQL</option>
          <option value="sqlite">SQLite</option>
        </select>
        <button type="button" disabled={busy || !input.trim()} onClick={formatSql} className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-emerald-600 text-white font-bold disabled:opacity-45">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />} Format SQL
        </button>
      </div>

      <textarea rows={6} value={input} onChange={(e) => setInput(e.target.value)} className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 font-mono text-sm" />

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"><AlertCircle className="w-5 h-5 shrink-0" /><span>{error}</span></div>
      )}

      <textarea readOnly rows={8} value={output} placeholder="Formatted SQL will appear here..." className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-sm" />

      <button type="button" disabled={!output} onClick={async () => { await navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1800); }} className="inline-flex items-center justify-center gap-2 min-h-[48px] w-full rounded-xl bg-emerald-600 text-white font-semibold disabled:opacity-45">
        {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />} {copied ? 'Copied!' : 'Copy formatted SQL'}
      </button>
    </div>
  );
}
