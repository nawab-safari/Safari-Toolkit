import { useEffect, useState } from 'react';
import { Check, Copy, Download, RefreshCw } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';
import { downloadBlob } from '../../lib/files';

export default function UuidGenerator() {
  const [count, setCount] = useState(5);
  const [uuids, setUuids] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const generate = (n = count) => {
    const out: string[] = [];
    for (let i = 0; i < n; i++) out.push(crypto.randomUUID());
    setUuids(out);
    setCopied(false);
  };

  useEffect(() => {
    recordRecentTool('uuid-generator');
    generate(5);
  }, []);

  const text = uuids.join('\n');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="uuid-n" className="block text-sm font-semibold mb-1.5">How many UUIDs</label>
          <input id="uuid-n" type="number" min={1} max={100} value={count} onChange={(e) => setCount(Math.min(100, Math.max(1, Number(e.target.value))))} className="w-32 min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
        </div>
        <button type="button" onClick={() => generate(count)} className="inline-flex items-center gap-2 min-h-[48px] px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
          <RefreshCw className="w-5 h-5" /> Generate
        </button>
      </div>

      <textarea readOnly rows={8} value={text} className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-sm" />

      <div className="grid sm:grid-cols-2 gap-3">
        <button type="button" disabled={!text} onClick={async () => { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1800); }} className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl bg-emerald-600 text-white font-semibold">
          {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />} {copied ? 'Copied!' : 'Copy all'}
        </button>
        <button type="button" disabled={!text} onClick={() => downloadBlob(new Blob([text], { type: 'text/plain' }), 'uuids.txt')} className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 font-semibold">
          <Download className="w-5 h-5" /> Download .txt
        </button>
      </div>
    </div>
  );
}
