import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, Loader2, RotateCcw, Upload } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';
import { downloadBlob } from '../../lib/files';

export default function VideoToGif() {
  const [file, setFile] = useState<File | null>(null);
  const [frames, setFrames] = useState<Array<{ blob: Blob; url: string; time: number }>>([]);
  const [frameCount, setFrameCount] = useState(6);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    recordRecentTool('video-to-gif');
    return () => frames.forEach((f) => URL.revokeObjectURL(f.url));
  }, []);

  const captureFrames = async () => {
    if (!file) return;
    setIsLoading(true);
    setError(null);
    frames.forEach((f) => URL.revokeObjectURL(f.url));
    setFrames([]);
    const url = URL.createObjectURL(file);

    try {
      const video = document.createElement('video');
      video.src = url;
      video.muted = true;
      await new Promise<void>((res, rej) => {
        video.onloadedmetadata = () => res();
        video.onerror = () => rej(new Error('load'));
      });

      const canvas = document.createElement('canvas');
      canvas.width = Math.min(640, video.videoWidth || 640);
      canvas.height = Math.round(canvas.width * ((video.videoHeight || 360) / (video.videoWidth || 640)));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('no-ctx');

      const out: Array<{ blob: Blob; url: string; time: number }> = [];
      const dur = video.duration || 1;
      for (let i = 0; i < frameCount; i++) {
        const t = (dur / Math.max(1, frameCount)) * i;
        await new Promise<void>((res) => {
          video.currentTime = t;
          video.onseeked = () => res();
        });
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('fail'))), 'image/png');
        });
        out.push({ blob, url: URL.createObjectURL(blob), time: t });
      }
      setFrames(out);
    } catch {
      setError('Could not read frames from this video.');
    } finally {
      URL.revokeObjectURL(url);
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <p className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
        Browser-only note: Captures evenly spaced PNG frames locally with zero uploads. Full animated GIF encoding requires FFmpeg/gif.js.
      </p>

      <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-6 text-center">
        <input
          ref={fileInputRef}
          id="v2g-input"
          type="file"
          accept="video/*"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) {
              setFile(f);
              setError(null);
            }
          }}
        />
        <label htmlFor="v2g-input" className="cursor-pointer inline-flex flex-col items-center gap-2">
          <Upload className="w-7 h-7 text-emerald-600" />
          <span className="font-bold text-slate-900 dark:text-white">{file ? file.name : 'Choose a short video clip'}</span>
        </label>
      </div>

      <div>
        <div className="flex justify-between text-sm font-semibold mb-1">
          <label htmlFor="v2g-count">Number of frames</label>
          <span>{frameCount}</span>
        </div>
        <input id="v2g-count" type="range" min={2} max={12} value={frameCount} onChange={(e) => setFrameCount(Number(e.target.value))} className="w-full accent-emerald-600" />
      </div>

      <button
        type="button"
        onClick={() => void captureFrames()}
        disabled={!file || isLoading}
        className="w-full min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-45"
      >
        {isLoading ? (
          <span className="inline-flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Capturing frames...</span>
        ) : (
          'Capture frames'
        )}
      </button>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {frames.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {frames.map((f, i) => (
            <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-800 p-2 space-y-2">
              <img src={f.url} alt={`Frame ${i + 1}`} className="w-full rounded-lg" />
              <button
                type="button"
                onClick={() => downloadBlob(f.blob, `frame-${i + 1}.png`)}
                className="w-full inline-flex items-center justify-center gap-1 min-h-[36px] rounded-lg bg-emerald-600 text-white text-xs font-bold"
              >
                <Download className="w-3.5 h-3.5" /> {f.time.toFixed(1)}s
              </button>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          frames.forEach((f) => URL.revokeObjectURL(f.url));
          setFrames([]);
          setFile(null);
          setError(null);
          if (fileInputRef.current) fileInputRef.current.value = '';
        }}
        className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-200 dark:border-slate-700 font-semibold"
      >
        <RotateCcw className="w-5 h-5" /> Reset
      </button>
    </div>
  );
}
