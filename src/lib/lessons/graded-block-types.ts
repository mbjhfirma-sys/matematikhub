// Block types with their own dedicated grading action
// (submitKnowledgeCheckAnswer / submitQuizSet / submitInteractiveExercise)
// — a submission to one of these must go through that action, never
// through markStepRead's plain "advance past an ungraded step" path. Kept
// in its own plain module (not content-block-actions.ts, which carries
// "use server") so it stays unit-testable and so a sync export here can
// never again break that file's server actions at runtime.
const GRADED_SERVER_BLOCK_TYPES = new Set(["knowledge_check", "quiz_set", "interactive_exercise"]);

export function isGradedServerBlockType(blockType: string): boolean {
  return GRADED_SERVER_BLOCK_TYPES.has(blockType);
}
