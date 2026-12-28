import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import {
  AlertCircle,
  Camera,
  CameraOff,
  Check,
  Copy,
  Download,
  Loader2,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

export default function QrScanner() {
  const [result, setResult] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    recordRecentTool('qr-scanner');
    return () => stopCamera();
  }, []);

  const stopCamera = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setScanning(false);
  };

  const scanFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState !== video.HAVE_ENOUGH_DATA) {
      rafRef.current = requestAnimationFrame(scanFrame);
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(imageData.data, imageData.width, imageData.height);

    if (code?.data) {
      setResult(code.data);
      setError(null);
      stopCamera();
      return;
    }

    rafRef.current = requestAnimationFrame(scanFrame);
  };

  const startCamera = async () => {
    setError(null);
    setResult('');

    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Camera access is not available in this browser. Try uploading a photo of the QR code instead.');
      return;
    }

    setIsLoading(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setScanning(true);
      rafRef.current = requestAnimationFrame(scanFrame);
    } catch {
      setError('Could not open the camera. Please allow camera permission, or upload a QR code image instead.');
    } finally {
      setIsLoading(false);
    }
  };

  const decodeImageFile = async (file: File) => {
    setError(null);
    setResult('');
    stopCamera();

    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (PNG, JPG, or WebP).');
      return;
    }

    setIsLoading(true);
    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('no-ctx');
      ctx.drawImage(bitmap, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height);

      if (!code?.data) {
        setError('No QR code was found in that image. Try a clearer, closer photo.');
        return;
      }
      setResult(code.data);
    } catch {
      setError('We could not read that image. Please try another photo.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Could not copy automatically. Please select the result and copy it.');
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const blob = new Blob([result], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'qr-scan-result.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    stopCamera();
    setResult('');
    setError(null);
    setCopied(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const isUrl = /^https?:\/\//i.test(result.trim());

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => (scanning ? stopCamera() : void startCamera())}
          className={`inline-flex items-center justify-center gap-2 min-h-[52px] px-5 rounded-xl font-bold text-base transition ${
            scanning
              ? 'bg-red-600 hover:bg-red-700 text-white'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white'
          }`}
        >
          {scanning ? <CameraOff className="w-5 h-5" /> : <Camera className="w-5 h-5" />}
          {scanning ? 'Stop camera' : 'Scan with camera'}
        </button>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void decodeImageFile(file);
          }}
        >
          <input
            ref={fileInputRef}
            id="qr-upload"
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void decodeImageFile(file);
            }}
          />
          <label
            htmlFor="qr-upload"
            className={`inline-flex w-full items-center justify-center gap-2 min-h-[52px] px-5 rounded-xl border-2 border-dashed font-bold text-base cursor-pointer transition ${
              isDragging
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950'
                : 'border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 hover:border-emerald-500'
            }`}
          >
            <Upload className="w-5 h-5" />
            Upload QR image
          </label>
        </div>
      </div>

      {isLoading && (
        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Working...</span>
        </div>
      )}

      <div className={scanning ? 'block' : 'hidden'}>
        <video
          ref={videoRef}
          className="w-full max-h-80 rounded-2xl bg-black object-cover"
          muted
          playsInline
        />
      </div>
      <canvas ref={canvasRef} className="hidden" />

      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/60 px-4 py-3 text-sm text-red-800 dark:text-red-200">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label htmlFor="qr-result" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
          Scan result
        </label>
        <textarea
          id="qr-result"
          readOnly
          rows={4}
          value={result}
          placeholder="Scanned QR content will appear here..."
          className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 text-base text-slate-900 dark:text-slate-100"
        />
        {isUrl && (
          <a
            href={result.trim()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
          >
            Open link in new tab &rarr;
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => void handleCopy()}
          disabled={!result}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-45 disabled:cursor-not-allowed transition"
        >
          {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!result}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold disabled:opacity-45 disabled:cursor-not-allowed transition"
        >
          <Download className="w-5 h-5" />
          Download
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/50 font-semibold transition"
        >
          <RotateCcw className="w-5 h-5" />
          Reset
        </button>
      </div>
    </div>
  );
}
