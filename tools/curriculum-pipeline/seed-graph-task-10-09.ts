/**
 * Seeds HF-MAT-C-10-09 ("Bestemmelse af forskrift ud fra to punkter") with
 * a real graph_task — the first genuinely manipulable interaction in the
 * curriculum (drag GeoGebra sliders for a and b until the line passes
 * through two given points, graph updates live) — plus a written-
 * calculation companion using the existing structured_task machinery, so
 * the lesson combines interactive discovery with independent calculation
 * rather than relying on one mode alone.
 *
 * Both worked examples are the lesson's own manuscript, not invented:
 * (2,8)&(5,20) -> f(x)=4x (a=4,b=0) is used for the written companion;
 * (1,9)&(4,3) -> f(x)=-2x+11 (negative slope, b≠0, the manuscript's own
 * explicit "harder variation") is used for the interactive graph task.
 */
import { eq, and, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, type InteractiveExerciseContent } from "../../src/lib/db/schema";
import { validateInteractiveExerciseContent } from "../../src/lib/curriculum-pipeline/validate";

const CATALOGUE_CODE = "HF-MAT-C-10-09";

const EXERCISES: { titleDa: string; content: InteractiveExerciseContent }[] = [
  {
    titleDa: "Udforsk: find forskriften ved at trække i skyderne",
    content: {
      type: "interactive_exercise",
      kind: "graph_task",
      promptDa:
        "En lineær funktion f(x) = a·x + b går gennem to punkter. Træk i skyderne for a og b, så grafen går gennem begge de markerede punkter.",
      functionTemplate: "a*x+b",
      parameters: [
        { name: "a", min: -10, max: 10, step: 1 },
        { name: "b", min: -20, max: 20, step: 1 },
      ],
      targetPoints: [
        { x: 1, y: 9 },
        { x: 4, y: 3 },
      ],
      viewBounds: [-5, 10, -5, 15],
      hintDa:
        "Beregn hældningen a først: a = (y₂−y₁)/(x₂−x₁). Når grafen går gennem det ene punkt med den rigtige hældning, mangler kun b.",
      explanationDa:
        "Hældningen er a = (3−9)/(4−1) = −6/3 = −2. Indsæt så punktet (1,9): 9 = −2·1+b, så b = 11. Forskriften er f(x) = −2x+11 — tjek: f(4) = −2·4+11 = 3. ✓",
    },
  },
  {
    titleDa: "Beregn forskriften selv",
    content: {
      type: "interactive_exercise",
      kind: "structured_task",
      componentKey: "graph",
      promptDa:
        "En lineær funktion går gennem punkterne (2,8) og (5,20). Beregn a, beregn b, og skriv den fuldstændige forskrift f(x) = a·x+b.",
      fields: [
        { label: "a", field: { kind: "rational", numerator: 4, denominator: 1 } },
        { label: "b", field: { kind: "rational", numerator: 0, denominator: 1 } },
        { label: "Forskrift f(x) =", field: { kind: "expression", expected: "4*x" } },
      ],
      hintsDa: [
        "a er hældningen: a = (y₂−y₁)/(x₂−x₁) = (20−8)/(5−2).",
        "Når du har a, indsæt det første punkt (2,8) i f(x)=a·x+b for at finde b.",
      ],
      explanationDa:
        "a = (20−8)/(5−2) = 12/3 = 4. Indsæt punktet (2,8): 8 = 4·2+b, så b = 0. Forskriften er f(x) = 4x (b=0 skrives normalt ikke). Tjek: f(5) = 4·5 = 20. ✓",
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
  console.log("Both exercises passed the deterministic validation gate (including graph_task's solvability check).");

  await db
    .delete(lessonContentBlocks)
    .where(and(eq(lessonContentBlocks.lessonId, lesson.id), inArray(lessonContentBlocks.blockType, ["interactive_exercise"])));

  await db.insert(lessonContentBlocks).values(
    EXERCISES.map((ex, i) => ({
      lessonId: lesson.id,
      blockType: "interactive_exercise" as const,
      titleDa: ex.titleDa,
      content: ex.content,
      sortOrder: i + 1,
      publicationStatus: "published" as const,
    })),
  );

  console.log(`${CATALOGUE_CODE}: seeded and published ${EXERCISES.length} exercises (1 graph_task + 1 structured_task).`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
