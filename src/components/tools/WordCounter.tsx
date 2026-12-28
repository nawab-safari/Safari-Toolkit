import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ClipboardPaste,
  Copy,
  Download,
  Loader2,
  RotateCcw,
  Upload,
  AlertCircle,
} from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_EXTENSIONS = ['.txt', '.md', '.csv', '.text'];

export default function WordCounter() {
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    recordRecentTool('word-counter');
  }, []);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const characters = text.length;
    const charactersNoSpaces = text.replace(/\s/g, '').length;
    const sentences = trimmed
      ? trimmed.split(/[.!?]+/).filter((part) => part.trim().length > 0).length
      : 0;
    const paragraphs = trimmed
      ? trimmed.split(/\n+/).filter((part) => part.trim().length > 0).length
      : 0;
    const readingTimeMinutes = words === 0 ? 0 : Math.max(1, Math.ceil(words / 200));

    return {
      words,
      characters,
      charactersNoSpaces,
      sentences,
      paragraphs,
      readingTimeMinutes,
    };
  }, [text]);

  const readFile = async (file: File) => {
    setError(null);
    setStatusMessage(null);

    const lowerName = file.name.toLowerCase();
    const hasAllowedExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
    if (!hasAllowedExt && !file.type.startsWith('text/')) {
      setError('Please choose a plain text file (.txt, .md, or .csv).');
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setError('This file is too large. Please use a file smaller than 2 MB.');
      return;
    }

    setIsLoading(true);
    try {
      const content = await file.text();
      setText(content);
      setStatusMessage(`Loaded "${file.name}".`);
    } catch {
      setError('We could not read that file. Please try copying and pasting the text instead.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) void readFile(file);
  };

  const handlePaste = async () => {
    setError(null);
    setStatusMessage(null);
    setIsLoading(true);
    try {
      const clipboardText = await navigator.clipboard.readText();
      if (!clipboardText) {
        setError('Your clipboard is empty. Copy some text first, then tap Paste.');
        return;
      }
      setText(clipboardText);
      setStatusMessage('Pasted from clipboard.');
    } catch {
      setError('Your browser blocked automatic paste. Tap inside the text box and press Ctrl+V (or Cmd+V).');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!text) return;
    setError(null);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setStatusMessage('Text copied to clipboard.');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Could not copy automatically. Please select the text and copy it manually.');
    }
  };

  const handleDownload = () => {
    if (!text) return;
    setError(null);
    const summary = [
      `Words: ${stats.words}`,
      `Letters & symbols: ${stats.characters}`,
      `Without spaces: ${stats.charactersNoSpaces}`,
      `Sentences: ${stats.sentences}`,
      `Paragraphs: ${stats.paragraphs}`,
      `Reading time: ${stats.readingTimeMinutes === 0 ? '0 min' : `${stats.readingTimeMinutes} min`}`,
      '',
      '--- Text ---',
      text,
    ].join('\n');

    const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'word-count-report.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatusMessage('Downloaded word-count-report.txt.');
  };

  const handleReset = () => {
    setText('');
    setError(null);
    setStatusMessage('Cleared.');
    setCopied(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3" aria-live="polite">
        <StatCard label="Words" value={stats.words} />
        <StatCard label="Letters" value={stats.characters} />
        <StatCard label="No spaces" value={stats.charactersNoSpaces} />
        <StatCard label="Sentences" value={stats.sentences} />
        <StatCard label="Paragraphs" value={stats.paragraphs} />
        <StatCard
          label="Read time"
          value={stats.readingTimeMinutes === 0 ? '0 min' : `${stats.readingTimeMinutes} min`}
        />
      </div>

      {/* Drag & Drop / Paste Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-2xl border-2 border-dashed p-4 sm:p-5 transition ${
          isDragging
            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50'
            : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-emerald-700 dark:text-emerald-400 shrink-0">
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="w-5 h-5" aria-hidden="true" />
              )}
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {isLoading ? 'Loading your text...' : 'Drop a text file here, or paste'}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Supports .txt, .md, and .csv files up to 2 MB.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,.csv,.text,text/plain"
              className="sr-only"
              id="word-counter-file"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void readFile(file);
              }}
            />
            <label
              htmlFor="word-counter-file"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition"
            >
              Choose file
            </label>
            <button
              type="button"
              onClick={() => void handlePaste()}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition"
            >
              <ClipboardPaste className="w-4 h-4" aria-hidden="true" />
              Paste
            </button>
          </div>
        </div>
      </div>

      {/* Error / Status Messages */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/60 px-4 py-3 text-sm text-red-800 dark:text-red-200"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {!error && statusMessage && (
        <p role="status" className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
          {statusMessage}
        </p>
      )}

      {/* Textarea */}
      <div>
        <label
          htmlFor="word-counter-input"
          className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2"
        >
          Your text
        </label>
        <textarea
          id="word-counter-input"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError(null);
            if (statusMessage) setStatusMessage(null);
          }}
          placeholder="Start typing here, or paste your text..."
          rows={9}
          className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400 resize-y"
        />
      </div>

      {/* Large Mobile-Friendly Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => void handleCopy()}
          disabled={!text}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-base font-semibold disabled:opacity-45 disabled:cursor-not-allowed transition"
        >
          {copied ? (
            <Check className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Copy className="w-5 h-5" aria-hidden="true" />
          )}
          {copied ? 'Copied!' : 'Copy'}
        </button>

        <button
          type="button"
          onClick={handleDownload}
          disabled={!text}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 text-base font-semibold disabled:opacity-45 disabled:cursor-not-allowed transition"
        >
          <Download className="w-5 h-5" aria-hidden="true" />
          Download
        </button>

        <button
          type="button"
          onClick={handleReset}
          disabled={!text && !error}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-red-50 hover:text-red-700 hover:border-red-200 dark:hover:bg-red-950/50 dark:hover:text-red-300 dark:hover:border-red-800 text-base font-semibold disabled:opacity-45 disabled:cursor-not-allowed transition"
        >
          <RotateCcw className="w-5 h-5" aria-hidden="true" />
          Reset
        </button>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-3.5 text-center">
      <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tabular-nums">
        {value}
      </div>
      <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mt-0.5">{label}</div>
    </div>
  );
}
