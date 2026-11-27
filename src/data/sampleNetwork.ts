import type { Connection, Mode, Stop } from '../types';

/**
 * SAMPLE DATA ONLY.
 * Stop names are real places around Colombo and its suburbs, but every line, travel time,
 * fare and reliability value below is invented for demonstration. Nothing here comes from
 * the Sri Lanka Transport Board, Sri Lanka Railways or any live feed.
 */
export const DATA_DISCLAIMER =
  'Sample estimates only. Travel times, fares (LKR) and reliability scores are simulated for ' +
  'demonstration and are not official or real-time Sri Lankan transport data.';

export const stops: Stop[] = [
  { id: 'fort', name: 'Colombo Fort' },
  { id: 'pettah', name: 'Pettah' },
  { id: 'maradana', name: 'Maradana' },
  { id: 'dehiwala', name: 'Dehiwala' },
  { id: 'mtlavinia', name: 'Mount Lavinia' },
  { id: 'moratuwa', name: 'Moratuwa' },
  { id: 'panadura', name: 'Panadura' },
  { id: 'kalutara', name: 'Kalutara' },
  { id: 'nugegoda', name: 'Nugegoda' },
  { id: 'maharagama', name: 'Maharagama' },
  { id: 'kottawa', name: 'Kottawa' },
  { id: 'kaduwela', name: 'Kaduwela' },
  { id: 'malabe', name: 'Malabe' },
  { id: 'kelaniya', name: 'Kelaniya' },
  { id: 'jaela', name: 'Ja-Ela' },
  { id: 'negombo', name: 'Negombo' },
  { id: 'ragama', name: 'Ragama' },
  { id: 'kadawatha', name: 'Kadawatha' },
  { id: 'gampaha', name: 'Gampaha' },
  { id: 'veyangoda', name: 'Veyangoda' },
  { id: 'kandy', name: 'Kandy' },
];

/** Compact row: [from, to, minutes, fareLkr, reliability]. */
type Row = [string, string, number, number, number];

interface Line {
  name: string;
  mode: Mode;
  rows: Row[];
}

const lines: Line[] = [
  // Trains: cheapest, but slower and more delay-prone in this sample.
  {
    name: 'Coastal Line Train',
    mode: 'train',
    rows: [
      ['fort', 'dehiwala', 30, 20, 0.9],
      ['dehiwala', 'mtlavinia', 8, 10, 0.9],
      ['mtlavinia', 'moratuwa', 18, 15, 0.9],
      ['moratuwa', 'panadura', 18, 15, 0.9],
      ['panadura', 'kalutara', 28, 20, 0.9],
    ],
  },
  // Ordinary bus: mid price, slow in traffic, steadier than the train in this sample.
  {
    name: 'Bus 100 (Galle Road)',
    mode: 'bus',
    rows: [
      ['fort', 'dehiwala', 35, 55, 0.97],
      ['dehiwala', 'mtlavinia', 10, 20, 0.97],
      ['mtlavinia', 'moratuwa', 18, 30, 0.97],
      ['moratuwa', 'panadura', 22, 35, 0.97],
      ['panadura', 'kalutara', 28, 45, 0.96],
    ],
  },
  // Expressway bus: fastest, but the most expensive.
  {
    name: 'Expressway Bus EX1',
    mode: 'bus',
    rows: [
      ['fort', 'kottawa', 28, 150, 0.92],
      ['kottawa', 'panadura', 18, 120, 0.92],
      ['panadura', 'kalutara', 15, 90, 0.92],
    ],
  },
  {
    name: 'Bus 138 (High Level Road)',
    mode: 'bus',
    rows: [
      ['pettah', 'nugegoda', 35, 45, 0.9],
      ['nugegoda', 'maharagama', 12, 25, 0.92],
      ['maharagama', 'kottawa', 14, 25, 0.92],
    ],
  },
  {
    name: 'Bus 177 (Kaduwela Road)',
    mode: 'bus',
    rows: [
      ['pettah', 'kaduwela', 50, 60, 0.8],
      ['kaduwela', 'malabe', 14, 25, 0.85],
    ],
  },
  {
    name: 'Bus 255 (Cross Link)',
    mode: 'bus',
    rows: [['malabe', 'kottawa', 20, 30, 0.85]],
  },
  {
    name: 'Bus 174 (Link)',
    mode: 'bus',
    rows: [['nugegoda', 'dehiwala', 25, 35, 0.85]],
  },
  {
    name: 'Bus 235 (Link)',
    mode: 'bus',
    rows: [['kaduwela', 'kelaniya', 28, 35, 0.82]],
  },
  {
    name: 'Main Line Train',
    mode: 'train',
    rows: [
      ['fort', 'maradana', 6, 10, 0.92],
      ['maradana', 'ragama', 20, 25, 0.9],
      ['ragama', 'gampaha', 14, 20, 0.9],
      ['gampaha', 'veyangoda', 12, 20, 0.9],
      ['veyangoda', 'kandy', 145, 120, 0.88],
    ],
  },
  {
    name: 'Puttalam Line Train',
    mode: 'train',
    rows: [
      ['maradana', 'kelaniya', 20, 20, 0.9],
      ['kelaniya', 'jaela', 22, 25, 0.9],
      ['jaela', 'negombo', 30, 30, 0.9],
    ],
  },
  {
    name: 'Bus 187 (Negombo Road)',
    mode: 'bus',
    rows: [
      ['pettah', 'kelaniya', 24, 45, 0.94],
      ['kelaniya', 'jaela', 18, 35, 0.94],
      ['jaela', 'negombo', 22, 45, 0.94],
    ],
  },
  {
    name: 'Bus 1 (Kandy Road Express)',
    mode: 'bus',
    rows: [
      ['pettah', 'kadawatha', 30, 70, 0.95],
      ['kadawatha', 'gampaha', 18, 50, 0.95],
      ['gampaha', 'veyangoda', 16, 50, 0.95],
      ['veyangoda', 'kandy', 130, 160, 0.93],
    ],
  },
  {
    name: 'Bus 2 (Link)',
    mode: 'bus',
    rows: [['kadawatha', 'ragama', 15, 20, 0.88]],
  },
  {
    name: 'Walking link',
    mode: 'walk',
    rows: [['fort', 'pettah', 8, 0, 0.99]],
  },
];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const connections: Connection[] = lines.flatMap((line) =>
  line.rows.map(([from, to, minutes, fareLkr, reliability]) => ({
    id: `${slug(line.name)}:${from}-${to}`,
    from,
    to,
    line: line.name,
    mode: line.mode,
    minutes,
    fareLkr,
    reliability,
  })),
);
