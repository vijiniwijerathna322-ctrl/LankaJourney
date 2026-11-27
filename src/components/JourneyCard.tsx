import type { TransitGraph } from '../graph/graph';
import type { ScoredJourney } from '../types';
import { formatLkr, formatMinutes, formatPercent } from '../ranking/explain';
import RouteDiagram from './RouteDiagram';

interface Props {
  journey: ScoredJourney;
  graph: TransitGraph;
  recommended: boolean;
}

export default function JourneyCard({ journey, graph, recommended }: Props) {
  return (
    <article className={`card${recommended ? ' card-top' : ''}`}>
      <header className="card-head">
        <h3>
          Option {journey.rank}
          {recommended && <span className="badge">Recommended</span>}
        </h3>
        <span className="score" title="Match score for the chosen priority (higher is better)">
          {journey.matchScore}
          <small>/100 match</small>
        </span>
      </header>

      <dl className="metrics">
        <div>
          <dt>Est. duration</dt>
          <dd>{formatMinutes(journey.durationMin)}</dd>
        </div>
        <div>
          <dt>Est. cost</dt>
          <dd>{formatLkr(journey.costLkr)}</dd>
        </div>
        <div>
          <dt>Transfers</dt>
          <dd>{journey.transfers}</dd>
        </div>
        <div>
          <dt>Est. reliability</dt>
          <dd>{formatPercent(journey.reliability)}</dd>
        </div>
      </dl>

      <RouteDiagram journey={journey} graph={graph} />
    </article>
  );
}
