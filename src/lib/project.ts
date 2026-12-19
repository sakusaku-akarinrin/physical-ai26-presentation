import rawData from '../data/project-data.json';
import type { CoveragePack, Experiment, ProjectData, Trial } from './types';

export const data = rawData as unknown as ProjectData;

export const ACT_COLOR: Record<string, string> = {
  act0: '#7dd3fc',
  act1: '#fbbf24',
  act2: '#5fe0a4',
  act3: '#ff86c8',
  act4: '#b3a4ff',
};

export const COLORS = {
  ink: '#eef4fb',
  ink2: '#c7d4e3',
  muted: '#8c9db2',
  faint: '#5f7183',
  blue: '#6aa8ff',
  blueDeep: '#2f6fd6',
  pink: '#ff86c8',
  pinkDeep: '#d4509c',
  amber: '#ffc76b',
  green: '#5fe0a4',
  red: '#ff7d86',
  violet: '#b3a4ff',
  line: 'rgba(148,177,209,0.16)',
};

export const EXP_ORDER = ['exp1', 'exp2', 'exp3', 'exp4'] as const;

export function expById(id: string): Experiment {
  const found = data.experiments.find((e) => e.id === id);
  if (!found) throw new Error(`Unknown experiment ${id}`);
  return found;
}

export const exp1 = expById('exp1');
export const exp2 = expById('exp2');
export const exp3 = expById('exp3');
export const exp4 = expById('exp4');

/** Cell order as displayed in a 2x2 grid: top row first (y high), then bottom row. */
export const BLUE_GRID_ROWS: string[][] = [
  ['LT', 'RT'],
  ['LB', 'RB'],
];

export const PINK_GRID_ROWS: string[][] = [
  ['LT', 'RT'],
  ['LB', 'RB'],
];

export const LIGHT_GRID_ROWS: string[][] = [
  ['LoHot', 'HiHot'],
  ['LoCool', 'HiCool'],
];

export const CELL_LABEL: Record<string, string> = {
  LB: 'left, bottom',
  RB: 'right, bottom',
  LT: 'left, top',
  RT: 'right, top',
  LoHot: 'dim, warm',
  HiHot: 'bright, warm',
  LoCool: 'dim, cool',
  HiCool: 'bright, cool',
};

export function pct(v: number, digits = 0): string {
  return `${(v * 100).toFixed(digits)}%`;
}

export function rate(succ: number, n: number): number {
  return n > 0 ? succ / n : 0;
}

/** Wilson score interval at 95% confidence. */
export function wilson(succ: number, n: number, z = 1.959964): [number, number] {
  if (n === 0) return [0, 0];
  const p = succ / n;
  const denom = 1 + (z * z) / n;
  const centre = p + (z * z) / (2 * n);
  const half = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return [Math.max(0, (centre - half) / denom), Math.min(1, (centre + half) / denom)];
}

function logFact(n: number): number {
  let out = 0;
  for (let i = 2; i <= n; i++) out += Math.log(i);
  return out;
}

function hypergeom(a: number, b: number, c: number, d: number): number {
  const n1 = a + b;
  const n2 = c + d;
  const k = a + c;
  const n = n1 + n2;
  return Math.exp(logFact(n1) + logFact(n2) + logFact(k) + logFact(n - k) - logFact(n) - logFact(a) - logFact(b) - logFact(c) - logFact(d));
}

/** Two-sided Fisher exact test for a 2x2 table [[a,b],[c,d]]. */
export function fisherExact(a: number, b: number, c: number, d: number): number {
  const pObs = hypergeom(a, b, c, d);
  const n1 = a + b;
  const n2 = c + d;
  const k = a + c;
  let p = 0;
  const lo = Math.max(0, k - n2);
  const hi = Math.min(k, n1);
  for (let x = lo; x <= hi; x++) {
    const y = k - x;
    const z = n1 - x;
    const w = n2 - y;
    const q = hypergeom(x, z, y, w);
    if (q <= pObs * 1.0000001) p += q;
  }
  return Math.min(1, p);
}

export function ciLabel(succ: number, n: number): string {
  const [lo, hi] = wilson(succ, n);
  return `${Math.round(lo * 100)}–${Math.round(hi * 100)}%`;
}

export function coveragePack(short: string): CoveragePack {
  if (short === 'v3') return data.coverage.v3;
  return data.coverage.v2;
}

export function trialsFor(expId: string, seed: 's42' | 's43'): Trial[] {
  if (expId === 'exp3') return data.trials.exp3[seed];
  if (expId === 'exp4') return data.trials.exp4[seed];
  return [];
}

export function lightCellOf(i: number, t: number): string {
  return `${i >= 5250 ? 'Hi' : 'Lo'}${t >= 4750 ? 'Hot' : 'Cool'}`;
}

export function blueCellOf(x: number, y: number): string {
  return `${x >= 8.90 ? 'R' : 'L'}${y >= 6.48 ? 'T' : 'B'}`;
}

export function pinkCellOf(x: number, y: number): string {
  return `${x >= 9.10 ? 'R' : 'L'}${y >= 6.48 ? 'T' : 'B'}`;
}

/** Compute counts for an n x n grid over the blue-cup area from v2/v3 raw points. */
export function blueGridCounts(points: [number, number][], cells: number) {
  const xMin = 8.8, xMax = 9.0, yMin = 6.38, yMax = 6.58;
  const counts: number[][] = Array.from({ length: cells }, () => Array(cells).fill(0));
  let outside = 0;
  for (const [x, y] of points) {
    if (x < xMin || x >= xMax || y < yMin || y >= yMax) {
      outside++;
      continue;
    }
    const cx = Math.min(cells - 1, Math.floor(((x - xMin) / (xMax - xMin)) * cells));
    const cy = Math.min(cells - 1, Math.floor(((y - yMin) / (yMax - yMin)) * cells));
    counts[cy][cx]++;
  }
  return { counts, outside };
}
