import { useEffect, useState } from 'react';
import { Check, ClipboardPaste, Copy, Download, RotateCcw } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

export default function CaseConverter() {
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    recordRecentTool('case-converter');
  }, []);

  const toWords = (input: string) =>
    input
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/[_\-]+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);

  const transform = (mode: string) => {
    if (!text) return;
    switch (mode) {
      case 'upper':
        setText(text.toUpperCase());
        break;
      case 'lower':
        setText(text.toLowerCase());
        break;
      case 'title':
        setText(text.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()));
        break;
      case 'sentence':
        setText(
          text
            .toLowerCase()
            .replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase())
        );
        break;
      case 'camel': {
        const words = toWords(text).map((w) => w.toLowerCase());
        setText(words.map((w, i) => (i === 0 ? w : w[0].toUpperCase() + w.slice(1))).join(''));
        break;
      }
      case 'snake':
        setText(toWords(text).map((w) => w.toLowerCase()).join('_'));
        break;
      case 'kebab':
        setText(toWords(text).map((w) => w.toLowerCase()).join('-'));
        break;
    }
  };

  const handlePaste = async () => {
    try {
      const value = await navigator.clipboard.readText();
      if (value) setText(value);
    } catch {
      // Clipboard blocked
    }
  };

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleDownload = () => {
    if (!text) return;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'converted-text.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const buttons = [
    { id: 'upper', label: 'UPPERCASE' },
    { id: 'lower', label: 'lowercase' },
    { id: 'title', label: 'Title Case' },
    { id: 'sentence', label: 'Sentence case' },
    { id: 'camel', label: 'camelCase' },
    { id: 'snake', label: 'snake_case' },
    { id: 'kebab', label: 'kebab-case' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor="case-input" className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          Your text
        </label>
        <button
          type="button"
          onClick={() => void handlePaste()}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <ClipboardPaste className="w-4 h-4" />
          Paste
        </button>
      </div>

      <textarea
        id="case-input"
        rows={8}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type or paste your text here..."
        className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-600"
      />

      <div className="flex flex-wrap gap-2">
        {buttons.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => transform(b.id)}
            disabled={!text}
            className="min-h-[44px] px-4 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-emerald-500 text-sm font-semibold text-slate-900 dark:text-slate-100 disabled:opacity-45 transition"
          >
            {b.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => void handleCopy()}
          disabled={!text}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-45 transition"
        >
          {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!text}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold disabled:opacity-45 transition"
        >
          <Download className="w-5 h-5" />
          Download
        </button>
        <button
          type="button"
          onClick={() => setText('')}
          disabled={!text}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/50 font-semibold disabled:opacity-45 transition"
        >
          <RotateCcw className="w-5 h-5" />
          Reset
        </button>
      </div>
    </div>
  );
}
