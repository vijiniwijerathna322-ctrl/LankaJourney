# LankaJourney

Compare Sri Lankan public transport journeys by **estimated time, cost, transfers and reliability**, ranked for what matters to you, with a plain-language explanation of why the top option was recommended.

> **Sample data only.** Every travel time, fare (LKR) and reliability score in this project is simulated for demonstration. None of it is official or real-time data from Sri Lanka Transport Board, Sri Lanka Railways or any operator. The app shows this label on screen at all times.

## Screenshots

Colombo Fort to Panadura, ranked for **Shortest time** (sample data):

![LankaJourney on desktop](docs/screenshot-desktop.png)

<img src="docs/screenshot-mobile.png" alt="LankaJourney on mobile" width="300">

## Challenge goal

BuildX Challenge 04: *Intelligent Public Transport Reliability and Journey Planning.*
Help public transport users compare journey options by estimated travel time, cost, number of transfers and service reliability, with recommendations that respond to the user's selected priority and explain themselves.

## MVP features

- Sample transport network modelled as a graph: **21 stops, 38 connections, 13 lines** (trains, buses, one walking link).
- Choose a start and destination stop (with a swap button).
- Finds up to **5 alternative journeys** per trip and shows duration, cost, transfers and reliability for each.
- Four priorities: **Shortest time, Lowest cost, Better reliability, Balanced.** Changing the priority re-ranks instantly.
- Plain-language **"Why Option 1?"** explanation, including honest trade-offs against the best value in each metric.
- Clear messages for a missing start/destination, identical start and destination, and no-route cases.
- Schematic route view (coloured rail per line, no map API), responsive layout, light/dark theme.
- Frontend only: no backend, no paid services.

## Run it

Requires Node 18+.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
npm run preview  # serve the production build
```

## Project structure

```
src/
  types.ts                  shared types (Stop, Connection, Journey, Priority...)
  data/sampleNetwork.ts     SAMPLE stops, lines and connections + disclaimer text
  graph/graph.ts            TransitGraph: undirected weighted adjacency list
  search/routeSearch.ts     Dijkstra, alternatives, journey metrics
  ranking/scoring.ts        priority weights, normalisation, ranking
  ranking/explain.ts        plain-language explanations + formatters
  components/               EstimateBanner, StopSelect, PriorityPicker,
                            JourneyCard, RouteDiagram
  App.tsx, main.tsx, styles.css
```

## Graph and search approach

**Graph.** Stops are nodes. Each connection is an undirected edge on a named line (for example "Coastal Line Train") carrying `minutes`, `fareLkr` and `reliability` (0-1). Changing from one line to another during a trip counts as a **transfer**.

**Search.** `findJourneys` uses Dijkstra's algorithm over *(stop, line you arrived on)* states, so a transfer can carry its own cost. It then builds alternatives in three steps:

1. Run Dijkstra once per cost profile: shortest time, lowest fare, highest reliability (edge cost `-ln(reliability)`), and fewest transfers.
2. For each route found, ban each of its connections in turn and search again. This edge-exclusion trick is a simple take on k-shortest paths and surfaces near-alternatives.
3. Clean up: drop routes that re-board a line they already used, keep only the fastest route per distinct sequence of lines, drop routes more than 2.5x slower than the fastest or with more than 4 transfers, and keep at most 5.

**Journey metrics** (assumptions are constants in `routeSearch.ts`):

| Metric | Calculation |
|---|---|
| Duration | sum of hop minutes + 10 min wait per transfer |
| Cost | sum of hop fares (walking is free) |
| Transfers | number of line changes |
| Reliability | product of hop reliabilities x 0.97 per transfer |

## Ranking approach

Each metric is min-max normalised across the candidate journeys so the best value gets 0 and the worst gets 1 (reliability is inverted, so higher reliability is better). The penalty is a weighted sum, and the match score shown on each card is:

```
penalty    = w_time*time + w_cost*cost + w_transfers*transfers + w_reliability*unreliability
matchScore = round(100 * (1 - penalty))
```

The priority you pick decides the weights (`WEIGHTS` in `src/ranking/scoring.ts`):

| Priority | Time | Cost | Transfers | Reliability |
|---|---|---|---|---|
| Shortest time | **0.60** | 0.15 | 0.10 | 0.15 |
| Lowest cost | 0.15 | **0.60** | 0.10 | 0.15 |
| Better reliability | 0.15 | 0.10 | 0.15 | **0.60** |
| Balanced | 0.30 | 0.30 | 0.15 | 0.25 |

The chosen metric gets 60% of the weight, so it dominates but does not completely ignore the others (a very fast journey that is absurdly expensive can still lose). Ties are broken by the priority's main metric, then by duration. Because scores are normalised against the alternatives shown, the match score is **relative to that set of options**, not an absolute quality rating. The explanation is generated from the same numbers: it names the metric the top journey wins on, then lists its trade-offs against the best option on every other metric.

## Demo scenario: two commuters, Colombo Fort to Panadura

Same trip, different priorities (values come from the sample data):

| Option | Lines | Time | Cost | Transfers | Reliability |
|---|---|---|---|---|---|
| Expressway Bus EX1 | direct | 46 min | LKR 270 | 0 | 85% |
| Coastal Line Train | direct | 1 h 14 min | LKR 60 | 0 | 66% |
| Bus 100 (Galle Road) | direct | 1 h 25 min | LKR 140 | 0 | 89% |

- **Nimali, running late for work, picks Shortest time.** The Expressway Bus is recommended: it is about 28 minutes faster than the train, at a higher fare.
- **Kasun, a student on a tight budget, picks Lowest cost.** The Coastal Line Train is recommended at LKR 60, the cheapest by far, though it is slower and the least reliable of the three.
- A commuter who must arrive on time picks **Better reliability** and gets Bus 100 (89%), which is slower than the expressway but steadier.

Same network, same trip, three different recommendations, each explained. Try other pairs too: Pettah to Kandy, Colombo Fort to Negombo, Pettah to Kottawa.

## Sample-data limitations

- Stop names are real places, but **lines, times, fares and reliability values are invented**. Real route numbers and operators are used only as illustrative labels.
- The network covers Colombo, the south-west coast, Negombo and the Gampaha/Kandy corridor only, with 21 stops.
- Reliability is a single static number per hop. It does not model time of day, weather, delays or live conditions.
- Fares are summed per hop and do not follow real fare tables or fare stages.
- Transfer wait (10 min) and transfer reliability (0.97) are fixed assumptions. There are no timetables or frequencies.
- Journey alternatives come from a heuristic (per-profile Dijkstra plus edge exclusion), so the list is good but not a guaranteed exhaustive k-shortest-paths result.
- No automated tests are included yet.

## Possible next steps (not in the MVP)

Real timetable/GTFS import, time-of-day reliability, map view, saved trips, Sinhala and Tamil UI.
