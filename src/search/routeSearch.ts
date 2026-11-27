import type { TransitGraph } from '../graph/graph';
import type { Connection, Hop, Journey, Segment } from '../types';

/** Sample assumptions shared by search and journey metrics. */
export const TRANSFER_WAIT_MIN = 10;
export const TRANSFER_RELIABILITY = 0.97;

/** Journeys much slower than the fastest one, or with many transfers, are not useful options. */
const MAX_DURATION_FACTOR = 2.5;
const MAX_TRANSFERS = 4;
const MAX_RESULTS = 5;

/** A cost profile tells Dijkstra what "short" means for one search run. */
interface Profile {
  name: string;
  edgeCost: (c: Connection) => number;
  transferCost: number;
}

const PROFILES: Profile[] = [
  { name: 'time', edgeCost: (c) => c.minutes, transferCost: TRANSFER_WAIT_MIN },
  { name: 'cost', edgeCost: (c) => c.fareLkr + c.minutes * 0.05, transferCost: 2 },
  {
    name: 'reliability',
    edgeCost: (c) => -Math.log(c.reliability) * 100,
    transferCost: -Math.log(TRANSFER_RELIABILITY) * 100,
  },
  { name: 'fewest-transfers', edgeCost: (c) => c.minutes * 0.1, transferCost: 50 },
];

interface QueueItem {
  key: string;
  node: string;
  line: string;
  cost: number;
}

/**
 * Dijkstra over (stop, line-you-arrived-on) states so that changing line can be charged a
 * transfer cost. Edges in `banned` are skipped, which is how alternatives are produced.
 * The graph is tiny, so the queue is a plain array scanned for its minimum.
 */
function dijkstra(
  graph: TransitGraph,
  start: string,
  end: string,
  profile: Profile,
  banned: ReadonlySet<string>,
): Hop[] | null {
  const startKey = `${start}|`;
  const dist = new Map<string, number>([[startKey, 0]]);
  const prev = new Map<string, { key: string; hop: Hop }>();
  const queue: QueueItem[] = [{ key: startKey, node: start, line: '', cost: 0 }];

  while (queue.length > 0) {
    let best = 0;
    for (let i = 1; i < queue.length; i++) if (queue[i].cost < queue[best].cost) best = i;
    const cur = queue.splice(best, 1)[0];
    if (cur.cost > (dist.get(cur.key) ?? Infinity)) continue;

    if (cur.node === end) {
      const hops: Hop[] = [];
      let k = cur.key;
      while (prev.has(k)) {
        const p = prev.get(k)!;
        hops.push(p.hop);
        k = p.key;
      }
      return hops.reverse();
    }

    for (const edge of graph.neighbours(cur.node)) {
      const c = edge.connection;
      if (banned.has(c.id)) continue;
      const transfer = cur.line !== '' && cur.line !== c.line ? profile.transferCost : 0;
      const next = cur.cost + profile.edgeCost(c) + transfer;
      const nextKey = `${edge.to}|${c.line}`;
      if (next < (dist.get(nextKey) ?? Infinity)) {
        dist.set(nextKey, next);
        prev.set(nextKey, { key: cur.key, hop: { connection: c, from: cur.node, to: edge.to } });
        queue.push({ key: nextKey, node: edge.to, line: c.line, cost: next });
      }
    }
  }
  return null;
}

/** Turn a hop list into a Journey with duration, cost, transfers and reliability. */
export function buildJourney(hops: Hop[]): Journey {
  const segments: Segment[] = [];
  for (const hop of hops) {
    const c = hop.connection;
    const last = segments[segments.length - 1];
    if (last && last.line === c.line) {
      last.stopIds.push(hop.to);
      last.minutes += c.minutes;
      last.fareLkr += c.fareLkr;
    } else {
      segments.push({
        line: c.line,
        mode: c.mode,
        stopIds: [hop.from, hop.to],
        minutes: c.minutes,
        fareLkr: c.fareLkr,
      });
    }
  }
  const transfers = Math.max(0, segments.length - 1);
  const hopReliability = hops.reduce((p, h) => p * h.connection.reliability, 1);
  return {
    id: hops.map((h) => h.connection.id).join('>'),
    stopIds: [hops[0].from, ...hops.map((h) => h.to)],
    hops,
    segments,
    durationMin: hops.reduce((s, h) => s + h.connection.minutes, 0) + transfers * TRANSFER_WAIT_MIN,
    costLkr: hops.reduce((s, h) => s + h.connection.fareLkr, 0),
    transfers,
    reliability: hopReliability * Math.pow(TRANSFER_RELIABILITY, transfers),
  };
}

/**
 * Find distinct candidate journeys between two stops.
 * 1. Run Dijkstra once per profile (time, cost, reliability, fewest transfers).
 * 2. For each route found, ban each of its connections in turn and search again, which
 *    yields near-alternatives (a simple edge-exclusion take on k-shortest paths).
 * 3. De-duplicate, drop unreasonable detours, and cap the list.
 * Returns an empty array when the stops are not connected.
 */
export function findJourneys(graph: TransitGraph, start: string, end: string): Journey[] {
  const found = new Map<string, Journey>();
  const none: ReadonlySet<string> = new Set();

  const add = (hops: Hop[] | null) => {
    if (!hops || hops.length === 0) return null;
    const j = buildJourney(hops);
    if (!found.has(j.id)) found.set(j.id, j);
    return j;
  };

  for (const profile of PROFILES) {
    const base = add(dijkstra(graph, start, end, profile, none));
    if (!base) return [];
    for (const hop of base.hops) {
      add(dijkstra(graph, start, end, profile, new Set([hop.connection.id])));
    }
  }

  // Drop journeys that re-board a line they already used, then keep only the fastest journey
  // for each distinct sequence of lines (variants that only change where you switch are noise).
  const byLines = new Map<string, Journey>();
  for (const j of found.values()) {
    const seq = j.segments.map((s) => s.line);
    if (new Set(seq).size !== seq.length) continue;
    const key = seq.join('>');
    const existing = byLines.get(key);
    if (!existing || j.durationMin < existing.durationMin) byLines.set(key, j);
  }

  const all = [...byLines.values()];
  if (all.length === 0) return [];
  const fastest = Math.min(...all.map((j) => j.durationMin));
  return all
    .filter((j) => j.durationMin <= fastest * MAX_DURATION_FACTOR && j.transfers <= MAX_TRANSFERS)
    .sort((a, b) => a.durationMin - b.durationMin)
    .slice(0, MAX_RESULTS);
}
