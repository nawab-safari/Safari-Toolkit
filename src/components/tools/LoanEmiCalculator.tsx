import { useEffect, useMemo, useState } from 'react';
import { recordRecentTool } from '../../lib/storage';

export default function LoanEmiCalculator() {
  const [principal, setPrincipal] = useState('500000');
  const [annualRate, setAnnualRate] = useState('12');
  const [months, setMonths] = useState('36');

  useEffect(() => {
    recordRecentTool('loan-emi-calculator');
  }, []);

  const calc = useMemo(() => {
    const P = Number(principal);
    const r = Number(annualRate) / 12 / 100;
    const n = Number(months);
    if (!P || n <= 0 || r < 0) return null;
    const emi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const totalPayment = emi * n;
    const totalInterest = totalPayment - P;
    return { emi, totalPayment, totalInterest };
  }, [principal, annualRate, months]);

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="emi-p" className="block text-sm font-semibold mb-1.5">Loan amount</label>
          <input id="emi-p" type="number" min={1} value={principal} onChange={(e) => setPrincipal(e.target.value)} className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
        </div>
        <div>
          <label htmlFor="emi-r" className="block text-sm font-semibold mb-1.5">Annual interest (%)</label>
          <input id="emi-r" type="number" min={0} step="0.1" value={annualRate} onChange={(e) => setAnnualRate(e.target.value)} className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
        </div>
        <div>
          <label htmlFor="emi-n" className="block text-sm font-semibold mb-1.5">Term (months)</label>
          <input id="emi-n" type="number" min={1} value={months} onChange={(e) => setMonths(e.target.value)} className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
        </div>
      </div>

      {calc && (
        <div className="grid sm:grid-cols-3 gap-3 text-center">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-emerald-50 dark:bg-emerald-950/50 p-4">
            <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">Monthly EMI</div>
            <div className="text-2xl font-extrabold mt-1">{calc.emi.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
            <div className="text-xs font-semibold text-slate-500">Total interest</div>
            <div className="text-2xl font-extrabold mt-1">{calc.totalInterest.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
            <div className="text-xs font-semibold text-slate-500">Total payment</div>
            <div className="text-2xl font-extrabold mt-1">{calc.totalPayment.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
          </div>
        </div>
      )}
    </div>
  );
}
