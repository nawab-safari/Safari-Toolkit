import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, Loader2, RotateCcw, Upload } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';
import { downloadBlob, formatBytes } from '../../lib/files';

export default function VideoTrimmer() {
  const [file, setFile] = useState<File | null>(null);
  const [duration, setDuration] = useState(0);
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(5);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    recordRecentTool('video-trimmer');
  }, []);

  const handleFile = async (next: File) => {
    if (!next.type.startsWith('video/')) {
      setError('Please choose a video file.');
      return;
    }
    setFile(next);
    setResultBlob(null);
    setError(null);
    const url = URL.createObjectURL(next);
    try {
      const video = document.createElement('video');
      video.src = url;
      await new Promise<void>((res, rej) => {
        video.onloadedmetadata = () => res();
        video.onerror = () => rej(new Error('load'));
      });
      const dur = Math.floor(video.duration || 0);
      setDuration(dur);
      setStartSec(0);
      setEndSec(Math.min(5, dur || 5));
    } catch {
      setError('Could not read video duration.');
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const handleTrim = async () => {
    if (!file) return;
    if (endSec <= startSec) {
      setError('End time must be greater than start time.');
      return;
    }
    if (typeof MediaRecorder === 'undefined') {
      setError('Your browser does not support MediaRecorder trimming.');
      return;
    }
    setIsLoading(true);
    setResultBlob(null);
    setError(null);

    const url = URL.createObjectURL(file);
    try {
      const video = document.createElement('video');
      video.src = url;
      video.muted = true;
      await new Promise<void>((res) => {
        video.onloadedmetadata = () => res();
      });
      video.currentTime = startSec;
      await new Promise<void>((res) => {
        video.onseeked = () => res();
      });

      const stream = (video as HTMLVideoElement & { captureStream?: () => MediaStream }).captureStream?.();
      if (!stream) throw new Error('no-stream');

      const recorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp8') ? 'video/webm;codecs=vp8' : 'video/webm',
      });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      const done = new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' }));
      });
      recorder.start();
      await video.play();
      const timer = setTimeout(() => {
        video.pause();
        recorder.stop();
      }, (endSec - startSec) * 1000);
      video.onended = () => {
        clearTimeout(timer);
        if (recorder.state !== 'inactive') recorder.stop();
      };
      setResultBlob(await done);
    } catch {
      setError('Could not trim this video in your browser.');
    } finally {
      URL.revokeObjectURL(url);
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-6 text-center">
        <input
          ref={fileInputRef}
          id="vt-input"
          type="file"
          accept="video/*"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleFile(f);
          }}
        />
        <label htmlFor="vt-input" className="cursor-pointer inline-flex flex-col items-center gap-2">
          <Upload className="w-7 h-7 text-emerald-600" />
          <span className="font-bold text-slate-900 dark:text-white">
            {file ? `${file.name} (${duration}s)` : 'Choose a video to trim'}
          </span>
        </label>
      </div>

      {file && (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="vt-start" className="block text-sm font-semibold mb-1">Start (seconds)</label>
            <input id="vt-start" type="number" min={0} max={duration} value={startSec} onChange={(e) => setStartSec(Number(e.target.value))} className="w-full min-h-[46px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
          </div>
          <div>
            <label htmlFor="vt-end" className="block text-sm font-semibold mb-1">End (seconds)</label>
            <input id="vt-end" type="number" min={1} max={duration} value={endSec} onChange={(e) => setEndSec(Number(e.target.value))} className="w-full min-h-[46px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => void handleTrim()}
        disabled={!file || isLoading}
        className="w-full min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-45"
      >
        {isLoading ? (
          <span className="inline-flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Trimming clip...</span>
        ) : (
          'Trim video'
        )}
      </button>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {resultBlob && (
        <p role="status" className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-4 py-3 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
          Trimmed clip ready ({formatBytes(resultBlob.size)}).
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => resultBlob && downloadBlob(resultBlob, 'trimmed.webm')}
          disabled={!resultBlob}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-45"
        >
          <Download className="w-5 h-5" /> Download WebM
        </button>
        <button
          type="button"
          onClick={() => {
            setFile(null);
            setResultBlob(null);
            setError(null);
            if (fileInputRef.current) fileInputRef.current.value = '';
          }}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 font-semibold"
        >
          <RotateCcw className="w-5 h-5" /> Reset
        </button>
      </div>
    </div>
  );
}
