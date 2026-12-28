import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

interface DiffRow {
  lineNumber: number;
  left: string;
  right: string;
  status: 'same' | 'changed' | 'added' | 'removed';
}

export default function TextCompare() {
  const [leftText, setLeftText] = useState('');
  const [rightText, setRightText] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    recordRecentTool('text-compare');
  }, []);

  const diff = useMemo<DiffRow[]>(() => {
    if (!leftText && !rightText) return [];
    const leftLines = leftText.split(/\r?\n/);
    const rightLines = rightText.split(/\r?\n/);
    const maxLen = Math.max(leftLines.length, rightLines.length);
    const rows: DiffRow[] = [];

    for (let i = 0; i < maxLen; i++) {
      const hasLeft = i < leftLines.length;
      const hasRight = i < rightLines.length;
      const left = leftLines[i] ?? '';
      const right = rightLines[i] ?? '';

      let status: DiffRow['status'] = 'same';
      if (hasLeft && !hasRight) status = 'removed';
      else if (!hasLeft && hasRight) status = 'added';
      else if (left !== right) status = 'changed';

      rows.push({ lineNumber: i + 1, left, right, status });
    }
    return rows;
  }, [leftText, rightText]);

  const diffSummary = diff
    .filter((row) => row.status !== 'same')
    .map((row) => {
      if (row.status === 'removed') return `- Line ${row.lineNumber}: ${row.left}`;
      if (row.status === 'added') return `+ Line ${row.lineNumber}: ${row.right}`;
      return `~ Line ${row.lineNumber}:\n  - ${row.left}\n  + ${row.right}`;
    })
    .join('\n');

  const changedCount = diff.filter((row) => row.status !== 'same').length;

  const handleCopy = async () => {
    if (!diffSummary) return;
    try {
      await navigator.clipboard.writeText(diffSummary);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleDownload = () => {
    if (!diffSummary) return;
    const blob = new Blob([diffSummary], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'text-diff.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="cmp-left" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
            Original text
          </label>
          <textarea
            id="cmp-left"
            rows={7}
            value={leftText}
            onChange={(e) => setLeftText(e.target.value)}
            placeholder="Paste the first version here..."
            className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-600"
          />
        </div>
        <div>
          <label htmlFor="cmp-right" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
            Updated text
          </label>
          <textarea
            id="cmp-right"
            rows={7}
            value={rightText}
            onChange={(e) => setRightText(e.target.value)}
            placeholder="Paste the second version here..."
            className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-600"
          />
        </div>
      </div>

      {diff.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            {changedCount === 0
              ? 'Both texts are identical.'
              : `${changedCount} ${changedCount === 1 ? 'line differs' : 'lines differ'}.`}
          </p>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-x-auto bg-white dark:bg-slate-950">
            <table className="w-full text-sm font-mono">
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {diff.map((row) => (
                  <tr
                    key={row.lineNumber}
                    className={
                      row.status === 'added'
                        ? 'bg-emerald-50 dark:bg-emerald-950/50'
                        : row.status === 'removed'
                        ? 'bg-red-50 dark:bg-red-950/50'
                        : row.status === 'changed'
                        ? 'bg-amber-50 dark:bg-amber-950/40'
                        : ''
                    }
                  >
                    <td className="px-3 py-2 text-slate-500 select-none w-10 text-right">{row.lineNumber}</td>
                    <td className="px-3 py-2 whitespace-pre-wrap break-all w-1/2 text-slate-800 dark:text-slate-200">
                      {row.left || <span className="text-slate-400 italic">(empty)</span>}
                    </td>
                    <td className="px-3 py-2 whitespace-pre-wrap break-all w-1/2 text-slate-800 dark:text-slate-200 border-l border-slate-200 dark:border-slate-800">
                      {row.right || <span className="text-slate-400 italic">(empty)</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => void handleCopy()}
          disabled={!diffSummary}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-45 transition"
        >
          {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
          {copied ? 'Copied!' : 'Copy differences'}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!diffSummary}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold disabled:opacity-45 transition"
        >
          <Download className="w-5 h-5" />
          Download diff
        </button>
        <button
          type="button"
          onClick={() => {
            setLeftText('');
            setRightText('');
          }}
          disabled={!leftText && !rightText}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/50 font-semibold disabled:opacity-45 transition"
        >
          <RotateCcw className="w-5 h-5" />
          Reset
        </button>
      </div>
    </div>
  );
}
