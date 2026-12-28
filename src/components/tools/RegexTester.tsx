import { useEffect, useState } from 'react';
import { AlertCircle, Loader2, Play, RotateCcw } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

const WORKER_CODE = `
self.onmessage = function(e) {
  const { pattern, flags, text } = e.data;
  try {
    const re = new RegExp(pattern, flags);
    const matches = [];
    if (flags.includes('g')) {
      let m;
      let guard = 0;
      while ((m = re.exec(text)) !== null && guard < 200) {
        matches.push({ match: m[0], index: m.index, groups: m.slice(1) });
        if (m[0].length === 0) re.lastIndex++;
        guard++;
      }
    } else {
      const m = re.exec(text);
      if (m) matches.push({ match: m[0], index: m.index, groups: m.slice(1) });
    }
    self.postMessage({ ok: true, matches });
  } catch (err) {
    self.postMessage({ ok: false, error: err && err.message ? err.message : 'Invalid regex' });
  }
};
`;

interface MatchItem {
  match: string;
  index: number;
  groups: string[];
}

export default function RegexTester() {
  const [pattern, setPattern] = useState('\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Z|a-z]{2,}\\b');
  const [flags, setFlags] = useState('g');
  const [text, setText] = useState('Contact us at hello@safaritoolkit.com or support@example.org.');
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    recordRecentTool('regex-tester');
  }, []);

  const run = () => {
    setRunning(true);
    setError(null);
    setMatches([]);

    const blob = new Blob([WORKER_CODE], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);

    const timer = window.setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(url);
      setError('Regex timed out after 1.5 seconds (possible catastrophic backtracking).');
      setRunning(false);
    }, 1500);

    worker.onmessage = (e) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      if (e.data.ok) {
        setMatches(e.data.matches);
      } else {
        setError(e.data.error);
      }
      setRunning(false);
    };

    worker.postMessage({ pattern, flags, text });
  };

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-4 gap-3">
        <div className="sm:col-span-3">
          <label htmlFor="rx-pat" className="block text-sm font-semibold mb-1.5">Pattern</label>
          <input id="rx-pat" type="text" value={pattern} onChange={(e) => setPattern(e.target.value)} className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 font-mono text-sm" />
        </div>
        <div>
          <label htmlFor="rx-flags" className="block text-sm font-semibold mb-1.5">Flags</label>
          <input id="rx-flags" type="text" value={flags} onChange={(e) => setFlags(e.target.value)} placeholder="gim" className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 font-mono text-sm" />
        </div>
      </div>

      <div>
        <label htmlFor="rx-text" className="block text-sm font-semibold mb-1.5">Test text</label>
        <textarea id="rx-text" rows={5} value={text} onChange={(e) => setText(e.target.value)} className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 font-mono text-sm" />
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <button type="button" disabled={running} onClick={run} className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-45">
          {running ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5" />} Test regex (Web Worker)
        </button>
        <button type="button" onClick={() => { setPattern(''); setText(''); setMatches([]); setError(null); }} className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 font-semibold">
          <RotateCcw className="w-5 h-5" /> Reset
        </button>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"><AlertCircle className="w-5 h-5 shrink-0" /><span>{error}</span></div>
      )}

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2">
        <p className="text-sm font-bold">{matches.length} {matches.length === 1 ? 'match' : 'matches'}</p>
        {matches.length > 0 && (
          <ul className="space-y-1.5 font-mono text-xs">
            {matches.map((m, i) => (
              <li key={i} className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2">
                <span className="text-emerald-700 dark:text-emerald-400 font-bold">&ldquo;{m.match}&rdquo;</span> at index {m.index}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
