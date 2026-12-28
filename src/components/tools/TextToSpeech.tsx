import { useEffect, useState } from 'react';
import { AlertCircle, Play, Square } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

export default function TextToSpeech() {
  const [text, setText] = useState('Welcome to Safari Toolkit. Everything runs right in your browser.');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState('');
  const [rate, setRate] = useState(1);
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    recordRecentTool('text-to-speech');
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSupported(false);
      return;
    }
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
      if (list.length > 0 && !voiceURI) setVoiceURI(list[0].voiceURI);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const speak = () => {
    if (!supported || !text.trim()) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const chosen = voices.find((v) => v.voiceURI === voiceURI);
    if (chosen) utter.voice = chosen;
    utter.rate = rate;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const stop = () => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  return (
    <div className="space-y-5">
      {!supported && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="w-5 h-5 shrink-0" /><span>Your browser does not support SpeechSynthesis text-to-speech.</span>
        </div>
      )}

      <textarea rows={5} value={text} onChange={(e) => setText(e.target.value)} className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 text-sm" />

      <div className="grid sm:grid-cols-2 gap-4">
        <label className="block text-sm font-semibold">
          Voice
          <select value={voiceURI} onChange={(e) => setVoiceURI(e.target.value)} className="mt-1.5 w-full min-h-[44px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm">
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-semibold">
          Speed: {rate.toFixed(1)}×
          <input type="range" min={0.5} max={2} step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="mt-3 block w-full accent-emerald-600" />
        </label>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <button type="button" disabled={!supported || !text.trim()} onClick={speak} className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl bg-emerald-600 text-white font-bold disabled:opacity-45">
          <Play className="w-5 h-5" /> Speak
        </button>
        <button type="button" disabled={!supported || !speaking} onClick={stop} className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 font-bold disabled:opacity-45">
          <Square className="w-5 h-5" /> Stop
        </button>
      </div>
    </div>
  );
}
