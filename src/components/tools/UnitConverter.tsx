import { useEffect, useMemo, useState } from 'react';
import { recordRecentTool } from '../../lib/storage';

export default function UnitConverter() {
  const [type, setType] = useState<'km-mi' | 'kg-lb' | 'c-f' | 'mb-gb'>('km-mi');
  const [value, setValue] = useState('10');

  useEffect(() => {
    recordRecentTool('unit-converter');
  }, []);

  const result = useMemo(() => {
    const n = Number(value);
    if (!Number.isFinite(n)) return '—';
    if (type === 'km-mi') return `${(n * 0.621371).toFixed(3)} miles`;
    if (type === 'kg-lb') return `${(n * 2.20462).toFixed(3)} pounds`;
    if (type === 'c-f') return `${((n * 9) / 5 + 32).toFixed(2)} °F`;
    return `${(n / 1024).toFixed(3)} GB`;
  }, [type, value]);

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="uc-type" className="block text-sm font-semibold mb-1.5">Conversion</label>
          <select id="uc-type" value={type} onChange={(e) => setType(e.target.value as 'km-mi' | 'kg-lb' | 'c-f' | 'mb-gb')} className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3">
            <option value="km-mi">Kilometers → Miles</option>
            <option value="kg-lb">Kilograms → Pounds</option>
            <option value="c-f">Celsius (°C) → Fahrenheit (°F)</option>
            <option value="mb-gb">Megabytes (MB) → Gigabytes (GB)</option>
          </select>
        </div>
        <div>
          <label htmlFor="uc-val" className="block text-sm font-semibold mb-1.5">Value</label>
          <input id="uc-val" type="number" value={value} onChange={(e) => setValue(e.target.value)} className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
        </div>
      </div>

      <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 p-5 text-center">
        <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">Result</div>
        <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">{result}</div>
      </div>
    </div>
  );
}
