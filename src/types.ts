export type Mode = 'bus' | 'train' | 'walk';

export interface Stop {
  id: string;
  name: string;
}

/** One undirected hop between two stops on a named line. All numbers are SAMPLE estimates. */
export interface Connection {
  id: string;
  from: string;
  to: string;
  /** Display name of the service, e.g. "Coastal Line Train". Changing line = a transfer. */
  line: string;
  mode: Mode;
  minutes: number;
  fareLkr: number;
  /** Probability (0-1) that this hop runs roughly on time. Simulated, not measured. */
  reliability: number;
}

/** A directed use of a connection while travelling. */
export interface Hop {
  connection: Connection;
  from: string;
  to: string;
}

/** Consecutive hops on the same line, shown as one block in the UI. */
export interface Segment {
  line: string;
  mode: Mode;
  stopIds: string[];
  minutes: number;
  fareLkr: number;
}

export interface Journey {
  id: string;
  stopIds: string[];
  hops: Hop[];
  segments: Segment[];
  durationMin: number;
  costLkr: number;
  transfers: number;
  /** 0-1, product of hop reliabilities and transfer reliability. */
  reliability: number;
}

export type Priority = 'fastest' | 'cheapest' | 'reliable' | 'balanced';

export type MetricKey = 'time' | 'cost' | 'transfers' | 'reliability';

export interface ScoredJourney extends Journey {
  rank: number;
  /** 0-100, higher is better for the chosen priority. */
  matchScore: number;
}
