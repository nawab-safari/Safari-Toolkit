import { useEffect, useRef, useState } from 'react';
import { Activity, AlertCircle, ArrowDown, ArrowUp, Gauge, Loader2, RotateCcw, Wifi } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

type TestStatus = 'idle' | 'running' | 'done' | 'error';

interface SpeedMetrics {
  downloadMbps: number | null;
  uploadMbps: number | null;
  latencyMs: number | null;
  jitterMs: number | null;
}

const EMPTY_METRICS: SpeedMetrics = {
  downloadMbps: null,
  uploadMbps: null,
  latencyMs: null,
  jitterMs: null,
};

function toMbps(bps?: number | null): number | null {
  if (typeof bps !== 'number' || !Number.isFinite(bps) || bps <= 0) return null;
  return Number((bps / 1_000_000).toFixed(2));
}

function roundMs(ms?: number | null): number | null {
  if (typeof ms !== 'number' || !Number.isFinite(ms) || ms < 0) return null;
  return Math.round(ms);
}

export default function SpeedTest() {
  const [status, setStatus] = useState<TestStatus>('idle');
  const [phase, setPhase] = useState('Ready to test');
  const [metrics, setMetrics] = useState<SpeedMetrics>(EMPTY_METRICS);
  const [error, setError] = useState<string | null>(null);
  const engineRef = useRef<{ pause?: () => void } | null>(null);

  useEffect(() => {
    recordRecentTool('speed-test');
    return () => {
      engineRef.current?.pause?.();
    };
  }, []);

  const runTest = async () => {
    engineRef.current?.pause?.();
    setStatus('running');
    setError(null);
    setMetrics(EMPTY_METRICS);
    setPhase('Connecting to Cloudflare edge...');

    try {
      const mod = await import('@cloudflare/speedtest');
      const SpeedTestEngine = mod.default;

      const engine = new SpeedTestEngine({
        autoStart: false,
        measurements: [
          { type: 'latency', numPackets: 10 },
          { type: 'download', bytes: 1e5, count: 1, bypassMinDuration: true },
          { type: 'download', bytes: 1e6, count: 4 },
          { type: 'download', bytes: 1e7, count: 2 },
          { type: 'upload', bytes: 1e5, count: 4 },
          { type: 'upload', bytes: 1e6, count: 3 },
          { type: 'latency', numPackets: 10 },
        ],
      });

      engineRef.current = engine;

      engine.onRunningChange = (running: boolean) => {
        if (running) {
          setPhase('Measuring real latency, download, and upload...');
        }
      };

      engine.onResultsChange = ({ type }: { type?: string }) => {
        if (type === 'latency') setPhase('Measuring ping & jitter...');
        else if (type === 'download') setPhase('Measuring download speed...');
        else if (type === 'upload') setPhase('Measuring upload speed...');

        const summary = engine.results.getSummary();
        setMetrics({
          downloadMbps: toMbps(summary.download),
          uploadMbps: toMbps(summary.upload),
          latencyMs: roundMs(summary.latency),
          jitterMs: roundMs(summary.jitter),
        });
      };

      engine.onFinish = () => {
        const summary = engine.results.getSummary();
        setMetrics({
          downloadMbps: toMbps(summary.download),
          uploadMbps: toMbps(summary.upload),
          latencyMs: roundMs(summary.latency),
          jitterMs: roundMs(summary.jitter),
        });
        setPhase('Test complete');
        setStatus('done');
      };

      engine.onError = (err: string) => {
        setError(
          err ||
            'Could not reach Cloudflare speed test servers. Check your internet connection or disable any blocker affecting speed.cloudflare.com.'
        );
        setPhase('Test failed');
        setStatus('error');
      };

      engine.play();
    } catch {
      setError(
        'Failed to start the Cloudflare speed test engine. Please try again in a modern browser with internet access.'
      );
      setPhase('Test failed');
      setStatus('error');
    }
  };

  const reset = () => {
    engineRef.current?.pause?.();
    engineRef.current = null;
    setStatus('idle');
    setPhase('Ready to test');
    setMetrics(EMPTY_METRICS);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/40 px-4 py-3 text-sm">
        <div className="flex items-center gap-2 font-semibold text-emerald-800 dark:text-emerald-300">
          <Wifi className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Powered by @cloudflare/speedtest (real global edge measurements)</span>
        </div>
        <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">{phase}</span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-center" aria-live="polite">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <ArrowDown className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
            <span>Download</span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
            {metrics.downloadMbps !== null ? metrics.downloadMbps : '—'}
          </div>
          <div className="text-xs font-medium text-slate-500">Mbps</div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <ArrowUp className="w-3.5 h-3.5 text-sky-600" aria-hidden="true" />
            <span>Upload</span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-sky-700 dark:text-sky-400 tabular-nums">
            {metrics.uploadMbps !== null ? metrics.uploadMbps : '—'}
          </div>
          <div className="text-xs font-medium text-slate-500">Mbps</div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Activity className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
            <span>Ping (Latency)</span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {metrics.latencyMs !== null ? metrics.latencyMs : '—'}
          </div>
          <div className="text-xs font-medium text-slate-500">ms</div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Gauge className="w-3.5 h-3.5 text-violet-600" aria-hidden="true" />
            <span>Jitter</span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {metrics.jitterMs !== null ? metrics.jitterMs : '—'}
          </div>
          <div className="text-xs font-medium text-slate-500">ms</div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/60 px-4 py-3 text-sm text-red-800 dark:text-red-200"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => void runTest()}
          disabled={status === 'running'}
          className="min-h-[52px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base disabled:opacity-60 transition"
        >
          {status === 'running' ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              <span>Testing network...</span>
            </>
          ) : (
            <>
              <Gauge className="w-5 h-5" aria-hidden="true" />
              <span>{status === 'done' ? 'Run test again' : 'Start real speed test'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={reset}
          className="min-h-[52px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-base transition"
        >
          <RotateCcw className="w-5 h-5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
}
