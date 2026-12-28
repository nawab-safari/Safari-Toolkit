import { useEffect, useState } from 'react';
import { AlertCircle, Loader2, Search } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

const TYPES = ['A', 'AAAA', 'MX', 'TXT', 'CNAME', 'NS'];

export default function DnsLookup() {
  const [domain, setDomain] = useState('example.com');
  const [type, setType] = useState('A');
  const [records, setRecords] = useState<unknown[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    recordRecentTool('dns-lookup');
  }, []);

  const lookup = async () => {
    if (!domain.trim()) {
      setError('Please enter a domain name.');
      return;
    }
    setLoading(true);
    setError(null);
    setRecords(null);
    try {
      const res = await fetch(`/api/dns-lookup?domain=${encodeURIComponent(domain.trim())}&type=${encodeURIComponent(type)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'DNS lookup failed');
      setRecords(Array.isArray(json.records) ? json.records : []);
    } catch (err) {
      setError(
        err instanceof Error && err.message !== 'Failed to fetch'
          ? err.message
          : 'Serverless API endpoint /api/dns-lookup requires deployment on a serverless host (like Vercel).'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          placeholder="example.com"
          aria-label="Domain name"
          className="flex-1 min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 font-mono"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          aria-label="DNS record type"
          className="min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 font-bold"
        >
          {TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => void lookup()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-45"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
          Lookup
        </button>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {records && (
        <pre className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs overflow-x-auto">
          {JSON.stringify(records, null, 2)}
        </pre>
      )}
    </div>
  );
}
