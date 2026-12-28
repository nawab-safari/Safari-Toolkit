import { useEffect, useMemo, useState } from 'react';
import { recordRecentTool } from '../../lib/storage';

export default function DateDifferenceCalculator() {
  const [start, setStart] = useState(new Date().toISOString().slice(0, 10));
  const [end, setEnd] = useState(new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10));

  useEffect(() => {
    recordRecentTool('date-difference-calculator');
  }, []);

  const result = useMemo(() => {
    const a = new Date(start);
    const b = new Date(end);
    if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return null;
    const diffMs = Math.abs(b.getTime() - a.getTime());
    const days = Math.floor(diffMs / 86400000);
    const weeks = (days / 7).toFixed(1);
    const hours = Math.floor(diffMs / 3600000);
    const years = (days / 365.25).toFixed(2);
    return { days, weeks, hours, years };
  }, [start, end]);

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="block text-sm font-semibold">
          Start date
          <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className="mt-1.5 w-full min-h-[46px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
        </label>
        <label className="block text-sm font-semibold">
          End date
          <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} className="mt-1.5 w-full min-h-[46px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
        </label>
      </div>

      {result && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-center">
            <div className="text-xs text-slate-500">Days</div>
            <div className="text-2xl font-extrabold mt-1">{result.days}</div>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-center">
            <div className="text-xs text-slate-500">Weeks</div>
            <div className="text-2xl font-extrabold mt-1">{result.weeks}</div>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-center">
            <div className="text-xs text-slate-500">Hours</div>
            <div className="text-2xl font-extrabold mt-1">{result.hours.toLocaleString()}</div>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-center">
            <div className="text-xs text-slate-500">Years</div>
            <div className="text-2xl font-extrabold mt-1">{result.years}</div>
          </div>
        </div>
      )}
    </div>
  );
}
