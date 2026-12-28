import { useEffect, useState } from 'react';
import { AlertCircle, Check, Copy, Loader2, RefreshCw } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

export default function WhatIsMyIp() {
  const [ip, setIp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const loadIp = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/my-ip');
      if (!res.ok) throw new Error('status');
      const data = await res.json();
      setIp(data.ip || '');
    } catch {
      setError('Serverless API endpoint /api/my-ip is only available when deployed on a serverless host (like Vercel).');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    recordRecentTool('what-is-my-ip');
    void loadIp();
  }, []);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-8 text-center space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Your public IP</p>
        {loading ? (
          <Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-600" />
        ) : (
          <p className="text-3xl font-extrabold font-mono text-slate-900 dark:text-white">{ip || '—'}</p>
        )}
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={async () => {
            if (!ip) return;
            await navigator.clipboard.writeText(ip);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          }}
          disabled={!ip}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-45"
        >
          {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
          {copied ? 'Copied!' : 'Copy IP'}
        </button>
        <button
          type="button"
          onClick={() => void loadIp()}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 font-semibold"
        >
          <RefreshCw className="w-5 h-5" /> Refresh
        </button>
      </div>
    </div>
  );
}
