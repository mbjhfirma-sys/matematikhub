export type CompletionCounts = { correctCount: number | null; totalCount: number | null };

// Learning-integrity corrective pass: an ungraded write (correctCount ===
// null — markStepRead's own case) must never erase a previously GRADED
// completion's score. Today's UI never calls markStepRead on a graded
// block id (every call site gates on blockType first), but that's a
// client-side convention, not a server-side guarantee — this function is
// the actual enforcement, independent of which call site reaches it. A
// graded write (correctCount !== null) always applies, including a retry
// that produces a different score than before.
//
// Kept in its own plain module, not content-block-actions.ts: that file
// has a top-level "use server" directive, which requires every exported
// binding to be an async function — a sync pure helper exported from
// there breaks every server action in the file at runtime.
export function resolveCompletionWrite(existing: CompletionCounts | null, incoming: CompletionCounts): CompletionCounts {
  if (incoming.correctCount === null && existing?.correctCount != null) return existing;
  return incoming;
}
