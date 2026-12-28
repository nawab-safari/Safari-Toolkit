import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

export default function CssGradientGenerator() {
  const [colorA, setColorA] = useState('#10b981');
  const [colorB, setColorB] = useState('#0ea5e9');
  const [angle, setAngle] = useState(135);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    recordRecentTool('css-gradient-generator');
  }, []);

  const css = `background: linear-gradient(${angle}deg, ${colorA}, ${colorB});`;

  return (
    <div className="space-y-5">
      <div
        className="w-full h-56 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-inner"
        style={{ background: `linear-gradient(${angle}deg, ${colorA}, ${colorB})` }}
      />

      <div className="grid sm:grid-cols-3 gap-4">
        <label className="block text-sm font-semibold">
          Start colour
          <input type="color" value={colorA} onChange={(e) => setColorA(e.target.value)} className="mt-1.5 block w-full h-11 rounded-lg border border-slate-200 dark:border-slate-700" />
        </label>
        <label className="block text-sm font-semibold">
          End colour
          <input type="color" value={colorB} onChange={(e) => setColorB(e.target.value)} className="mt-1.5 block w-full h-11 rounded-lg border border-slate-200 dark:border-slate-700" />
        </label>
        <label className="block text-sm font-semibold">
          Angle: {angle}°
          <input type="range" min={0} max={360} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="mt-3 block w-full accent-emerald-600" />
        </label>
      </div>

      <div className="rounded-xl bg-slate-900 text-emerald-300 font-mono text-sm p-4">{css}</div>

      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(css);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        }}
        className="inline-flex items-center justify-center gap-2 min-h-[48px] w-full rounded-xl bg-emerald-600 text-white font-semibold"
      >
        {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />} {copied ? 'Copied CSS!' : 'Copy CSS'}
      </button>
    </div>
  );
}
