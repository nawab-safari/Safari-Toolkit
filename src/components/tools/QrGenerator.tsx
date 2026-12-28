import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { AlertCircle, Check, Copy, Download, Loader2, RotateCcw } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

type QrMode = 'link' | 'text' | 'wifi' | 'whatsapp';

export default function QrGenerator() {
  const [mode, setMode] = useState<QrMode>('link');
  const [link, setLink] = useState('');
  const [text, setText] = useState('');
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPassword, setWifiPassword] = useState('');
  const [wifiSecurity, setWifiSecurity] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [wifiHidden, setWifiHidden] = useState(false);
  const [waPhone, setWaPhone] = useState('');
  const [waMessage, setWaMessage] = useState('');

  const [qrDataUrl, setQrDataUrl] = useState('');
  const [payload, setPayload] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    recordRecentTool('qr-generator');
  }, []);

  const buildPayload = (): { value: string; error: string | null } => {
    if (mode === 'link') {
      const trimmed = link.trim();
      if (!trimmed) return { value: '', error: null };
      const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
      try {
        new URL(normalized);
        return { value: normalized, error: null };
      } catch {
        return { value: '', error: 'Please enter a valid website link (for example: example.com).' };
      }
    }

    if (mode === 'text') {
      return { value: text, error: null };
    }

    if (mode === 'wifi') {
      const ssid = wifiSsid.trim();
      if (!ssid) return { value: '', error: null };
      const esc = (s: string) => s.replace(/([\\;,:"])/g, '\\$1');
      const passPart = wifiSecurity === 'nopass' ? '' : `P:${esc(wifiPassword)};`;
      const hiddenPart = wifiHidden ? 'H:true;' : '';
      return {
        value: `WIFI:T:${wifiSecurity};S:${esc(ssid)};${passPart}${hiddenPart};`,
        error: null,
      };
    }

    const digits = waPhone.replace(/\D/g, '');
    if (!digits) return { value: '', error: null };
    if (digits.length < 7 || digits.length > 15) {
      return { value: '', error: 'Please enter a valid phone number with country code (7 to 15 digits).' };
    }
    const query = waMessage.trim() ? `?text=${encodeURIComponent(waMessage.trim())}` : '';
    return { value: `https://wa.me/${digits}${query}`, error: null };
  };

  useEffect(() => {
    const { value, error: validationError } = buildPayload();
    setPayload(value);

    if (validationError) {
      setError(validationError);
      setQrDataUrl('');
      return;
    }

    if (!value) {
      setError(null);
      setQrDataUrl('');
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    QRCode.toDataURL(value, {
      width: 512,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setError('Could not create QR code. The text may be too long.');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [mode, link, text, wifiSsid, wifiPassword, wifiSecurity, wifiHidden, waPhone, waMessage]);

  const handleCopy = async () => {
    if (!payload) return;
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Could not copy automatically. Please copy the content manually.');
    }
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `qr-${mode}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleReset = () => {
    setLink('');
    setText('');
    setWifiSsid('');
    setWifiPassword('');
    setWifiSecurity('WPA');
    setWifiHidden(false);
    setWaPhone('');
    setWaMessage('');
    setQrDataUrl('');
    setPayload('');
    setError(null);
    setCopied(false);
  };

  const modes: Array<{ id: QrMode; label: string }> = [
    { id: 'link', label: 'Link' },
    { id: 'text', label: 'Text' },
    { id: 'wifi', label: 'WiFi' },
    { id: 'whatsapp', label: 'WhatsApp' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="tablist" aria-label="QR code type">
        {modes.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={mode === m.id}
            onClick={() => {
              setMode(m.id);
              setError(null);
            }}
            className={`min-h-[46px] px-4 rounded-xl text-sm font-bold border-2 transition ${
              mode === m.id
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-emerald-400'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6 items-start">
        <div className="space-y-4">
          {mode === 'link' && (
            <div>
              <label htmlFor="qr-link" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
                Website link
              </label>
              <input
                id="qr-link"
                type="url"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https://example.com"
                className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-600"
              />
            </div>
          )}

          {mode === 'text' && (
            <div>
              <label htmlFor="qr-text" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
                Text message
              </label>
              <textarea
                id="qr-text"
                rows={5}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type any text you want people to see when they scan..."
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-600"
              />
            </div>
          )}

          {mode === 'wifi' && (
            <div className="space-y-4">
              <div>
                <label htmlFor="wifi-ssid" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  Network name (SSID)
                </label>
                <input
                  id="wifi-ssid"
                  type="text"
                  value={wifiSsid}
                  onChange={(e) => setWifiSsid(e.target.value)}
                  placeholder="MyHomeWiFi"
                  className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label htmlFor="wifi-sec" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  Security type
                </label>
                <select
                  id="wifi-sec"
                  value={wifiSecurity}
                  onChange={(e) => setWifiSecurity(e.target.value as 'WPA' | 'WEP' | 'nopass')}
                  className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-600"
                >
                  <option value="WPA">WPA / WPA2 / WPA3</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">No password (open)</option>
                </select>
              </div>
              {wifiSecurity !== 'nopass' && (
                <div>
                  <label htmlFor="wifi-pass" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                    WiFi password
                  </label>
                  <input
                    id="wifi-pass"
                    type="text"
                    value={wifiPassword}
                    onChange={(e) => setWifiPassword(e.target.value)}
                    placeholder="Enter WiFi password"
                    className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-600"
                  />
                </div>
              )}
              <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={wifiHidden}
                  onChange={(e) => setWifiHidden(e.target.checked)}
                  className="w-5 h-5 rounded accent-emerald-600"
                />
                Hidden network
              </label>
            </div>
          )}

          {mode === 'whatsapp' && (
            <div className="space-y-4">
              <div>
                <label htmlFor="wa-phone" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  Phone number (with country code)
                </label>
                <input
                  id="wa-phone"
                  type="tel"
                  value={waPhone}
                  onChange={(e) => setWaPhone(e.target.value)}
                  placeholder="923001234567"
                  className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label htmlFor="wa-msg" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  Pre-filled message (optional)
                </label>
                <textarea
                  id="wa-msg"
                  rows={3}
                  value={waMessage}
                  onChange={(e) => setWaMessage(e.target.value)}
                  placeholder="Hello! I would like to ask about..."
                  className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-600"
                />
              </div>
            </div>
          )}

          {error && (
            <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/60 px-4 py-3 text-sm text-red-800 dark:text-red-200">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-6 min-h-[280px]">
          {isLoading ? (
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Creating QR code...</span>
            </div>
          ) : qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`QR code for ${mode}`}
              className="w-56 h-56 rounded-xl bg-white p-2 shadow-sm"
            />
          ) : (
            <p className="text-sm text-center text-slate-500 dark:text-slate-400">
              Your QR code will appear here as soon as you fill in the details.
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => void handleCopy()}
          disabled={!payload}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-base font-semibold disabled:opacity-45 disabled:cursor-not-allowed transition"
        >
          {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
          {copied ? 'Copied!' : 'Copy data'}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!qrDataUrl}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 text-base font-semibold disabled:opacity-45 disabled:cursor-not-allowed transition"
        >
          <Download className="w-5 h-5" />
          Download PNG
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/50 text-base font-semibold transition"
        >
          <RotateCcw className="w-5 h-5" />
          Reset
        </button>
      </div>
    </div>
  );
}
