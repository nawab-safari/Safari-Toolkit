import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Square } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

function fmt(ms: number) {
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  const tenths = Math.floor((ms % 1000) / 100);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

export default function StopwatchTimer() {
  const [mode, setMode] = useState<'stopwatch' | 'timer'>('stopwatch');
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [targetSec, setTargetSec] = useState(60);
  const [remaining, setRemaining] = useState(60000);
  const timerRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  useEffect(() => {
    recordRecentTool('stopwatch-timer');
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const stop = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setRunning(false);
  };

  const toggle = () => {
    if (running) {
      stop();
      return;
    }
    if (mode === 'stopwatch') {
      startRef.current = Date.now() - elapsed;
      timerRef.current = window.setInterval(() => {
        setElapsed(Date.now() - startRef.current);
      }, 100);
    } else {
      const startRem = remaining > 0 ? remaining : targetSec * 1000;
      const endAt = Date.now() + startRem;
      timerRef.current = window.setInterval(() => {
        const left = Math.max(0, endAt - Date.now());
        setRemaining(left);
        if (left === 0) stop();
      }, 100);
    }
    setRunning(true);
  };

  const reset = () => {
    stop();
    if (mode === 'stopwatch') setElapsed(0);
    else setRemaining(targetSec * 1000);
  };

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        <button type="button" onClick={() => { stop(); setMode('stopwatch'); }} className={`px-4 py-2 rounded-xl font-bold text-sm ${mode === 'stopwatch' ? 'bg-emerald-600 text-white' : 'border border-slate-200 dark:border-slate-700'}`}>Stopwatch</button>
        <button type="button" onClick={() => { stop(); setMode('timer'); setRemaining(targetSec * 1000); }} className={`px-4 py-2 rounded-xl font-bold text-sm ${mode === 'timer' ? 'bg-emerald-600 text-white' : 'border border-slate-200 dark:border-slate-700'}`}>Countdown Timer</button>
      </div>

      {mode === 'timer' && !running && (
        <label className="block text-sm font-semibold">
          Seconds
          <input type="number" min={1} max={36000} value={targetSec} onChange={(e) => { const v = Math.max(1, Number(e.target.value)); setTargetSec(v); setRemaining(v * 1000); }} className="mt-1.5 w-36 min-h-[44px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
        </label>
      )}

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-10 text-center font-mono text-5xl font-extrabold text-slate-900 dark:text-white">
        {mode === 'stopwatch' ? fmt(elapsed) : fmt(remaining)}
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <button type="button" onClick={toggle} className={`inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl font-bold text-white ${running ? 'bg-red-600' : 'bg-emerald-600'}`}>
          {running ? <Square className="w-5 h-5" /> : <Play className="w-5 h-5" />} {running ? 'Pause' : 'Start'}
        </button>
        <button type="button" onClick={reset} className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 font-semibold">
          <RotateCcw className="w-5 h-5" /> Reset
        </button>
      </div>
    </div>
  );
}
