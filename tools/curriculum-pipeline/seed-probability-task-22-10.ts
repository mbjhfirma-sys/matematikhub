/**
 * Seeds HF-MAT-C-22-10 ("Teoretisk og frekventiel sandsynlighed") with two
 * probability_task exercises — Probability Simulator's reference
 * implementation: watch a fixed, authored sequence of coin flips reveal
 * one at a time with a running tally, then state the observed
 * (frequentist) probability and the theoretical probability — the
 * lesson's own central distinction.
 *
 * Both trial counts are the lesson's own manuscript, not invented:
 *  - 10 flips, 6 "plat" (tails) -> frequency 0.6, the manuscript's main
 *    illustrated example ("plat kommer seks gange... 0,6 eller 60 procent").
 *  - 80 trials, 24 occurrences -> frequency 0.3, the manuscript's own
 *    "Prøv selv" self-check.
 * Exact flip order isn't given by the manuscript (only the count), so one
 * valid arrangement is chosen for each — order doesn't affect frequency.
 */
import { eq, and, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, type InteractiveExerciseContent } from "../../src/lib/db/schema";
import { validateInteractiveExerciseContent } from "../../src/lib/curriculum-pipeline/validate";

const CATALOGUE_CODE = "HF-MAT-C-22-10";

function trialsWith(total: number, successes: number, successLabel: string, otherLabel: string): string[] {
  // Spread successes evenly through the sequence rather than clustering
  // them at the front — a more realistic-looking simulated run.
  const step = total / successes;
  const successIndices = new Set(Array.from({ length: successes }, (_, i) => Math.floor(i * step)));
  return Array.from({ length: total }, (_, i) => (successIndices.has(i) ? successLabel : otherLabel));
}

const EXERCISES: { titleDa: string; content: InteractiveExerciseContent }[] = [
  {
    titleDa: "Udforsk: 10 møntkast",
    content: {
      type: "interactive_exercise",
      kind: "probability_task",
      promptDa:
        "Vi antager, at mønten er fair (krone og plat er lige sandsynlige). Se simulationen af 10 møntkast, og angiv derefter den observerede og den teoretiske sandsynlighed for plat.",
      trials: trialsWith(10, 6, "T", "H"),
      successLabel: "T",
      successLabelDa: "plat",
      theoreticalProbability: 0.5,
      askFor: ["frequency", "theoretical"],
      hintDa:
        "Den observerede (frekventielle) sandsynlighed er antal 'plat' divideret med antal kast. Den teoretiske sandsynlighed kommer fra modellen (en fair mønt), ikke fra forsøget.",
    },
  },
  {
    titleDa: "Prøv selv: 80 forsøg",
    content: {
      type: "interactive_exercise",
      kind: "probability_task",
      promptDa: "En hændelse forekommer i et antal af 80 forsøg. Se forsøgsrækken, og angiv den observerede sandsynlighed.",
      trials: trialsWith(80, 24, "T", "H"),
      successLabel: "T",
      successLabelDa: "hændelsen",
      theoreticalProbability: 0.5,
      askFor: ["frequency"],
      hintDa: "Tæl, hvor mange gange hændelsen forekommer, og divider med det samlede antal forsøg (80).",
    },
  },
];

async function main() {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, CATALOGUE_CODE)).limit(1);
  if (!lesson) throw new Error(`${CATALOGUE_CODE} not found — run the HF-C import first.`);

  const allIssues: string[] = [];
  for (const ex of EXERCISES) {
    const result = validateInteractiveExerciseContent(ex.content);
    if (!result.valid) allIssues.push(...result.issues.map((i) => `${ex.titleDa} — ${i.field}: ${i.message}`));
  }
  if (allIssues.length > 0) {
    console.error("VALIDATION FAILED, nothing seeded:");
    for (const issue of allIssues) console.error(`  - ${issue}`);
    process.exit(1);
  }
  console.log("Both exercises passed the deterministic validation gate.");

  const existing = await db
    .select({ id: lessonContentBlocks.id, content: lessonContentBlocks.content })
    .from(lessonContentBlocks)
    .where(and(eq(lessonContentBlocks.lessonId, lesson.id), inArray(lessonContentBlocks.blockType, ["interactive_exercise"])));
  const ownIds = existing.filter((b) => (b.content as { kind?: string }).kind === "probability_task").map((b) => b.id);
  if (ownIds.length > 0) {
    await db.delete(lessonContentBlocks).where(inArray(lessonContentBlocks.id, ownIds));
  }

  const remaining = await db
    .select({ sortOrder: lessonContentBlocks.sortOrder })
    .from(lessonContentBlocks)
    .where(eq(lessonContentBlocks.lessonId, lesson.id));
  const maxSortOrder = remaining.length ? Math.max(...remaining.map((r) => r.sortOrder)) : 0;

  await db.insert(lessonContentBlocks).values(
    EXERCISES.map((ex, i) => ({
      lessonId: lesson.id,
      blockType: "interactive_exercise" as const,
      titleDa: ex.titleDa,
      content: ex.content,
      sortOrder: maxSortOrder + i + 1,
      publicationStatus: "published" as const,
    })),
  );

  console.log(`${CATALOGUE_CODE}: seeded and published ${EXERCISES.length} probability_task exercises.`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
