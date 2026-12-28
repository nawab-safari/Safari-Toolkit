import { useEffect, useMemo, useState } from 'react';
import { recordRecentTool } from '../../lib/storage';

export default function MatricInterCalculator() {
  const [obtained, setObtained] = useState('920');
  const [total, setTotal] = useState('1100');

  useEffect(() => {
    recordRecentTool('matric-inter-percentage');
  }, []);

  const result = useMemo(() => {
    const o = Number(obtained);
    const t = Number(total);
    if (!Number.isFinite(o) || !Number.isFinite(t) || t <= 0 || o < 0) {
      return { error: 'Please enter valid obtained and total marks.' };
    }
    if (o > t) return { error: 'Obtained marks cannot be higher than total marks.' };
    const pct = (o / t) * 100;
    const grade =
      pct >= 80 ? 'A+' : pct >= 70 ? 'A' : pct >= 60 ? 'B' : pct >= 50 ? 'C' : pct >= 40 ? 'D' : pct >= 33 ? 'E' : 'F';
    return { pct: pct.toFixed(2), grade, error: null };
  }, [obtained, total]);

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="mi-obt" className="block text-sm font-semibold mb-1.5">Obtained marks</label>
          <input id="mi-obt" type="number" min={0} value={obtained} onChange={(e) => setObtained(e.target.value)} className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
        </div>
        <div>
          <label htmlFor="mi-tot" className="block text-sm font-semibold mb-1.5">Total marks (e.g. 1100 or 1200)</label>
          <input id="mi-tot" type="number" min={1} value={total} onChange={(e) => setTotal(e.target.value)} className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
        </div>
      </div>

      {result.error ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{result.error}</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 text-center">
          <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 p-5">
            <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">Percentage</div>
            <div className="text-3xl font-extrabold mt-1">{result.pct}%</div>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5">
            <div className="text-xs font-semibold text-slate-500">Estimated Grade</div>
            <div className="text-3xl font-extrabold mt-1">{result.grade}</div>
          </div>
        </div>
      )}
    </div>
  );
}
