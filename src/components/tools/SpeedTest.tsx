import { useEffect, useState } from 'react';
import { Activity, Loader2 } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

export default function SpeedTest() {
  const [testing, setTesting] = useState(false);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [downloadMbps, setDownloadMbps] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    recordRecentTool('speed-test');
  }, []);

  const runTest = async () => {
    setTesting(true);
    setError(null);
    setLatencyMs(null);
    setDownloadMbps(null);

    try {
      const t0 = performance.now();
      const res = await fetch('/?_ping=' + Date.now(), { cache: 'no-store' });
      const blob = await res.blob();
      const elapsedSec = Math.max(0.001, (performance.now() - t0) / 1000);
      setLatencyMs(Math.round(elapsedSec * 1000));
      setDownloadMbps(Number(((blob.size * 8) / elapsedSec / 1_000_000).toFixed(2)));
    } catch {
      setError('Could not complete the speed test in this environment.');
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-6">
      <p className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
        Note: Measures approximate latency and download speed against the current host. For full multi-server throughput testing, pair with <code>@cloudflare/speedtest</code> on a live public deployment.
      </p>

      <div className="grid sm:grid-cols-2 gap-4 text-center">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6">
          <div className="text-xs font-semibold text-slate-500">Latency</div>
          <div className="text-3xl font-extrabold mt-1">{latencyMs !== null ? `${latencyMs} ms` : '—'}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6">
          <div className="text-xs font-semibold text-slate-500">Download (approx)</div>
          <div className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
            {downloadMbps !== null ? `${downloadMbps} Mbps` : '—'}
          </div>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>
      )}

      <button
        type="button"
        onClick={() => void runTest()}
        disabled={testing}
        className="w-full min-h-[52px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-45"
      >
        {testing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Activity className="w-5 h-5" />}
        {testing ? 'Testing...' : 'Start speed test'}
      </button>
    </div>
  );
}
