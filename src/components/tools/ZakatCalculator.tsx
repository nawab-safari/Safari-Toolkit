import { useEffect, useMemo, useState } from 'react';
import { ZAKAT_CONFIG } from '../../config/zakat';
import { recordRecentTool } from '../../lib/storage';

export default function ZakatCalculator() {
  const [standard, setStandard] = useState<'silver' | 'gold'>('silver');
  const [goldPrice, setGoldPrice] = useState(String(ZAKAT_CONFIG.defaultGoldPricePerGramUSD));
  const [silverPrice, setSilverPrice] = useState(String(ZAKAT_CONFIG.defaultSilverPricePerGramUSD));
  const [cash, setCash] = useState('0');
  const [goldValue, setGoldValue] = useState('0');
  const [investments, setInvestments] = useState('0');
  const [debts, setDebts] = useState('0');

  useEffect(() => {
    recordRecentTool('zakat-calculator');
  }, []);

  const calc = useMemo(() => {
    const nisabThreshold =
      standard === 'gold'
        ? ZAKAT_CONFIG.goldNisabGrams * (Number(goldPrice) || 0)
        : ZAKAT_CONFIG.silverNisabGrams * (Number(silverPrice) || 0);
    const totalAssets = (Number(cash) || 0) + (Number(goldValue) || 0) + (Number(investments) || 0);
    const netWealth = Math.max(0, totalAssets - (Number(debts) || 0));
    const eligible = netWealth >= nisabThreshold && nisabThreshold > 0;
    const zakatDue = eligible ? (netWealth * ZAKAT_CONFIG.ratePercent) / 100 : 0;
    return { nisabThreshold, netWealth, eligible, zakatDue };
  }, [standard, goldPrice, silverPrice, cash, goldValue, investments, debts]);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-xs text-slate-600 dark:text-slate-400 space-y-1">
        <p className="font-semibold text-slate-800 dark:text-slate-200">
          Nisab config source & date: {ZAKAT_CONFIG.lastUpdated}
        </p>
        <p>{ZAKAT_CONFIG.sourceNote}</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="zk-std" className="block text-sm font-semibold mb-1.5">Nisab standard</label>
          <select id="zk-std" value={standard} onChange={(e) => setStandard(e.target.value as 'silver' | 'gold')} className="w-full min-h-[46px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3">
            <option value="silver">Silver ({ZAKAT_CONFIG.silverNisabGrams}g)</option>
            <option value="gold">Gold ({ZAKAT_CONFIG.goldNisabGrams}g)</option>
          </select>
        </div>
        <div>
          <label htmlFor="zk-rate" className="block text-sm font-semibold mb-1.5">
            {standard === 'gold' ? 'Gold price per gram' : 'Silver price per gram'}
          </label>
          <input
            id="zk-rate"
            type="number"
            min={0}
            step="0.01"
            value={standard === 'gold' ? goldPrice : silverPrice}
            onChange={(e) => (standard === 'gold' ? setGoldPrice(e.target.value) : setSilverPrice(e.target.value))}
            className="w-full min-h-[46px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="zk-cash" className="block text-sm font-semibold mb-1.5">Cash & bank balances</label>
          <input id="zk-cash" type="number" min={0} value={cash} onChange={(e) => setCash(e.target.value)} className="w-full min-h-[46px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
        </div>
        <div>
          <label htmlFor="zk-gold" className="block text-sm font-semibold mb-1.5">Gold & silver value</label>
          <input id="zk-gold" type="number" min={0} value={goldValue} onChange={(e) => setGoldValue(e.target.value)} className="w-full min-h-[46px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
        </div>
        <div>
          <label htmlFor="zk-inv" className="block text-sm font-semibold mb-1.5">Investments / business goods</label>
          <input id="zk-inv" type="number" min={0} value={investments} onChange={(e) => setInvestments(e.target.value)} className="w-full min-h-[46px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
        </div>
        <div>
          <label htmlFor="zk-debt" className="block text-sm font-semibold mb-1.5">Debts owed (deducted)</label>
          <input id="zk-debt" type="number" min={0} value={debts} onChange={(e) => setDebts(e.target.value)} className="w-full min-h-[46px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-3 text-center">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="text-xs text-slate-500">Nisab threshold</div>
          <div className="text-xl font-bold mt-1">{calc.nisabThreshold.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="text-xs text-slate-500">Net zakatable wealth</div>
          <div className="text-xl font-bold mt-1">{calc.netWealth.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
        </div>
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 p-4">
          <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">Zakat due ({ZAKAT_CONFIG.ratePercent}%)</div>
          <div className="text-2xl font-extrabold mt-1">{calc.zakatDue.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
        </div>
      </div>
    </div>
  );
}
