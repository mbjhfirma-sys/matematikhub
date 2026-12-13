// Pure projection from a window of a student's own real `exercise_instances`
// rows (learning-experience directive §4) onto the three honest outcome
// categories a completed generated-practice question can fall into. Never
// infers anything beyond what the instance itself already persisted
// (hintUsed, studentState.wrongAttempts) — no fabricated evidence.

export type PracticeRoundInstanceEvidence = {
  isComplete: boolean;
  hintUsed: boolean;
  studentState: Record<string, unknown>;
};

export type PracticeRoundSummary = {
  completedCount: number;
  firstTryCount: number;
  retriedCount: number;
  assistedCount: number;
};

export function summarizePracticeRoundInstances(instances: PracticeRoundInstanceEvidence[]): PracticeRoundSummary {
  const summary: PracticeRoundSummary = { completedCount: 0, firstTryCount: 0, retriedCount: 0, assistedCount: 0 };
  for (const instance of instances) {
    if (!instance.isComplete) continue;
    summary.completedCount++;
    const wrongAttempts = typeof instance.studentState.wrongAttempts === "number" ? instance.studentState.wrongAttempts : 0;
    // A hinted completion counts as assisted even if it also had wrong
    // attempts — these are mutually exclusive buckets, not independent
    // flags, so a single question is never counted twice.
    if (instance.hintUsed) summary.assistedCount++;
    else if (wrongAttempts > 0) summary.retriedCount++;
    else summary.firstTryCount++;
  }
  return summary;
}
