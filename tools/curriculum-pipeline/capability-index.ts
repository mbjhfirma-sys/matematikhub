/**
 * "MATHHUB — FUTURE CURRICULUM READINESS" directive — closes the one
 * concrete gap identified in `docs/mathhub-master-prompt/
 * MATHHUB_B_A_CURRICULUM_READINESS.md`'s architecture audit: every
 * exercise family already carries a mandatory `requiredConcepts` field
 * (it's non-optional on `ExerciseFamilyDefinition` — confirmed by
 * reading `types.ts` directly, so all 153 currently registered families
 * have one), but nothing ever reads it back — there was no way to ask
 * "does this platform already have mathematical capability X?" other
 * than reading family source files by hand, which is exactly what this
 * session did, by hand, at the start of every new chapter (e.g. reading
 * `triangle-task.ts` directly before writing chapter 17's own families).
 *
 * This script does NOT add new authoring work or a new schema — it only
 * indexes data every family already declares. Two modes:
 *
 *   node --env-file=.env --import tsx tools/curriculum-pipeline/capability-index.ts
 *     Regenerates docs/mathhub-master-prompt/capability-index.json (one
 *     entry per registered family: familyId, generatorVersion,
 *     supportedLessonCodes, requiredConcepts, pedagogicalPurpose,
 *     initialStage, hasReferenceCheck, hasMisconceptionFeedback,
 *     hasBoundaryParams) and prints a short summary.
 *
 *   node --env-file=.env --import tsx tools/curriculum-pipeline/capability-index.ts --search <term> [term2 ...]
 *     Case-insensitive substring search across familyId + requiredConcepts
 *     + supportedLessonCodes for each term, prints matching families
 *     (which concept matched, which lesson codes it already serves) —
 *     the "does X already exist?" check this directive asked for, in
 *     seconds instead of a manual source read. Does not write the file.
 *
 * No database connection needed — families are pure, statically
 * registered modules (`registerAllFamilies`/`listFamilies`), so this
 * runs the same way `node --import tsx` would for any plain script, env
 * file optional.
 */
import { writeFileSync } from "node:fs";
import path from "node:path";
import { listFamilies } from "../../src/lib/exercise-generation/registry";
import { registerAllFamilies } from "../../src/lib/exercise-generation/families/index";

const OUT_PATH = path.join(__dirname, "../../docs/mathhub-master-prompt/capability-index.json");

type CapabilityEntry = {
  familyId: string;
  generatorVersion: string;
  supportedLessonCodes: readonly string[];
  requiredConcepts: readonly string[];
  pedagogicalPurpose: readonly string[];
  initialStage: string;
  hasReferenceCheck: boolean;
  hasMisconceptionFeedback: boolean;
  hasBoundaryParams: boolean;
};

function buildIndex(): CapabilityEntry[] {
  registerAllFamilies();
  return listFamilies()
    .map((family) => ({
      familyId: family.familyId,
      generatorVersion: family.generatorVersion,
      supportedLessonCodes: family.supportedLessonCodes,
      requiredConcepts: family.requiredConcepts,
      pedagogicalPurpose: family.pedagogicalPurpose,
      initialStage: family.initialStage,
      hasReferenceCheck: typeof family.referenceCheck === "function",
      hasMisconceptionFeedback: typeof family.buildMisconceptionFeedbackDa === "function",
      hasBoundaryParams: typeof family.boundaryParams === "function",
    }))
    .sort((a, b) => a.familyId.localeCompare(b.familyId));
}

function searchMode(terms: string[]): void {
  const index = buildIndex();
  for (const term of terms) {
    const needle = term.toLowerCase();
    const matches = index.filter(
      (entry) =>
        entry.familyId.toLowerCase().includes(needle) ||
        entry.requiredConcepts.some((c) => c.toLowerCase().includes(needle)) ||
        entry.supportedLessonCodes.some((c) => c.toLowerCase().includes(needle)),
    );
    console.log(`\n--- "${term}": ${matches.length} match(es) ---`);
    for (const m of matches) {
      console.log(`  ${m.familyId}  [${m.supportedLessonCodes.join(", ")}]`);
      console.log(`    concepts: ${m.requiredConcepts.join(", ")}`);
    }
    if (matches.length === 0) console.log("  (no existing family declares this concept — likely a genuine new capability to build)");
  }
}

function main() {
  const args = process.argv.slice(2);
  if (args[0] === "--search") {
    searchMode(args.slice(1));
    return;
  }

  const index = buildIndex();
  writeFileSync(OUT_PATH, JSON.stringify(index, null, 2) + "\n");

  const allConcepts = new Set(index.flatMap((e) => e.requiredConcepts));
  console.log(`Wrote ${OUT_PATH}`);
  console.log(`${index.length} registered families, ${allConcepts.size} distinct requiredConcepts tags.`);
  console.log(`Families with an independent referenceCheck: ${index.filter((e) => e.hasReferenceCheck).length}/${index.length}`);
  console.log(`Families with misconception feedback: ${index.filter((e) => e.hasMisconceptionFeedback).length}/${index.length}`);
}

main();
