export interface DeckMeta {
  title: string;
  subtitle: string;
  tagline: string;
  eyebrow: string;
  course: string;
  team: string;
  readingNote: string;
  footer: string;
}

export interface Act {
  id: string;
  label: string;
  title: string;
  blurb: string;
}

export interface VisualItem {
  [key: string]: any;
}

export interface Visual {
  kind: string;
  caption?: string;
  items?: VisualItem[];
  extra?: VisualItem[];
  labels?: Record<string, string>;
  exp?: string;
  [key: string]: any;
}

export interface Slide {
  id: string;
  act: string;
  kicker: string;
  title: string;
  lead: string;
  body?: string[];
  bullets?: { title: string; text: string }[];
  callout?: { label: string; text: string } | null;
  notes?: string;
  visual: Visual;
}

export interface GlossaryItem {
  term: string;
  plain: string;
}

export interface SourceLink {
  label: string;
  href: string;
}

export interface Deck {
  meta: DeckMeta;
  acts: Act[];
  slides: Slide[];
  glossary: GlossaryItem[];
  sources: SourceLink[];
}

export interface CellStat {
  demo: number;
  n: number;
  succ: number;
}

export interface CheckpointResult {
  step: number;
  seed42?: number;
  seed43?: number;
}

export interface Experiment {
  id: string;
  short: string;
  name: string;
  date: string;
  run: string;
  code: string;
  dataset: string;
  datasetShort: string;
  attempts: number;
  saved: number;
  savedAdded?: number;
  saveRate: number | null;
  envs: number | null;
  collectSeed: number | null;
  episodes: number;
  frames: number;
  updates: number;
  epochs: number;
  wall: string;
  finalLoss: number;
  finalLossLabel: string;
  checkpoints: CheckpointResult[];
  rollout: { s42: { n: number; succ: number } | null; s43: { n: number; succ: number } | null };
  pooled: { n: number; succ: number; rate: number; ci: [number, number] };
  verification: { blue: number; pink: number; light: number; audit: string | null };
  demoCells: Record<string, CellStat>;
  pooledFromLogs?: Record<string, { n: number; succ: number }>;
}

export interface CoveragePack {
  episodes: number;
  strict: {
    blue: Record<string, number>;
    pink: Record<string, number>;
    light: Record<string, number>;
  };
  boundaryOutside: { blue: number; pink: number; light: number };
  fold: {
    blue: Record<string, number>;
    pink: Record<string, number>;
    light: Record<string, number>;
  };
  points: { blue: [number, number][]; pink: [number, number][]; light: [number, number][] };
}

export interface Trial {
  i: number;
  ok: number;
  bx: number;
  by: number;
  px: number;
  py: number;
  I: number;
  T: number;
}

export interface ProjectData {
  generated: string;
  experiments: Experiment[];
  datasets: Record<string, { episodes: number; frames: number; fps: number; framesPerEpisode: number }>;
  coverage: { v2: CoveragePack; v3: CoveragePack };
  trials: Record<'exp3' | 'exp4', { s42: Trial[]; s43: Trial[] }>;
  loss: { exp3: [number, number][]; exp4: [number, number][] };
}
