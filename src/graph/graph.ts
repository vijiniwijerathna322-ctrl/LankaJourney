import type { Connection, Stop } from '../types';

export interface Edge {
  to: string;
  connection: Connection;
}

/** Undirected weighted graph: named stops are nodes, connections are weighted edges. */
export class TransitGraph {
  readonly stops: Map<string, Stop>;
  private readonly adjacency: Map<string, Edge[]>;

  constructor(stops: Stop[], connections: Connection[]) {
    this.stops = new Map(stops.map((s) => [s.id, s]));
    this.adjacency = new Map(stops.map((s) => [s.id, []]));
    for (const c of connections) {
      if (!this.stops.has(c.from) || !this.stops.has(c.to)) {
        throw new Error(`Connection ${c.id} references an unknown stop`);
      }
      this.adjacency.get(c.from)!.push({ to: c.to, connection: c });
      this.adjacency.get(c.to)!.push({ to: c.from, connection: c });
    }
  }

  neighbours(stopId: string): Edge[] {
    return this.adjacency.get(stopId) ?? [];
  }

  stopName(stopId: string): string {
    return this.stops.get(stopId)?.name ?? stopId;
  }
}
