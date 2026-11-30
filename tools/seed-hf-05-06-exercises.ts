/**
 * Adds three `interactive_exercise` (kind: "equation_steps") blocks to
 * HF-MAT-C-05-06 ("Ligninger med flere regnetrin") — the first lesson in
 * the 287-lesson HF Matematik C curriculum to use the equation_steps kind,
 * which reuses the Practice system's own `validateLinearEquationStep`
 * (src/lib/validation/linear-equations.ts) rather than a new validator.
 *
 * All three equations are taken directly from this lesson's own manuscript
 * (tools/data/hf-matematik-c-287.json, videoId HF-MAT-C-05-06) — no outside
 * content: 3x+7=22 (x=5), 4x-6=10 (x=4), and 20-2x=8 (x=6, the manuscript's
 * own negative-coefficient example, included specifically because the
 * manuscript calls out the sign-of-coefficient mistake as the one worth
 * guarding against).
 *
 * Also ensures a `skills` row exists for this lesson, bridging its exercises
 * into the Practice system's own mastery-evidence engine (skillEvidence) —
 * see content-block-actions.ts's `equation_steps` case.
 *
 * Re-running this is idempotent: it replaces this lesson's own
 * interactive_exercise blocks, leaving the video placeholder (sortOrder 0)
 * untouched, and upserts the skill row rather than duplicating it.
 */
import { eq, and, inArray } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons, lessonContentBlocks, skills, type InteractiveExerciseContent } from "../src/lib/db/schema";

const CATALOGUE_CODE = "HF-MAT-C-05-06";

const EXERCISES: { titleDa: string; content: InteractiveExerciseContent }[] = [
  {
    titleDa: "Øvelse 1: Løs 3x + 7 = 22",
    content: {
      type: "interactive_exercise",
      kind: "equation_steps",
      promptDa:
        "Løs ligningen for x. Skriv ét gyldigt regnetrin ad gangen i feltet nedenfor, og tryk “Tjek trin” efter hver linje, indtil x står alene.",
      startEquationLatex: "3x+7=22",
      solutionX: 5,
      hintDa: "Fjern først det konstante led: træk 7 fra på begge sider af lighedstegnet.",
      explanationDa:
        "Du trak 7 fra på begge sider (3x = 15) og delte derefter med 3 — og fandt x = 5. Tjek altid løsningen ved at sætte den ind i den oprindelige ligning: 3·5+7 = 22.",
    },
  },
  {
    titleDa: "Øvelse 2: Løs 4x − 6 = 10",
    content: {
      type: "interactive_exercise",
      kind: "equation_steps",
      promptDa:
        "Løs ligningen for x. Skriv ét gyldigt regnetrin ad gangen, og tryk “Tjek trin” efter hver linje, indtil x står alene.",
      startEquationLatex: "4x-6=10",
      solutionX: 4,
      hintDa: "Det konstante led er −6. Læg 6 til på begge sider først, og divider derefter med 4.",
      explanationDa:
        "Du lagde 6 til på begge sider (4x = 16) og delte derefter med 4 — og fandt x = 4.",
    },
  },
  {
    titleDa: "Øvelse 3: Løs 20 − 2x = 8",
    content: {
      type: "interactive_exercise",
      kind: "equation_steps",
      promptDa:
        "Løs ligningen for x. Her står x-leddet med et minus — vær ekstra opmærksom på fortegnet. Skriv ét gyldigt regnetrin ad gangen, og tryk “Tjek trin” efter hver linje.",
      startEquationLatex: "20-2x=8",
      solutionX: 6,
      hintDa: "Træk 20 fra på begge sider først. Du ender med at skulle dividere med −2, ikke 2.",
      explanationDa:
        "Du trak 20 fra på begge sider (−2x = −12) og delte med −2 (minus divideret med minus giver plus) — og fandt x = 6. Fortegnet hører med til koefficienten.",
    },
  },
];

async function main() {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, CATALOGUE_CODE)).limit(1);
  if (!lesson) throw new Error(`${CATALOGUE_CODE} not found — run \`npm run db:import:hf-matematik-c\` first.`);

  await db
    .delete(lessonContentBlocks)
    .where(
      and(
        eq(lessonContentBlocks.lessonId, lesson.id),
        inArray(lessonContentBlocks.blockType, ["interactive_exercise"]),
      ),
    );

  await db.insert(lessonContentBlocks).values(
    EXERCISES.map((exercise, i) => ({
      lessonId: lesson.id,
      blockType: "interactive_exercise" as const,
      titleDa: exercise.titleDa,
      content: exercise.content,
      sortOrder: i + 1,
      publicationStatus: "published" as const,
    })),
  );

  // Bridges this lesson into the Practice system's own mastery-evidence
  // engine (skillEvidence, via recordPractiseResult in
  // content-block-actions.ts) — skills.lessonId is 1:1 with lessons, the
  // same granularity already used for the Practice system's own lessons
  // (A01, A06, etc.), so this lesson gets its own skill rather than sharing
  // one across all 13 "Lineære ligninger" lessons.
  await db
    .insert(skills)
    .values({
      lessonId: lesson.id,
      code: CATALOGUE_CODE,
      descriptionDa: "Løsning af lineære ligninger med flere regnetrin",
    })
    .onConflictDoUpdate({
      target: skills.lessonId,
      set: { code: CATALOGUE_CODE, descriptionDa: "Løsning af lineære ligninger med flere regnetrin" },
    });

  console.log(`${CATALOGUE_CODE}: ${EXERCISES.length} equation_steps blocks (re)seeded; skill record ensured.`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
