/**
 * Theoretical vs. observed (frequentist) probability for Probability
 * Simulator (`probability_task`) — same single-source-of-truth rule as
 * triangle-task.ts/statistics-task.ts: the trial sequence is a fixed,
 * given dataset (like graph_task's targetPoints), never a per-request
 * random draw, so the "correct" observed frequency is always re-derivable
 * from it rather than stored separately. theoreticalProbability is the
 * model's own stated assumption (e.g. "we assume the coin is fair"), not
 * something derived from the trials — exactly how HF-MAT-C-22-10's own
 * manuscript treats it ("Vi går ud fra, at mønten er fair... Den teoretiske
 * sandsynlighed... følger af den model, vi har valgt, inden vi udfører
 * forsøget").
 */

export type ProbabilityStatKey = "frequency" | "theoretical";

export type ProbabilityTaskGivens = {
  trials: string[];
  successLabel: string;
  theoreticalProbability: number;
};

export function computeObservedFrequency(trials: string[], successLabel: string): number {
  if (trials.length === 0) return NaN;
  const count = trials.filter((t) => t === successLabel).length;
  return count / trials.length;
}

export function computeProbabilityStat(g: ProbabilityTaskGivens, stat: ProbabilityStatKey): number {
  return stat === "frequency" ? computeObservedFrequency(g.trials, g.successLabel) : g.theoreticalProbability;
}

export function validateProbabilityAnswer(g: ProbabilityTaskGivens, stat: ProbabilityStatKey, submittedValue: number, toleranceAbs = 0.01): boolean {
  if (!Number.isFinite(submittedValue)) return false;
  const correct = computeProbabilityStat(g, stat);
  if (!Number.isFinite(correct)) return false;
  return Math.abs(submittedValue - correct) <= toleranceAbs;
}

// A mechanically-generated explanation line per step — never hand-authored,
// so it can't drift from computeProbabilityStat's own arithmetic.
export function explainProbabilityStat(g: ProbabilityTaskGivens, stat: ProbabilityStatKey, successLabelDa: string): string {
  if (stat === "theoretical") {
    const pct = Math.round(g.theoreticalProbability * 1000) / 10;
    return `Den teoretiske sandsynlighed følger af modellen (ikke af forsøget): ${g.theoreticalProbability} (${pct}%).`;
  }
  const count = g.trials.filter((t) => t === g.successLabel).length;
  const freq = computeObservedFrequency(g.trials, g.successLabel);
  const rounded = Math.round(freq * 1000) / 1000;
  const pct = Math.round(freq * 1000) / 10;
  return `Observeret frekvens af ${successLabelDa} = ${count} / ${g.trials.length} = ${rounded} (${pct}%).`;
}
