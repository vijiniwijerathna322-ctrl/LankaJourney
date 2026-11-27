import type { Priority, ScoredJourney } from '../types';
import { PRIORITY_LABELS } from './scoring';

export const formatPercent = (r: number) => `${Math.round(r * 100)}%`;
export const formatMinutes = (m: number) =>
  m >= 60 ? `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ''}`.trim() : `${m} min`;
export const formatLkr = (n: number) => `LKR ${n.toLocaleString('en-LK')}`;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Plain-language reasons the first journey was recommended. Expects a ranked list. */
export function explainRecommendation(ranked: ScoredJourney[], priority: Priority): string[] {
  if (ranked.length === 0) return [];
  const top = ranked[0];
  const others = ranked.slice(1);
  const label = PRIORITY_LABELS[priority];

  if (others.length === 0) {
    return [
      `This is the only route found between these stops in the sample network, ` +
        `so it is recommended whichever priority you pick.`,
    ];
  }

  const next = others[0];
  const fastest = Math.min(...ranked.map((j) => j.durationMin));
  const cheapest = Math.min(...ranked.map((j) => j.costLkr));
  const mostReliable = Math.max(...ranked.map((j) => j.reliability));
  const fewest = Math.min(...ranked.map((j) => j.transfers));

  const lines: string[] = [];

  switch (priority) {
    case 'fastest':
      lines.push(
        top.durationMin === fastest
          ? `It is the quickest option at about ${formatMinutes(top.durationMin)}, ` +
              `${formatMinutes(next.durationMin - top.durationMin)} faster than the next best.`
          : `It balances speed against the other factors: about ${formatMinutes(top.durationMin)}.`,
      );
      break;
    case 'cheapest':
      lines.push(
        top.costLkr === cheapest
          ? `It is the cheapest option at an estimated ${formatLkr(top.costLkr)}, ` +
              `${formatLkr(next.costLkr - top.costLkr)} less than the next best.`
          : `It keeps the fare low at an estimated ${formatLkr(top.costLkr)} while limiting other downsides.`,
      );
      break;
    case 'reliable':
      lines.push(
        top.reliability === mostReliable
          ? `It has the best estimated reliability at ${formatPercent(top.reliability)}, ` +
              `compared with ${formatPercent(next.reliability)} for the next best.`
          : `It offers a strong reliability of ${formatPercent(top.reliability)} without large trade-offs.`,
      );
      break;
    default: {
      const strengths: string[] = [];
      if (top.durationMin === fastest) strengths.push('the shortest time');
      if (top.costLkr === cheapest) strengths.push('the lowest cost');
      if (top.reliability === mostReliable) strengths.push('the best reliability');
      if (top.transfers === fewest) strengths.push('the fewest transfers');
      lines.push(
        strengths.length > 0
          ? `It gives the best overall balance and is best on ${strengths.join(' and ')}.`
          : `It gives the best overall balance, with no single metric far from the best.`,
      );
    }
  }

  // Honest trade-offs against the best value in each metric.
  const tradeoffs: string[] = [];
  if (priority !== 'fastest' && top.durationMin > fastest)
    tradeoffs.push(`${formatMinutes(top.durationMin - fastest)} slower than the fastest option`);
  if (priority !== 'cheapest' && top.costLkr > cheapest)
    tradeoffs.push(`${formatLkr(top.costLkr - cheapest)} more than the cheapest option`);
  if (priority !== 'reliable' && top.reliability < mostReliable)
    tradeoffs.push(
      `${Math.round((mostReliable - top.reliability) * 100)} points less reliable than the best option`,
    );
  if (top.transfers > fewest)
    tradeoffs.push(`${plural(top.transfers - fewest, 'more transfer')} than the simplest option`);

  lines.push(
    tradeoffs.length > 0
      ? `Trade-offs: it is ${tradeoffs.join(', ')}.`
      : `There are no trade-offs against the other options on any metric.`,
  );

  lines.push(
    `Ranked using the "${label}" weights, it scores ${top.matchScore}/100 versus ` +
      `${next.matchScore}/100 for the runner-up.`,
  );
  return lines;
}
