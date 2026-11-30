/**
 * Seeds HF-MAT-C-19-11 ("Nedre og øvre kvartil") with two statistics_task
 * exercises — Statistics Explorer's reference implementation: find the
 * median, then the lower quartile (Q1), then the upper quartile (Q3) from
 * a real dot-plotted dataset, using the HF C "formelsamling" method
 * exactly (median of the lower/upper half, excluding the centre
 * observation when the count is odd).
 *
 * Both datasets are the lesson's own manuscript, not invented:
 *  - 9 sorted observations (2,4,...,18) -> median=10, Q1=5, Q3=15, the
 *    manuscript's main worked example.
 *  - 8 sorted observations (1,3,...,15) -> median=8, Q1=4, Q3=12, the
 *    manuscript's own second example ("Lad os prøve med otte
 *    observationer").
 */
import { eq, and, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, type InteractiveExerciseContent } from "../../src/lib/db/schema";
import { validateInteractiveExerciseContent } from "../../src/lib/curriculum-pipeline/validate";

const CATALOGUE_CODE = "HF-MAT-C-19-11";

const EXERCISES: { titleDa: string; content: InteractiveExerciseContent }[] = [
  {
    titleDa: "Udforsk: median, nedre og øvre kvartil",
    content: {
      type: "interactive_exercise",
      kind: "statistics_task",
      promptDa: "Find medianen, nedre kvartil (Q1) og øvre kvartil (Q3) for datasættet — brug formelsamlingens metode.",
      dataset: [2, 4, 6, 8, 10, 12, 14, 16, 18],
      askFor: ["median", "q1", "q3"],
      hintDa:
        "Find først medianen. Del derefter observationerne i en nedre og en øvre halvdel omkring medianen — ved et ulige antal observationer tæller den midterste værdi ikke med i nogen af halvdelene. Q1 og Q3 er medianerne af disse to halvdele.",
    },
  },
  {
    titleDa: "Prøv selv: otte observationer",
    content: {
      type: "interactive_exercise",
      kind: "statistics_task",
      promptDa: "Samme fremgangsmåde som før — men nu med otte observationer i stedet for ni.",
      dataset: [1, 3, 5, 7, 9, 11, 13, 15],
      askFor: ["median", "q1", "q3"],
      hintDa: "Ved et lige antal observationer er medianen gennemsnittet af de to midterste, og ingen observation udelades fra halvdelene.",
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
  const ownIds = existing.filter((b) => (b.content as { kind?: string }).kind === "statistics_task").map((b) => b.id);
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

  console.log(`${CATALOGUE_CODE}: seeded and published ${EXERCISES.length} statistics_task exercises.`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
