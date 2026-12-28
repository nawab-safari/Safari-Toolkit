import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Mic, Square } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

export default function MicrophoneTest() {
  const [active, setActive] = useState(false);
  const [level, setLevel] = useState(0);
  const [peak, setPeak] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    recordRecentTool('microphone-test');
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      ctxRef.current?.close();
    };
  }, []);

  const stop = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    ctxRef.current?.close();
    ctxRef.current = null;
    setActive(false);
    setLevel(0);
  };

  const start = async () => {
    setError(null);
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!navigator.mediaDevices?.getUserMedia || !AudioCtx) {
      setError('Your browser does not support microphone testing (getUserMedia / Web Audio API).');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const ctx = new AudioCtx();
      ctxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      setPeak(0);
      setActive(true);

      const tick = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = Math.min(100, Math.round((sum / data.length / 180) * 100));
        setLevel(avg);
        setPeak((p) => (avg > p ? avg : p));
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Microphone permission was denied.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3">
        {!active ? (
          <button type="button" onClick={start} className="inline-flex items-center gap-2 min-h-[48px] px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
            <Mic className="w-5 h-5" /> Start Microphone Test
          </button>
        ) : (
          <button type="button" onClick={stop} className="inline-flex items-center gap-2 min-h-[48px] px-6 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold">
            <Square className="w-5 h-5" /> Stop
          </button>
        )}
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="w-5 h-5 shrink-0" /><span>{error}</span>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 space-y-3">
        <div className="flex justify-between text-sm font-semibold">
          <span>Input level</span>
          <span className="font-mono">{level}% (peak {peak}%)</span>
        </div>
        <div className="w-full h-5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div className="h-full bg-emerald-500 transition-[width] duration-75" style={{ width: `${level}%` }} />
        </div>
        <p className="text-xs text-slate-500">Speak into your microphone to see the level bar react.</p>
      </div>
    </div>
  );
}
