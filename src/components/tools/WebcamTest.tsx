import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Camera, Square } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

export default function WebcamTest() {
  const [active, setActive] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    recordRecentTool('webcam-test');
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const stop = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setActive(false);
    setInfo(null);
  };

  const start = async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Your browser does not support camera access (getUserMedia).');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      const track = stream.getVideoTracks()[0];
      const settings = track?.getSettings();
      setInfo(settings ? `${track.label || 'Camera'} — ${settings.width || '?'} × ${settings.height || '?'}px` : 'Camera active');
      setActive(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Camera permission was denied.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3">
        {!active ? (
          <button type="button" onClick={start} className="inline-flex items-center gap-2 min-h-[48px] px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
            <Camera className="w-5 h-5" /> Start Camera
          </button>
        ) : (
          <button type="button" onClick={stop} className="inline-flex items-center gap-2 min-h-[48px] px-6 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold">
            <Square className="w-5 h-5" /> Stop Camera
          </button>
        )}
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="w-5 h-5 shrink-0" /><span>{error}</span>
        </div>
      )}

      {info && <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">{info}</p>}

      <video ref={videoRef} playsInline muted className="w-full max-h-[460px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 object-contain" />
    </div>
  );
}
