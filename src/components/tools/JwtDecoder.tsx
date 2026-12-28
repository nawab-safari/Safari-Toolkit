import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, Download, RotateCcw } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

function decodeBase64Url(segment: string): string {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export default function JwtDecoder() {
  const [token, setToken] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    recordRecentTool('jwt-decoder');
  }, []);

  const decoded = useMemo(() => {
    const trimmed = token.trim();
    if (!trimmed) return { header: '', payload: '', expInfo: null as string | null, error: null as string | null };

    const parts = trimmed.split('.');
    if (parts.length !== 3) {
      return {
        header: '',
        payload: '',
        expInfo: null,
        error: 'A JWT token must have 3 parts separated by dots (header.payload.signature).',
      };
    }

    try {
      const headerObj = JSON.parse(decodeBase64Url(parts[0]));
      const payloadObj = JSON.parse(decodeBase64Url(parts[1]));

      let expInfo: string | null = null;
      if (typeof payloadObj.exp === 'number') {
        const expDate = new Date(payloadObj.exp * 1000);
        const expired = expDate.getTime() < Date.now();
        expInfo = expired
          ? `Expired on ${expDate.toLocaleString()}`
          : `Valid until ${expDate.toLocaleString()}`;
      }

      return {
        header: JSON.stringify(headerObj, null, 2),
        payload: JSON.stringify(payloadObj, null, 2),
        expInfo,
        error: null,
      };
    } catch {
      return {
        header: '',
        payload: '',
        expInfo: null,
        error: 'Could not decode this token. Please make sure it is a valid JWT.',
      };
    }
  }, [token]);

  const combinedOutput = decoded.payload
    ? `HEADER:\n${decoded.header}\n\nPAYLOAD:\n${decoded.payload}`
    : '';

  const handleCopy = async () => {
    if (!combinedOutput) return;
    try {
      await navigator.clipboard.writeText(combinedOutput);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleDownload = () => {
    if (!combinedOutput) return;
    const blob = new Blob([combinedOutput], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'jwt-decoded.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="jwt-input" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
          Paste JWT token
        </label>
        <textarea
          id="jwt-input"
          rows={4}
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
          className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 font-mono text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-600"
        />
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
          Note: Decoding happens in your browser only. This tool does not verify the token signature.
        </p>
      </div>

      {decoded.error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/60 px-4 py-3 text-sm text-red-800 dark:text-red-200">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{decoded.error}</span>
        </div>
      )}

      {decoded.expInfo && (
        <p className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-200">
          {decoded.expInfo}
        </p>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">Header</h3>
          <pre className="min-h-[160px] rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs text-slate-900 dark:text-slate-100 overflow-x-auto">
            {decoded.header || '—'}
          </pre>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">Payload</h3>
          <pre className="min-h-[160px] rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-xs text-slate-900 dark:text-slate-100 overflow-x-auto">
            {decoded.payload || '—'}
          </pre>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => void handleCopy()}
          disabled={!combinedOutput}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-45 transition"
        >
          {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!combinedOutput}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold disabled:opacity-45 transition"
        >
          <Download className="w-5 h-5" />
          Download
        </button>
        <button
          type="button"
          onClick={() => setToken('')}
          disabled={!token}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/50 font-semibold disabled:opacity-45 transition"
        >
          <RotateCcw className="w-5 h-5" />
          Reset
        </button>
      </div>
    </div>
  );
}
