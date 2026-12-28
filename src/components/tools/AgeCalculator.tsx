import { useEffect, useMemo, useState } from 'react';
import { recordRecentTool } from '../../lib/storage';

export default function AgeCalculator() {
  const [dob, setDob] = useState('2000-01-01');

  useEffect(() => {
    recordRecentTool('age-calculator');
  }, []);

  const result = useMemo(() => {
    if (!dob) return null;
    const birth = new Date(`${dob}T00:00:00`);
    const now = new Date();
    if (Number.isNaN(birth.getTime()) || birth > now) {
      return { error: 'Please pick a date of birth in the past.' };
    }
    let years = now.getFullYear() - birth.getFullYear();
    let months = now.getMonth() - birth.getMonth();
    let days = now.getDate() - birth.getDate();
    if (days < 0) {
      months -= 1;
      days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    const totalDays = Math.floor((now.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24));
    return { years, months, days, totalDays, error: null };
  }, [dob]);

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="age-dob" className="block text-sm font-semibold mb-2">Date of birth</label>
        <input
          id="age-dob"
          type="date"
          value={dob}
          onChange={(e) => setDob(e.target.value)}
          className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base"
        />
      </div>

      {result?.error ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{result.error}</p>
      ) : result ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
            <div className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-400">{result.years}</div>
            <div className="text-xs font-semibold text-slate-500 mt-1">Years</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
            <div className="text-3xl font-extrabold">{result.months}</div>
            <div className="text-xs font-semibold text-slate-500 mt-1">Months</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
            <div className="text-3xl font-extrabold">{result.days}</div>
            <div className="text-xs font-semibold text-slate-500 mt-1">Days</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
            <div className="text-3xl font-extrabold">{result.totalDays.toLocaleString()}</div>
            <div className="text-xs font-semibold text-slate-500 mt-1">Total days</div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
