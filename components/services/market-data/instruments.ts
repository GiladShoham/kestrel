export interface Instrument {
  symbol: string;
  name: string;
  previousClose: number;
  /** Annualised volatility as a fraction. */
  volatility: number;
}

export const instruments: Instrument[] = [
  { symbol: 'BRDX', name: 'Broad Market Index', previousClose: 418.25, volatility: 0.16 },
  { symbol: 'ORCA', name: 'Orca Robotics', previousClose: 182.4, volatility: 0.42 },
  { symbol: 'VELA', name: 'Vela Semiconductor', previousClose: 94.15, volatility: 0.48 },
  { symbol: 'NIMB', name: 'Nimbus Cloud', previousClose: 246.7, volatility: 0.38 },
  { symbol: 'ASTR', name: 'Astra Payments', previousClose: 129.9, volatility: 0.33 },
  { symbol: 'TARN', name: 'Tarn Energy', previousClose: 61.3, volatility: 0.35 },
  { symbol: 'HLYX', name: 'Helyx Bio', previousClose: 37.85, volatility: 0.6 },
  { symbol: 'KORE', name: 'Kore Mining', previousClose: 28.45, volatility: 0.45 },
  { symbol: 'DUNE', name: 'Dune Logistics', previousClose: 73.2, volatility: 0.3 },
  { symbol: 'MOSS', name: 'Moss Foods', previousClose: 52.6, volatility: 0.2 },
];
