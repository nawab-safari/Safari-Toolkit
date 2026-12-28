import { useEffect, useState } from 'react';
import { AlertCircle, Download, Loader2, RotateCcw } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';
import { downloadBlob } from '../../lib/files';

export default function WordToPdf() {
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    recordRecentTool('word-to-pdf');
  }, []);

  const handleGenerate = async () => {
    if (!text.trim()) {
      setError('Please type or paste some document text first.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const { PDFDocument, StandardFonts } = await import('pdf-lib');
      const pdf = await PDFDocument.create();
      const font = await pdf.embedFont(StandardFonts.Helvetica);
      const fontSize = 11;
      const lineHeight = 16;
      const margin = 50;
      let page = pdf.addPage();
      const { width, height } = page.getSize();
      const maxChars = Math.floor((width - margin * 2) / 6);
      let y = height - margin;

      if (title.trim()) {
        page.drawText(title.trim(), { x: margin, y, size: 16, font });
        y -= 28;
      }

      const paragraphs = text.split(/\r?\n/);
      for (const para of paragraphs) {
        const words = para.split(/\s+/);
        let line = '';
        for (const word of words) {
          if ((line + ' ' + word).trim().length > maxChars) {
            if (y < margin) {
              page = pdf.addPage();
              y = height - margin;
            }
            page.drawText(line.trim(), { x: margin, y, size: fontSize, font });
            y -= lineHeight;
            line = word;
          } else {
            line = `${line} ${word}`;
          }
        }
        if (y < margin) {
          page = pdf.addPage();
          y = height - margin;
        }
        page.drawText(line.trim(), { x: margin, y, size: fontSize, font });
        y -= lineHeight;
      }

      const bytes = await pdf.save();
      downloadBlob(new Blob([bytes], { type: 'application/pdf' }), `${(title.trim() || 'document').toLowerCase().replace(/\s+/g, '-')}.pdf`);
    } catch {
      setError('Could not generate the PDF. Avoid unsupported emojis or special symbols.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <p className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
        Browser-only note: Paste text from Word or Google Docs to create a clean text PDF locally. Complex Word styling and embedded images are not preserved.
      </p>

      <div>
        <label htmlFor="w2p-title" className="block text-sm font-semibold mb-1.5">Document title (optional)</label>
        <input
          id="w2p-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="My Document"
          className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4"
        />
      </div>

      <div>
        <label htmlFor="w2p-body" className="block text-sm font-semibold mb-1.5">Document text</label>
        <textarea
          id="w2p-body"
          rows={9}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your text here..."
          className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-4"
        />
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => void handleGenerate()}
          disabled={isLoading || !text.trim()}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-45"
        >
          {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
          {isLoading ? 'Creating PDF...' : 'Download PDF'}
        </button>
        <button
          type="button"
          onClick={() => {
            setTitle('');
            setText('');
            setError(null);
          }}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 font-semibold"
        >
          <RotateCcw className="w-5 h-5" /> Reset
        </button>
      </div>
    </div>
  );
}
