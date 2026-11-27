import { useMemo, useState } from 'react';
import { connections, stops } from './data/sampleNetwork';
import { TransitGraph } from './graph/graph';
import { findJourneys } from './search/routeSearch';
import { rankJourneys, PRIORITY_LABELS } from './ranking/scoring';
import { explainRecommendation } from './ranking/explain';
import type { Journey, Priority } from './types';
import EstimateBanner from './components/EstimateBanner';
import StopSelect from './components/StopSelect';
import PriorityPicker from './components/PriorityPicker';
import JourneyCard from './components/JourneyCard';

const graph = new TransitGraph(stops, connections);

interface Query {
  start: string;
  end: string;
}

type Outcome =
  | { kind: 'idle' }
  | { kind: 'error'; message: string; startInvalid?: boolean; endInvalid?: boolean }
  | { kind: 'none'; query: Query }
  | { kind: 'ok'; query: Query; journeys: Journey[] };

function plan(start: string, end: string): Outcome {
  if (!start && !end)
    return { kind: 'error', message: 'Please choose a starting stop and a destination.', startInvalid: true, endInvalid: true };
  if (!start) return { kind: 'error', message: 'Please choose a starting stop.', startInvalid: true };
  if (!end) return { kind: 'error', message: 'Please choose a destination.', endInvalid: true };
  if (start === end)
    return {
      kind: 'error',
      message: 'Start and destination are the same stop. Choose a different destination.',
      startInvalid: true,
      endInvalid: true,
    };
  const journeys = findJourneys(graph, start, end);
  return journeys.length === 0 ? { kind: 'none', query: { start, end } } : { kind: 'ok', query: { start, end }, journeys };
}

export default function App() {
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [priority, setPriority] = useState<Priority>('balanced');
  const [outcome, setOutcome] = useState<Outcome>({ kind: 'idle' });

  const ranked = useMemo(
    () => (outcome.kind === 'ok' ? rankJourneys(outcome.journeys, priority) : []),
    [outcome, priority],
  );
  const explanation = useMemo(() => explainRecommendation(ranked, priority), [ranked, priority]);

  const swap = () => {
    setStart(end);
    setEnd(start);
    setOutcome({ kind: 'idle' });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setOutcome(plan(start, end));
  };

  const startName = graph.stopName(outcome.kind === 'ok' || outcome.kind === 'none' ? outcome.query.start : start);
  const endName = graph.stopName(outcome.kind === 'ok' || outcome.kind === 'none' ? outcome.query.end : end);

  return (
    <div className="page">
      <header className="hero">
        <h1>LankaJourney</h1>
        <p>
          Compare public transport journeys across Sri Lanka by time, cost, transfers and
          reliability, ranked for what matters to you.
        </p>
      </header>

      <EstimateBanner />

      <main className="layout">
        <form className="panel" onSubmit={submit} noValidate>
          <h2>Plan a journey</h2>
          <div className="stop-row">
            <StopSelect id="start" label="From" value={start} stops={stops} onChange={(v) => { setStart(v); setOutcome({ kind: 'idle' }); }} invalid={outcome.kind === 'error' && outcome.startInvalid} />
            <button type="button" className="swap" onClick={swap} aria-label="Swap start and destination" title="Swap">
              ⇄
            </button>
            <StopSelect id="end" label="To" value={end} stops={stops} onChange={(v) => { setEnd(v); setOutcome({ kind: 'idle' }); }} invalid={outcome.kind === 'error' && outcome.endInvalid} />
          </div>

          <PriorityPicker value={priority} onChange={setPriority} />

          <button type="submit" className="primary">
            Find journeys
          </button>

          {outcome.kind === 'error' && (
            <p className="message message-error" role="alert">
              {outcome.message}
            </p>
          )}
        </form>

        <section className="results" aria-live="polite">
          {outcome.kind === 'idle' && (
            <div className="empty">
              <h2>Results</h2>
              <p>
                Pick a start, a destination and a priority, then press <strong>Find journeys</strong>.
                Try Colombo Fort → Negombo or Pettah → Kandy.
              </p>
            </div>
          )}

          {outcome.kind === 'none' && (
            <div className="message message-warn" role="status">
              No route found between {startName} and {endName} in the sample network. Try a
              different pair of stops.
            </div>
          )}

          {outcome.kind === 'ok' && ranked.length > 0 && (
            <>
              <h2>
                {startName} → {endName}
              </h2>
              <p className="sub">
                {ranked.length === 1 ? '1 journey' : `${ranked.length} journeys`} ranked for{' '}
                <strong>{PRIORITY_LABELS[priority]}</strong>. All figures are sample estimates.
              </p>

              <div className="why">
                <h3>Why Option 1?</h3>
                {explanation.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>

              {ranked.length === 1 && (
                <p className="message message-warn">
                  Only one route was found, so there is nothing to compare it against.
                </p>
              )}

              <div className="cards">
                {ranked.map((j) => (
                  <JourneyCard key={j.id} journey={j} graph={graph} recommended={j.rank === 1} />
                ))}
              </div>
            </>
          )}
        </section>
      </main>

      <footer className="footer">
        LankaJourney is a portfolio MVP. Not affiliated with any transport operator.
      </footer>
    </div>
  );
}
