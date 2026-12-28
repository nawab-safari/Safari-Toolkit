import { useEffect, useMemo, useState } from 'react';
import { recordRecentTool } from '../../lib/storage';

export default function UnixTimestamp() {
  const [ts, setTs] = useState(String(Math.floor(Date.now() / 1000)));
  const [dateInput, setDateInput] = useState(new Date().toISOString().slice(0, 16));

  useEffect(() => {
    recordRecentTool('unix-timestamp');
  }, []);

  const parsed = useMemo(() => {
    const n = Number(ts.trim());
    if (!ts.trim() || !Number.isFinite(n)) return null;
    const ms = Math.abs(n) > 1e12 ? n : n * 1000;
    const d = new Date(ms);
    if (Number.isNaN(d.getTime())) return null;
    return { utc: d.toUTCString(), local: d.toLocaleString(), iso: d.toISOString() };
  }, [ts]);

  const toEpoch = useMemo(() => {
    const d = new Date(dateInput);
    if (Number.isNaN(d.getTime())) return null;
    return { sec: Math.floor(d.getTime() / 1000), ms: d.getTime() };
  }, [dateInput]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 space-y-3">
        <label htmlFor="ts-in" className="block text-sm font-semibold">Timestamp (seconds or milliseconds)</label>
        <div className="flex gap-2">
          <input id="ts-in" type="text" value={ts} onChange={(e) => setTs(e.target.value)} className="flex-1 min-h-[46px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 font-mono" />
          <button type="button" onClick={() => setTs(String(Math.floor(Date.now() / 1000)))} className="min-h-[46px] px-4 rounded-xl bg-emerald-600 text-white font-bold text-sm">Now</button>
        </div>
        {parsed && (
          <div className="space-y-1 text-sm font-mono pt-2">
            <div><strong>UTC:</strong> {parsed.utc}</div>
            <div><strong>Local:</strong> {parsed.local}</div>
            <div><strong>ISO:</strong> {parsed.iso}</div>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 space-y-3">
        <label htmlFor="dt-in" className="block text-sm font-semibold">Date to Unix timestamp</label>
        <input id="dt-in" type="datetime-local" value={dateInput} onChange={(e) => setDateInput(e.target.value)} className="w-full min-h-[46px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3" />
        {toEpoch && (
          <div className="space-y-1 text-sm font-mono pt-2">
            <div><strong>Seconds:</strong> {toEpoch.sec}</div>
            <div><strong>Milliseconds:</strong> {toEpoch.ms}</div>
          </div>
        )}
      </div>
    </div>
  );
}
