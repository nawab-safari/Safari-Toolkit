import { useEffect, useState } from 'react';
import { Shuffle } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

export default function RandomNamePicker() {
  const [input, setInput] = useState('Ali\nSara\nUsman\nAyesha\nBilal');
  const [winner, setWinner] = useState<string | null>(null);
  const [removeAfterPick, setRemoveAfterPick] = useState(false);

  useEffect(() => {
    recordRecentTool('random-name-picker');
  }, []);

  const pick = () => {
    const names = input.split('\n').map((s) => s.trim()).filter(Boolean);
    if (names.length === 0) return;
    const idx = Math.floor(Math.random() * names.length);
    const chosen = names[idx];
    setWinner(chosen);
    if (removeAfterPick) {
      names.splice(idx, 1);
      setInput(names.join('\n'));
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="names-in" className="block text-sm font-semibold mb-1.5">Enter one name per line</label>
        <textarea id="names-in" rows={7} value={input} onChange={(e) => setInput(e.target.value)} className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 text-sm" />
      </div>

      <label className="inline-flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" checked={removeAfterPick} onChange={(e) => setRemoveAfterPick(e.target.checked)} className="accent-emerald-600" />
        Remove winner from list after picking
      </label>

      <button type="button" onClick={pick} className="inline-flex items-center justify-center gap-2 min-h-[48px] w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
        <Shuffle className="w-5 h-5" /> Pick Random Name
      </button>

      {winner && (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 p-6 text-center">
          <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">Winner</div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2">{winner}</div>
        </div>
      )}
    </div>
  );
}
