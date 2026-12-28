/**
 * Changeable Zakat & Nisab configuration.
 * Update these values periodically to match current market gold/silver prices.
 * Never hardcode market rates inside UI components.
 */
export const ZAKAT_CONFIG = {
  ratePercent: 2.5,
  goldNisabGrams: 87.48,
  silverNisabGrams: 612.36,
  /** Indicative reference prices per gram — update regularly. */
  defaultGoldPricePerGramUSD: 85,
  defaultSilverPricePerGramUSD: 1.0,
  defaultCurrency: 'USD',
  sourceNote: 'Nisab thresholds (87.48g gold / 612.36g silver) per standard Islamic fiqh; enter your local market gold/silver rate for an exact calculation.',
  lastUpdated: '2026-12-28',
} as const;
