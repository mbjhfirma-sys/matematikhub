/**
 * Descriptive statistics for Statistics Explorer (`statistics_task`) — one
 * module shared by the server action (grading), the deterministic
 * publish-gate (validate.ts), and the client component (dot-plot layout +
 * step text), following the same rule as triangle-task.ts: the question
 * text, the diagram, and the correctness check are all pure functions of
 * the same dataset, never a separately-authored answer key.
 *
 * Quartiles specifically follow the HF C "formelsamling" method exactly —
 * the median of the lower/upper half, excluding the centre observation
 * when the count is odd — NOT a generic statistics-library convention
 * (the lesson's own manuscript explicitly warns digital tools may differ:
 * "Digitale værktøjer kan anvende lidt forskellige kvartildefinitioner...
 * Ved første skriftlige delprøve skal vi følge formelsamlingens metode").
 * Verified against both of that lesson's own worked examples in
 * tests/statistics-task.test.ts.
 */

export type StatKey = "mean" | "median" | "q1" | "q3" | "range" | "iqr";

export const STAT_NAME_DA: Record<StatKey, string> = {
  mean: "middelværdien",
  median: "medianen",
  q1: "nedre kvartil (Q1)",
  q3: "øvre kvartil (Q3)",
  range: "variationsbredden",
  iqr: "kvartilbredden",
};

// Average of the two middle values when even, the single middle value when
// odd — applied recursively to the lower/upper half for quartiles, exactly
// as the manuscript describes ("kvartilerne bestemmes som medianerne for
// observationerne henholdsvis før og efter medianen").
function medianOfSorted(sorted: number[]): number {
  const n = sorted.length;
  if (n === 0) return NaN;
  const mid = Math.floor(n / 2);
  return n % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

export function toSorted(dataset: number[]): number[] {
  return [...dataset].sort((a, b) => a - b);
}

export function computeMean(dataset: number[]): number {
  return dataset.reduce((sum, v) => sum + v, 0) / dataset.length;
}

export function computeMedian(dataset: number[]): number {
  return medianOfSorted(toSorted(dataset));
}

// The centre observation is excluded from both halves when the count is
// odd (manuscript: "Når antallet er ulige, medregner vi altså ikke den
// centrale observation i nogen af de to halvdele") — included in neither
// half naturally when the count is even, since there is no single centre
// observation to exclude.
export function computeQuartiles(dataset: number[]): { q1: number; median: number; q3: number } {
  const sorted = toSorted(dataset);
  const n = sorted.length;
  const mid = Math.floor(n / 2);
  const lowerHalf = sorted.slice(0, mid);
  const upperHalf = n % 2 === 0 ? sorted.slice(mid) : sorted.slice(mid + 1);
  return { q1: medianOfSorted(lowerHalf), median: medianOfSorted(sorted), q3: medianOfSorted(upperHalf) };
}

export function computeRange(dataset: number[]): number {
  const sorted = toSorted(dataset);
  return sorted[sorted.length - 1] - sorted[0];
}

export function computeIQR(dataset: number[]): number {
  const { q1, q3 } = computeQuartiles(dataset);
  return q3 - q1;
}

export function computeStat(dataset: number[], stat: StatKey): number {
  switch (stat) {
    case "mean":
      return computeMean(dataset);
    case "median":
      return computeQuartiles(dataset).median;
    case "q1":
      return computeQuartiles(dataset).q1;
    case "q3":
      return computeQuartiles(dataset).q3;
    case "range":
      return computeRange(dataset);
    case "iqr":
      return computeIQR(dataset);
  }
}

export function validateStatisticsAnswer(dataset: number[], stat: StatKey, submittedValue: number, toleranceAbs = 0.05): boolean {
  if (!Number.isFinite(submittedValue) || dataset.length === 0) return false;
  const correct = computeStat(dataset, stat);
  if (!Number.isFinite(correct)) return false;
  return Math.abs(submittedValue - correct) <= toleranceAbs;
}

// A short, mechanically-generated worked line per statistic — never
// hand-authored, so it can't drift from computeStat's own arithmetic.
export function explainStat(dataset: number[], stat: StatKey): string {
  const sorted = toSorted(dataset);
  const value = computeStat(dataset, stat);
  const rounded = Math.round(value * 100) / 100;
  switch (stat) {
    case "mean": {
      const sum = dataset.reduce((s, v) => s + v, 0);
      return `Middelværdi = (${dataset.join(" + ")}) / ${dataset.length} = ${sum} / ${dataset.length} = ${rounded}.`;
    }
    case "median": {
      const n = sorted.length;
      const mid = Math.floor(n / 2);
      return n % 2 === 0
        ? `Sorteret: ${sorted.join(", ")}. Median = (${sorted[mid - 1]} + ${sorted[mid]}) / 2 = ${rounded}.`
        : `Sorteret: ${sorted.join(", ")}. Median = den midterste observation = ${rounded}.`;
    }
    case "q1": {
      const mid = Math.floor(sorted.length / 2);
      const lowerHalf = sorted.slice(0, mid);
      return `Nederste halvdel: ${lowerHalf.join(", ")}. Q1 = medianen af denne halvdel = ${rounded}.`;
    }
    case "q3": {
      const n = sorted.length;
      const mid = Math.floor(n / 2);
      const upperHalf = n % 2 === 0 ? sorted.slice(mid) : sorted.slice(mid + 1);
      return `Øverste halvdel: ${upperHalf.join(", ")}. Q3 = medianen af denne halvdel = ${rounded}.`;
    }
    case "range":
      return `Variationsbredde = størst − mindst = ${sorted[sorted.length - 1]} − ${sorted[0]} = ${rounded}.`;
    case "iqr": {
      const { q1, q3 } = computeQuartiles(dataset);
      return `Kvartilbredde = Q3 − Q1 = ${q3} − ${q1} = ${rounded}.`;
    }
  }
}
