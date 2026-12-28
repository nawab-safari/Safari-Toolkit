import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, Loader2, RotateCcw, Upload } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';
import { downloadBlob, formatBytes } from '../../lib/files';

export default function VideoCompressor() {
  const [file, setFile] = useState<File | null>(null);
  const [bitrateKbps, setBitrateKbps] = useState(800);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    recordRecentTool('video-compressor');
  }, []);

  const handleCompress = async () => {
    if (!file) return;
    if (typeof MediaRecorder === 'undefined') {
      setError('Your browser does not support in-browser video recording/compression.');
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
      await new Promise<void>((res, rej) => {
        video.onloadedmetadata = () => res();
        video.onerror = () => rej(new Error('load'));
      });

      const stream = (video as HTMLVideoElement & { captureStream?: () => MediaStream }).captureStream?.();
      if (!stream) throw new Error('no-stream');

      const recorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp8') ? 'video/webm;codecs=vp8' : 'video/webm',
        videoBitsPerSecond: bitrateKbps * 1000,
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
      video.onended = () => recorder.stop();
      setResultBlob(await done);
    } catch {
      setError('Could not re-encode this video in your browser. Try a short MP4/WebM clip in Chrome or Edge.');
    } finally {
      URL.revokeObjectURL(url);
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <p className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
        Browser-only note: Re-encodes video in real time using MediaRecorder into WebM. Best for short clips; heavy H.264 compression requires server-side FFmpeg.
      </p>

      <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-6 text-center">
        <input
          ref={fileInputRef}
          id="vc-input"
          type="file"
          accept="video/*"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) {
              setFile(f);
              setResultBlob(null);
              setError(null);
            }
          }}
        />
        <label htmlFor="vc-input" className="cursor-pointer inline-flex flex-col items-center gap-2">
          <Upload className="w-7 h-7 text-emerald-600" />
          <span className="font-bold text-slate-900 dark:text-white">{file ? `${file.name} (${formatBytes(file.size)})` : 'Choose a video file'}</span>
        </label>
      </div>

      <div>
        <div className="flex justify-between text-sm font-semibold mb-1">
          <label htmlFor="vc-br">Target video bitrate</label>
          <span>{bitrateKbps} kbps</span>
        </div>
        <input id="vc-br" type="range" min={250} max={2500} step={50} value={bitrateKbps} onChange={(e) => setBitrateKbps(Number(e.target.value))} className="w-full accent-emerald-600" />
      </div>

      <button
        type="button"
        onClick={() => void handleCompress()}
        disabled={!file || isLoading}
        className="w-full min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-45"
      >
        {isLoading ? (
          <span className="inline-flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Compressing (plays in real time)...</span>
        ) : (
          'Compress video'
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
          Compressed WebM ready: {formatBytes(resultBlob.size)} (was {file ? formatBytes(file.size) : '—'}).
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => resultBlob && downloadBlob(resultBlob, 'compressed.webm')}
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
