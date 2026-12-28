import { useEffect, useMemo, useState } from 'react';
import { recordRecentTool } from '../../lib/storage';

function ipToInt(ip: string): number | null {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;
  let num = 0;
  for (const p of parts) {
    if (!/^\d+$/.test(p)) return null;
    const oct = Number(p);
    if (oct < 0 || oct > 255) return null;
    num = (num << 8) + oct;
  }
  return num >>> 0;
}

function intToIp(num: number): string {
  return [(num >>> 24) & 255, (num >>> 16) & 255, (num >>> 8) & 255, num & 255].join('.');
}

export default function SubnetCidrCalculator() {
  const [cidr, setCidr] = useState('192.168.1.10/24');

  useEffect(() => {
    recordRecentTool('subnet-cidr-calculator');
  }, []);

  const info = useMemo(() => {
    const match = cidr.trim().match(/^([0-9.]+)\/(\d+)$/);
    if (!match) return { error: 'Enter an IPv4 CIDR like 192.168.1.0/24.' };
    const ipInt = ipToInt(match[1]);
    const prefix = Number(match[2]);
    if (ipInt === null || prefix < 0 || prefix > 32) {
      return { error: 'Invalid IPv4 address or prefix (prefix must be 0 to 32).' };
    }
    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    const network = (ipInt & mask) >>> 0;
    const broadcast = (network | (~mask >>> 0)) >>> 0;
    const totalHosts = Math.pow(2, 32 - prefix);
    const usableHosts = prefix >= 31 ? totalHosts : Math.max(0, totalHosts - 2);
    return {
      network: intToIp(network),
      broadcast: intToIp(broadcast),
      mask: intToIp(mask),
      firstHost: prefix >= 31 ? intToIp(network) : intToIp(network + 1),
      lastHost: prefix >= 31 ? intToIp(broadcast) : intToIp(broadcast - 1),
      usableHosts,
      error: null,
    };
  }, [cidr]);

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="cidr-in" className="block text-sm font-semibold mb-1.5">IPv4 / CIDR</label>
        <input id="cidr-in" type="text" value={cidr} onChange={(e) => setCidr(e.target.value)} placeholder="192.168.1.0/24" className="w-full min-h-[48px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 font-mono" />
      </div>

      {info.error ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{info.error}</p>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4"><strong>Network:</strong> <span className="font-mono">{info.network}</span></div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4"><strong>Broadcast:</strong> <span className="font-mono">{info.broadcast}</span></div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4"><strong>Subnet mask:</strong> <span className="font-mono">{info.mask}</span></div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4"><strong>Usable hosts:</strong> <span className="font-mono">{info.usableHosts.toLocaleString()}</span></div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:col-span-2">
            <strong>Host range:</strong> <span className="font-mono">{info.firstHost} – {info.lastHost}</span>
          </div>
        </div>
      )}
    </div>
  );
}
