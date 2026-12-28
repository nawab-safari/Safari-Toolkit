import { useEffect, useState } from 'react';
import { recordRecentTool } from '../../lib/storage';

export default function PercentageCalculator() {
  const [percent, setPercent] = useState('20');
  const [total, setTotal] = useState('150');
  const [fromVal, setFromVal] = useState('100');
  const [toVal, setToVal] = useState('125');

  useEffect(() => {
    recordRecentTool('percentage-calculator');
  }, []);

  const ofResult = ((Number(percent) / 100) * Number(total)).toFixed(2);
  const diff = Number(toVal) - Number(fromVal);
  const changeResult = Number(fromVal) !== 0 ? ((diff / Number(fromVal)) * 100).toFixed(2) : '—';

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 space-y-4">
        <h3 className="font-bold text-slate-900 dark:text-white">What is X% of Y?</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          <input type="number" value={percent} onChange={(e) => setPercent(e.target.value)} aria-label="Percentage" className="min-h-[46px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3" />
          <input type="number" value={total} onChange={(e) => setTotal(e.target.value)} aria-label="Total value" className="min-h-[46px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3" />
        </div>
        <p className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
          {percent}% of {total} = {Number.isFinite(Number(ofResult)) ? ofResult : '—'}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 space-y-4">
        <h3 className="font-bold text-slate-900 dark:text-white">Percentage change (from → to)</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          <input type="number" value={fromVal} onChange={(e) => setFromVal(e.target.value)} aria-label="Original value" className="min-h-[46px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3" />
          <input type="number" value={toVal} onChange={(e) => setToVal(e.target.value)} aria-label="New value" className="min-h-[46px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3" />
        </div>
        <p className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
          Change: {changeResult === '—' ? '—' : `${Number(changeResult) > 0 ? '+' : ''}${changeResult}%`}
        </p>
      </div>
    </div>
  );
}
