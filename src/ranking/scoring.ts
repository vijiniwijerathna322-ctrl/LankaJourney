import type { Journey, MetricKey, Priority, ScoredJourney } from '../types';

/**
 * How each priority weights the four metrics. Weights in a row sum to 1.
 * The chosen priority's own metric gets 0.6; the rest share the remaining 0.4.
 * "Balanced" spreads weight more evenly and is the default.
 */
export const WEIGHTS: Record<Priority, Record<MetricKey, number>> = {
  fastest: { time: 0.6, cost: 0.15, transfers: 0.1, reliability: 0.15 },
  cheapest: { time: 0.15, cost: 0.6, transfers: 0.1, reliability: 0.15 },
  reliable: { time: 0.15, cost: 0.1, transfers: 0.15, reliability: 0.6 },
  balanced: { time: 0.3, cost: 0.3, transfers: 0.15, reliability: 0.25 },
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  fastest: 'Shortest time',
  cheapest: 'Lowest cost',
  reliable: 'Better reliability',
  balanced: 'Balanced',
};

export const PRIORITY_HINTS: Record<Priority, string> = {
  fastest: 'Gets you there soonest; cost and comfort matter less.',
  cheapest: 'Keeps the fare down, even if the trip takes longer.',
  reliable: 'Favours services that are less likely to run late.',
  balanced: 'A fair mix of time, cost, transfers and reliability.',
};

/** Min-max normalise to 0..1 where 0 is the best value in the set. Equal values all give 0. */
function normalise(values: number[], higherIsBetter: boolean): number[] {
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (max === min) return values.map(() => 0);
  return values.map((v) => (higherIsBetter ? (max - v) / (max - min) : (v - min) / (max - min)));
}

/**
 * Score and rank journeys for a priority.
 *   penalty = sum(weight[metric] * normalisedBadness[metric])   (0 = best on everything)
 *   matchScore = round(100 * (1 - penalty))
 * Ties are broken by the priority's main metric, then by shorter duration.
 */
export function rankJourneys(journeys: Journey[], priority: Priority): ScoredJourney[] {
  if (journeys.length === 0) return [];
  const w = WEIGHTS[priority];
  const time = normalise(journeys.map((j) => j.durationMin), false);
  const cost = normalise(journeys.map((j) => j.costLkr), false);
  const transfers = normalise(journeys.map((j) => j.transfers), false);
  const reliability = normalise(journeys.map((j) => j.reliability), true);

  const scored = journeys.map((j, i) => {
    const penalty =
      w.time * time[i] + w.cost * cost[i] + w.transfers * transfers[i] + w.reliability * reliability[i];
    return { journey: j, penalty };
  });

  scored.sort(
    (a, b) =>
      a.penalty - b.penalty ||
      mainMetric(a.journey, priority) - mainMetric(b.journey, priority) ||
      a.journey.durationMin - b.journey.durationMin,
  );

  return scored.map(({ journey, penalty }, index) => ({
    ...journey,
    rank: index + 1,
    matchScore: Math.round(100 * (1 - penalty)),
  }));
}

/** Lower is better. */
function mainMetric(j: Journey, priority: Priority): number {
  switch (priority) {
    case 'fastest':
      return j.durationMin;
    case 'cheapest':
      return j.costLkr;
    case 'reliable':
      return -j.reliability;
    default:
      return j.durationMin + j.costLkr / 10;
  }
}
