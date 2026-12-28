import { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

export default function CronExplainer() {
  const [expr, setExpr] = useState('0 9 * * 1-5');
  const [explanation, setExplanation] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    recordRecentTool('cron-explainer');
  }, []);

  useEffect(() => {
    if (!expr.trim()) {
      setExplanation('');
      setError(null);
      return;
    }
    let cancelled = false;
    import('cronstrue')
      .then((mod) => {
        if (cancelled) return;
        const text = mod.default.toString(expr.trim(), { throwExceptionOnParseError: true });
        setExplanation(text);
        setError(null);
      })
      .catch(() => {
        if (!cancelled) {
          setExplanation('');
          setError('Invalid cron expression. Example: "0 9 * * 1-5" (9:00 AM Mon–Fri).');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [expr]);

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="cron-in" className="block text-sm font-semibold mb-1.5">Cron expression</label>
        <input id="cron-in" type="text" value={expr} onChange={(e) => setExpr(e.target.value)} placeholder="*/15 * * * *" className="w-full min-h-[50px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 font-mono text-lg" />
      </div>

      {error ? (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"><AlertCircle className="w-5 h-5 shrink-0" /><span>{error}</span></div>
      ) : explanation ? (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 p-6 text-center">
          <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">Plain English</div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2">{explanation}</div>
        </div>
      ) : null}
    </div>
  );
}
