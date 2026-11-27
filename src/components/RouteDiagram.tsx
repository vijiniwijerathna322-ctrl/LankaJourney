import type { TransitGraph } from '../graph/graph';
import type { Journey, Mode } from '../types';
import { formatLkr, formatMinutes } from '../ranking/explain';

const MODE_LABEL: Record<Mode, string> = { bus: 'Bus', train: 'Train', walk: 'Walk' };

/** Schematic route: one block per line, stops listed along a coloured rail. No map needed. */
export default function RouteDiagram({ journey, graph }: { journey: Journey; graph: TransitGraph }) {
  return (
    <ol className="route" aria-label="Route">
      {journey.segments.map((seg, i) => (
        <li key={i} className={`segment mode-${seg.mode}`}>
          <div className="segment-head">
            <span className="chip">{MODE_LABEL[seg.mode]}</span>
            <span className="segment-line">{seg.line}</span>
            <span className="segment-meta">
              {formatMinutes(seg.minutes)} · {formatLkr(seg.fareLkr)}
            </span>
          </div>
          <ul className="stops">
            {seg.stopIds.map((id, j) => {
              const end = j === 0 || j === seg.stopIds.length - 1;
              const isTransfer = end && ((j === 0 && i > 0) || (j > 0 && i < journey.segments.length - 1));
              return (
                <li key={`${id}-${j}`} className={end ? 'stop stop-end' : 'stop'}>
                  {graph.stopName(id)}
                  {isTransfer && j === seg.stopIds.length - 1 && (
                    <em> · change here (~10 min wait)</em>
                  )}
                </li>
              );
            })}
          </ul>
        </li>
      ))}
    </ol>
  );
}
