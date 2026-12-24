/** Top of book for one instrument. */
export interface Quote {
  symbol: string;
  name: string;
  bid: number;
  ask: number;
  /** Shares available at the bid. */
  bidSize: number;
  /** Shares available at the ask. */
  askSize: number;
  last: number;
  previousClose: number;
  /** Change since the previous close, as a fraction: 0.05 is 5%. */
  change: number;
  /** Shares traded since the open. */
  volume: number;
  /** ISO 8601 timestamp of the last tick. */
  at: string;
}

/** One point of a price series. */
export interface PricePoint {
  /** ISO 8601 timestamp. */
  at: string;
  price: number;
}

/** `minute` covers the current session, `day` covers about a year of closes. */
export type HistoryResolution = 'minute' | 'day';
