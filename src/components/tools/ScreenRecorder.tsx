import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, Monitor, Square } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';
import { downloadBlob } from '../../lib/files';

export default function ScreenRecorder() {
  const [recording, setRecording] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [includeAudio, setIncludeAudio] = useState(true);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  useEffect(() => {
    recordRecentTool('screen-recorder');
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  const stop = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setRecording(false);
  };

  const start = async () => {
    setError(null);
    if (!navigator.mediaDevices?.getDisplayMedia || typeof MediaRecorder === 'undefined') {
      setError('Your browser does not support screen recording (getDisplayMedia / MediaRecorder). Try a recent version of Chrome, Edge, or Firefox.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: includeAudio,
      });
      streamRef.current = stream;
      chunksRef.current = [];
      const rec = new MediaRecorder(stream);
      recorderRef.current = rec;
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        const out = new Blob(chunksRef.current, { type: rec.mimeType || 'video/webm' });
        setBlob(out);
        setUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(out);
        });
      };
      stream.getVideoTracks()[0]?.addEventListener('ended', stop);
      rec.start();
      setRecording(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Screen recording permission was denied or cancelled.');
    }
  };

  return (
    <div className="space-y-5">
      <label className="inline-flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" checked={includeAudio} onChange={(e) => setIncludeAudio(e.target.checked)} disabled={recording} className="accent-emerald-600" />
        Include tab/system audio if available
      </label>

      <div className="flex flex-wrap gap-3">
        {!recording ? (
          <button type="button" onClick={start} className="inline-flex items-center gap-2 min-h-[48px] px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
            <Monitor className="w-5 h-5" /> Start Recording
          </button>
        ) : (
          <button type="button" onClick={stop} className="inline-flex items-center gap-2 min-h-[48px] px-6 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold">
            <Square className="w-5 h-5" /> Stop Recording
          </button>
        )}
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="w-5 h-5 shrink-0" /><span>{error}</span>
        </div>
      )}

      {url && blob && (
        <div className="space-y-3">
          <video controls src={url} className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-black" />
          <button type="button" onClick={() => downloadBlob(blob, 'screen-recording.webm')} className="inline-flex items-center justify-center gap-2 min-h-[48px] w-full rounded-xl bg-emerald-600 text-white font-semibold">
            <Download className="w-5 h-5" /> Download WebM
          </button>
        </div>
      )}
    </div>
  );
}
