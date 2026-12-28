import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

interface KeyInfo {
  key: string;
  code: string;
  which: number;
}

export default function KeyboardTester() {
  const [last, setLast] = useState<KeyInfo | null>(null);
  const [pressed, setPressed] = useState<string[]>([]);

  useEffect(() => {
    recordRecentTool('keyboard-tester');
    const onDown = (e: KeyboardEvent) => {
      e.preventDefault();
      setLast({ key: e.key === ' ' ? 'Space' : e.key, code: e.code, which: e.keyCode });
      setPressed((prev) => (prev.includes(e.code) ? prev : [...prev, e.code]));
    };
    window.addEventListener('keydown', onDown);
    return () => window.removeEventListener('keydown', onDown);
  }, []);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border-2 border-dashed border-emerald-300 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/30 p-8 text-center">
        <p className="text-sm text-slate-600 dark:text-slate-400">Press any key on your keyboard</p>
        <div className="text-4xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-3 font-mono">
          {last ? last.key : '—'}
        </div>
        {last && (
          <div className="text-xs font-mono text-slate-500 mt-2">
            code: <strong>{last.code}</strong> · keyCode: <strong>{last.which}</strong>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">Keys tested: {pressed.length}</p>
        <button type="button" onClick={() => { setPressed([]); setLast(null); }} className="inline-flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
          <RotateCcw className="w-4 h-4" /> Clear
        </button>
      </div>

      {pressed.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {pressed.map((code) => (
            <span key={code} className="px-2.5 py-1 rounded-lg bg-slate-900 text-emerald-300 font-mono text-xs">{code}</span>
          ))}
        </div>
      )}
    </div>
  );
}
