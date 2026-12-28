import { useEffect, useState } from 'react';
import { recordRecentTool } from '../../lib/storage';

const SAMPLE = `# Hello Safari Toolkit\n\nWrite **Markdown** on the left and see the **sanitised** HTML preview on the right.\n\n- Fast & free\n- Runs in your browser\n- Protected by DOMPurify\n`;

export default function MarkdownPreviewer() {
  const [md, setMd] = useState(SAMPLE);
  const [html, setHtml] = useState('');

  useEffect(() => {
    recordRecentTool('markdown-previewer');
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([import('marked'), import('dompurify')]).then(([{ marked }, DOMPurifyMod]) => {
      if (cancelled) return;
      const DOMPurify = DOMPurifyMod.default;
      const raw = marked.parse(md, { async: false }) as string;
      setHtml(DOMPurify.sanitize(raw));
    });
    return () => {
      cancelled = true;
    };
  }, [md]);

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div>
        <label htmlFor="md-in" className="block text-sm font-semibold mb-1.5">Markdown</label>
        <textarea id="md-in" rows={14} value={md} onChange={(e) => setMd(e.target.value)} className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 font-mono text-sm" />
      </div>
      <div>
        <div className="text-sm font-semibold mb-1.5">Preview (sanitised)</div>
        <div
          className="prose prose-slate dark:prose-invert max-w-none min-h-[320px] rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-5 text-sm leading-relaxed space-y-2"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </div>
  );
}
