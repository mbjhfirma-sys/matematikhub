# Claude Code educational review reports

One JSON file per exercise family (`<familyId>.json`), produced by a Claude Code development
session reviewing that family's manuscript, lesson context, and generated examples — the
subscription-based alternative to the Anthropic-API reviewer in `src/lib/exercise-generation/
quality/ai-review.ts`. Schema: `claudeCodeReviewReportSchema` in
`src/lib/exercise-generation/quality/claude-code-review.ts`.

**These files are the real checkpoint.** A family with a valid report here (matching content
hash, current review policy version) has already been reviewed — a future session should skip
it, not re-review it. A report whose `contentHash` no longer matches the family's current code is
automatically treated as stale and rejected by `apply-claude-code-reviews.ts`.

**Writing a report does not publish anything.** It's a plain data file — turning it into a real
approval decision requires running `tools/curriculum-pipeline/apply-claude-code-reviews.ts`
separately, which independently re-verifies the content hash and re-runs the deterministic math
gate before ever trusting the report's own verdict.

Workflow:
1. `node --env-file=.env --import tsx tools/curriculum-pipeline/dump-review-input.ts <familyId>`
   — prints the manuscript, lesson context, 3 generated examples, and the math-verification
   result for one family.
2. Review it against: manuscript alignment, Danish language quality, mathematical notation in
   the text, hint quality, explanation quality, misconception-feedback coverage, general
   pedagogical value. Do NOT re-judge mathematical correctness — the math-verification result is
   authoritative.
3. Write `<familyId>.json` here matching the schema exactly, using the `contentHash` and
   `generatorVersion` from step 1's output, `reviewPolicyVersion` from the same output.
4. Run `apply-claude-code-reviews.ts` (optionally with specific family ids) to ingest.
