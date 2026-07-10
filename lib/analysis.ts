import { Concern, PRODUCTS, Product, RoutineStep } from "../data/products";

export interface Metrics {
  hydration: number;
  redness: number;
  texture: number;
  glow: number;
}

export type Trend = "improving" | "steady" | "declining";

export interface MetricRead {
  key: Concern;
  label: string;
  trend: Trend;
  deltaPct: number | null;
}

export interface Era {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
}

export interface ScanResult {
  scanNumber: number;
  metrics: Metrics;
  reads: MetricRead[];
  era: Era;
  topConcerns: Concern[];
  glowScore: number;
  glowDelta: number | null;
}

// Score of the skin's current state, not the face. Progress framing only:
// it exists to climb scan-over-scan, never to compare people.
export function glowScoreOf(metrics: Metrics): number {
  return Math.round(
    (metrics.hydration + metrics.redness + metrics.texture + metrics.glow) / 4
  );
}

const ERAS: Era[] = [
  {
    id: "reset",
    title: "Reset era",
    subtitle: "we're starting fresh — no judgment, just a baseline",
    badge: "baseline locked in",
  },
  {
    id: "dewy-rebuild",
    title: "Dewy rebuild",
    subtitle: "barrier's healing — keep it boring, keep it gentle",
    badge: "barrier repair arc",
  },
  {
    id: "glass-loading",
    title: "Glass skin loading",
    subtitle: "consistency is paying off — do not add new products now",
    badge: "momentum era",
  },
  {
    id: "glow-maintenance",
    title: "Glow maintenance",
    subtitle: "you built the routine — now protect the streak",
    badge: "maintenance mode",
  },
];

// Higher is better for every metric; redness is stored inverted (calmness).
const BASELINE: Metrics = { hydration: 46, redness: 42, texture: 55, glow: 44 };

function jitter(seed: number, range: number): number {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return (x - Math.floor(x)) * range * 2 - range;
}

export function metricsForScan(scanNumber: number, seed: number): Metrics {
  const gain = (per: number) => Math.min(92, per * (scanNumber - 1));
  return {
    hydration: Math.round(
      Math.min(92, BASELINE.hydration + gain(7) + jitter(seed + 1, 3))
    ),
    redness: Math.round(
      Math.min(90, BASELINE.redness + gain(6) + jitter(seed + 2, 3))
    ),
    texture: Math.round(
      Math.min(88, BASELINE.texture + gain(3) + jitter(seed + 3, 3))
    ),
    glow: Math.round(
      Math.min(90, BASELINE.glow + gain(5) + jitter(seed + 4, 3))
    ),
  };
}

const LABELS: Record<Concern, string> = {
  hydration: "Hydration",
  redness: "Redness",
  texture: "Texture",
  glow: "Glow",
};

function trendOf(now: number, prev: number | null): { trend: Trend; deltaPct: number | null } {
  if (prev === null) return { trend: "steady", deltaPct: null };
  const delta = Math.round(((now - prev) / prev) * 100);
  if (delta >= 3) return { trend: "improving", deltaPct: delta };
  if (delta <= -3) return { trend: "declining", deltaPct: delta };
  return { trend: "steady", deltaPct: delta };
}

export function analyze(
  scanNumber: number,
  seed: number,
  previous: Metrics | null
): ScanResult {
  const metrics = metricsForScan(scanNumber, seed);
  const keys: Concern[] = ["hydration", "redness", "texture", "glow"];

  const reads: MetricRead[] = keys.map((key) => {
    const { trend, deltaPct } = trendOf(
      metrics[key],
      previous ? previous[key] : null
    );
    return { key, label: LABELS[key], trend, deltaPct };
  });

  const era =
    scanNumber <= 1
      ? ERAS[0]
      : scanNumber <= 3
        ? ERAS[1]
        : scanNumber <= 5
          ? ERAS[2]
          : ERAS[3];

  const topConcerns = [...keys].sort((a, b) => metrics[a] - metrics[b]).slice(0, 2);

  const glowScore = glowScoreOf(metrics);
  const glowDelta = previous ? glowScore - glowScoreOf(previous) : null;

  return { scanNumber, metrics, reads, era, topConcerns, glowScore, glowDelta };
}

export interface RoutineItem {
  step: RoutineStep;
  stepLabel: string;
  when: "am" | "pm" | "both";
  product: Product;
  why: string;
}

const STEP_LABELS: Record<RoutineStep, string> = {
  cleanser: "Cleanse",
  serum: "Treat",
  moisturizer: "Moisturize",
  sunscreen: "Protect",
  treatment: "Rescue",
};

function pick(step: RoutineStep, concerns: Concern[]): Product {
  const candidates = PRODUCTS.filter((p) => p.step === step);
  const scored = candidates
    .map((p) => ({
      p,
      score: p.concerns.filter((c) => concerns.includes(c)).length,
    }))
    .sort((a, b) => b.score - a.score || a.p.priceUsd - b.p.priceUsd);
  return scored[0].p;
}

export function buildRoutine(topConcerns: Concern[]): RoutineItem[] {
  const cleanser = pick("cleanser", topConcerns);
  const serum = pick("serum", topConcerns);
  const moisturizer = pick("moisturizer", topConcerns);
  const sunscreen = pick("sunscreen", topConcerns);

  const why: Record<Concern, string> = {
    hydration: "your hydration read low — this pulls water in and keeps it there",
    redness: "targets the visible redness from your scan",
    texture: "smooths the uneven texture your scan picked up",
    glow: "brings back the glow your scan says is hiding",
  };

  return [
    {
      step: "cleanser",
      stepLabel: STEP_LABELS.cleanser,
      when: "both",
      product: cleanser,
      why: "gentle base so nothing else gets undone",
    },
    {
      step: "serum",
      stepLabel: STEP_LABELS.serum,
      when: "pm",
      product: serum,
      why: why[topConcerns[0]],
    },
    {
      step: "moisturizer",
      stepLabel: STEP_LABELS.moisturizer,
      when: "both",
      product: moisturizer,
      why: why[topConcerns.includes("hydration") ? "hydration" : topConcerns[0]],
    },
    {
      step: "sunscreen",
      stepLabel: STEP_LABELS.sunscreen,
      when: "am",
      product: sunscreen,
      why: "non-negotiable — protects every gain on this card",
    },
  ];
}
