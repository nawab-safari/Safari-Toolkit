import { useEffect, useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

const COLORS = [
  { name: 'Black', hex: '#000000' },
  { name: 'White', hex: '#ffffff' },
  { name: 'Red', hex: '#ff0000' },
  { name: 'Green', hex: '#00ff00' },
  { name: 'Blue', hex: '#0000ff' },
];

export default function DeadPixelTest() {
  const [index, setIndex] = useState<number | null>(null);

  useEffect(() => {
    recordRecentTool('dead-pixel-test');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIndex(null);
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const start = (i = 0) => {
    setIndex(i);
    document.documentElement.requestFullscreen?.().catch(() => {});
  };

  const next = () => {
    if (index === null) return;
    if (index + 1 < COLORS.length) {
      setIndex(index + 1);
    } else {
      setIndex(null);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    }
  };

  if (index !== null) {
    return (
      <div
        onClick={next}
        style={{ backgroundColor: COLORS[index].hex }}
        className="fixed inset-0 z-[9999] cursor-pointer flex items-end justify-center p-6 select-none"
      >
        <span className="px-4 py-2 rounded-full bg-black/50 text-white text-xs font-semibold">
          {COLORS[index].name} — Click anywhere for next colour (Esc to exit)
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Cycles fullscreen through Black, White, Red, Green, and Blue so you can spot dead or stuck pixels. Click anywhere to advance or press Esc to exit.
      </p>
      <div className="grid grid-cols-5 gap-2">
        {COLORS.map((c, i) => (
          <button
            key={c.name}
            type="button"
            onClick={() => start(i)}
            style={{ backgroundColor: c.hex }}
            className="h-14 rounded-xl border border-slate-300 dark:border-slate-700"
            title={c.name}
            aria-label={`Test ${c.name}`}
          />
        ))}
      </div>
      <button type="button" onClick={() => start(0)} className="inline-flex items-center justify-center gap-2 min-h-[48px] w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
        <Maximize2 className="w-5 h-5" /> Start Fullscreen Test
      </button>
    </div>
  );
}
