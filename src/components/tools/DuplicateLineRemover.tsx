import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

export default function DuplicateLineRemover() {
  const [input, setInput] = useState('');
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [trimLines, setTrimLines] = useState(true);
  const [removeEmpty, setRemoveEmpty] = useState(true);
  const [sortLines, setSortLines] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    recordRecentTool('duplicate-line-remover');
  }, []);

  const result = useMemo(() => {
    if (!input) return { text: '', originalCount: 0, uniqueCount: 0, removedCount: 0 };
    const lines = input.split(/\r?\n/);
    const seen = new Set<string>();
    const unique: string[] = [];

    for (const rawLine of lines) {
      const line = trimLines ? rawLine.trim() : rawLine;
      if (removeEmpty && line === '') continue;
      const key = ignoreCase ? line.toLowerCase() : line;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(line);
      }
    }

    if (sortLines) {
      unique.sort((a, b) => a.localeCompare(b));
    }

    return {
      text: unique.join('\n'),
      originalCount: lines.length,
      uniqueCount: unique.length,
      removedCount: lines.length - unique.length,
    };
  }, [input, ignoreCase, trimLines, removeEmpty, sortLines]);

  const handleCopy = async () => {
    if (!result.text) return;
    try {
      await navigator.clipboard.writeText(result.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleDownload = () => {
    if (!result.text) return;
    const blob = new Blob([result.text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'unique-lines.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-4 text-sm font-medium text-slate-800 dark:text-slate-200">
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={ignoreCase} onChange={(e) => setIgnoreCase(e.target.checked)} className="w-5 h-5 accent-emerald-600" />
          Ignore UPPER/lower case
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={trimLines} onChange={(e) => setTrimLines(e.target.checked)} className="w-5 h-5 accent-emerald-600" />
          Trim spaces
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={removeEmpty} onChange={(e) => setRemoveEmpty(e.target.checked)} className="w-5 h-5 accent-emerald-600" />
          Remove empty lines
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={sortLines} onChange={(e) => setSortLines(e.target.checked)} className="w-5 h-5 accent-emerald-600" />
          Sort A–Z
        </label>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="dup-input" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
            Original list (one item per line)
          </label>
          <textarea
            id="dup-input"
            rows={8}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={'apple\nbanana\napple\norange'}
            className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-600"
          />
        </div>

        <div>
          <label htmlFor="dup-output" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
            Cleaned list ({result.uniqueCount} unique, {result.removedCount} removed)
          </label>
          <textarea
            id="dup-output"
            readOnly
            rows={8}
            value={result.text}
            placeholder="Unique lines will appear here..."
            className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 text-base text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => void handleCopy()}
          disabled={!result.text}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-45 transition"
        >
          {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!result.text}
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
