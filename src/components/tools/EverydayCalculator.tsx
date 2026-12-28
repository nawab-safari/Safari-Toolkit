import { useEffect, useMemo, useState } from 'react';
import { recordRecentTool } from '../../lib/storage';

type Tab = 'unit' | 'percent' | 'age';

export default function EverydayCalculator() {
  const [tab, setTab] = useState<Tab>('unit');

  // Unit converter
  const [unitType, setUnitType] = useState<'km-mi' | 'kg-lb' | 'c-f'>('km-mi');
  const [unitValue, setUnitValue] = useState('10');

  // Percentage
  const [pct, setPct] = useState('20');
  const [baseNum, setBaseNum] = useState('150');

  // Age
  const [birthDate, setBirthDate] = useState('2000-01-01');

  useEffect(() => {
    recordRecentTool('calculator');
  }, []);

  const unitResult = useMemo(() => {
    const n = Number(unitValue);
    if (!Number.isFinite(n)) return '—';
    if (unitType === 'km-mi') return `${(n * 0.621371).toFixed(2)} miles`;
    if (unitType === 'kg-lb') return `${(n * 2.20462).toFixed(2)} lb`;
    return `${((n * 9) / 5 + 32).toFixed(1)} °F`;
  }, [unitType, unitValue]);

  const pctResult = useMemo(() => {
    const p = Number(pct);
    const b = Number(baseNum);
    if (!Number.isFinite(p) || !Number.isFinite(b)) return '—';
    return ((p / 100) * b).toFixed(2);
  }, [pct, baseNum]);

  const ageResult = useMemo(() => {
    if (!birthDate) return null;
    const birth = new Date(`${birthDate}T00:00:00`);
    const now = new Date();
    if (Number.isNaN(birth.getTime()) || birth > now) return 'Please choose a date in the past.';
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
    return `${years} years, ${months} months, ${days} days`;
  }, [birthDate]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-2" role="tablist">
        {([
          { id: 'unit', label: 'Units' },
          { id: 'percent', label: 'Percentage' },
          { id: 'age', label: 'Age' },
        ] as const).map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`min-h-[46px] rounded-xl text-sm font-bold border-2 transition ${
              tab === t.id
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'unit' && (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="u-type" className="block text-sm font-semibold mb-1.5">Conversion</label>
              <select id="u-type" value={unitType} onChange={(e) => setUnitType(e.target.value as 'km-mi' | 'kg-lb' | 'c-f')} className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3">
                <option value="km-mi">Kilometers → Miles</option>
                <option value="kg-lb">Kilograms → Pounds</option>
                <option value="c-f">Celsius (°C) → Fahrenheit (°F)</option>
              </select>
            </div>
            <div>
              <label htmlFor="u-val" className="block text-sm font-semibold mb-1.5">Value</label>
              <input id="u-val" type="number" value={unitValue} onChange={(e) => setUnitValue(e.target.value)} className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
            </div>
          </div>
          <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 p-5 text-center">
            <div className="text-sm font-medium text-emerald-800 dark:text-emerald-300">Result</div>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">{unitResult}</div>
          </div>
        </div>
      )}

      {tab === 'percent' && (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="p-pct" className="block text-sm font-semibold mb-1.5">What is (%)</label>
              <input id="p-pct" type="number" value={pct} onChange={(e) => setPct(e.target.value)} className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
            </div>
            <div>
              <label htmlFor="p-base" className="block text-sm font-semibold mb-1.5">Of number</label>
              <input id="p-base" type="number" value={baseNum} onChange={(e) => setBaseNum(e.target.value)} className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
            </div>
          </div>
          <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 p-5 text-center">
            <div className="text-sm font-medium text-emerald-800 dark:text-emerald-300">{pct}% of {baseNum} is</div>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">{pctResult}</div>
          </div>
        </div>
      )}

      {tab === 'age' && (
        <div className="space-y-4">
          <div>
            <label htmlFor="a-dob" className="block text-sm font-semibold mb-1.5">Date of birth</label>
            <input id="a-dob" type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
          </div>
          <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 p-5 text-center">
            <div className="text-sm font-medium text-emerald-800 dark:text-emerald-300">Exact age today</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">{ageResult ?? '—'}</div>
          </div>
        </div>
      )}
    </div>
  );
}
