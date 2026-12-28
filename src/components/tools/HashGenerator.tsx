import { useEffect, useState } from 'react';
import { AlertCircle, Check, Copy, Download, RotateCcw } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

const ALGOS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const;

export default function HashGenerator() {
  const [input, setInput] = useState('');
  const [hashes, setHashes] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    recordRecentTool('hash-generator');
  }, []);

  useEffect(() => {
    if (!input) {
      setHashes({});
      setError(null);
      return;
    }

    if (!globalThis.crypto?.subtle) {
      setError('Secure hashing is not supported in this browser context (requires HTTPS or localhost).');
      return;
    }

    let cancelled = false;
    const data = new TextEncoder().encode(input);

    Promise.all(
      ALGOS.map(async (algo) => {
        const buf = await crypto.subtle.digest(algo, data);
        const hex = Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
        return [algo, hex] as const;
      })
    )
      .then((entries) => {
        if (!cancelled) {
          setHashes(Object.fromEntries(entries));
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) setError('Could not generate hashes for this input.');
      });

    return () => {
      cancelled = true;
    };
  }, [input]);

  const allText = ALGOS.filter((a) => hashes[a])
    .map((a) => `${a}: ${hashes[a]}`)
    .join('\n');

  const copyText = async (value: string, key: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setError('Could not copy automatically.');
    }
  };

  const handleDownload = () => {
    if (!allText) return;
    const blob = new Blob([allText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hashes.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="hash-input" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
          Text to hash
        </label>
        <textarea
          id="hash-input"
          rows={5}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type or paste text to generate SHA hashes..."
          className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-600"
        />
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/60 px-4 py-3 text-sm text-red-800 dark:text-red-200">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-3">
        {ALGOS.map((algo) => (
          <div key={algo} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-400">{algo}</span>
              <button
                type="button"
                disabled={!hashes[algo]}
                onClick={() => void copyText(hashes[algo] ?? '', algo)}
                className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline disabled:opacity-40"
              >
                {copiedKey === algo ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <p className="font-mono text-xs break-all text-slate-900 dark:text-slate-100">
              {hashes[algo] || '—'}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => void copyText(allText, 'all')}
          disabled={!allText}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-45 transition"
        >
          {copiedKey === 'all' ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
          {copiedKey === 'all' ? 'Copied!' : 'Copy all'}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!allText}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold disabled:opacity-45 transition"
        >
          <Download className="w-5 h-5" />
          Download
        </button>
        <button
          type="button"
          onClick={() => setInput('')}
          disabled={!input}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/50 font-semibold disabled:opacity-45 transition"
        >
          <RotateCcw className="w-5 h-5" />
          Reset
        </button>
      </div>
    </div>
  );
}
