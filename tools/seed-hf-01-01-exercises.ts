/**
 * Replaces the plain quiz_set block on HF-MAT-C-01-01 (Talmængder) — the
 * first HF Matematik C lesson imported by tools/import-hf-matematik-c.ts,
 * which only writes a video placeholder (the manuscript is reference
 * material for authoring, never shown to students — see that file's own
 * comment) — with six distinct interactive_exercise blocks, one per
 * exercise, each picking the interaction that fits the mathematical skill
 * being tested rather than defaulting to multiple choice throughout.
 *
 * Every exercise is grounded directly in this lesson's own learning
 * objective (classify numbers into naturlige/hele/rationale/reelle tal, and
 * understand how the sets nest) and its manuscript's own worked numbers —
 * 5, −3, ½, √2 on the board, then the 0,75 / −8 / √9 check at the end — no
 * outside content. The manuscript explicitly notes that some books count 0
 * among the naturals, so none of these exercises classifies 0 itself.
 *
 * Re-running this is idempotent: it replaces this lesson's interactive_
 * exercise/quiz_set blocks and drops any leftover text_explanation block
 * from an earlier version of this import, leaving the video placeholder
 * (sortOrder 0) untouched.
 */
import { eq, and, inArray } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons, lessonContentBlocks, type InteractiveExerciseContent, type NumberSetOption } from "../src/lib/db/schema";

const CATALOGUE_CODE = "HF-MAT-C-01-01";

// Outermost → innermost — drives the nested-circle diagram in exercises 1 and 6.
const SETS_OUTER_TO_INNER: NumberSetOption[] = [
  { id: "R", symbolDa: "ℝ", nameDa: "Reelle tal" },
  { id: "Q", symbolDa: "ℚ", nameDa: "Rationale tal" },
  { id: "Z", symbolDa: "ℤ", nameDa: "Hele tal" },
  { id: "N", symbolDa: "ℕ", nameDa: "Naturlige tal" },
];
// Smallest → largest — plain selectable lists (cards, dropdowns) where
// nesting order doesn't matter, but reading top-to-bottom should.
const SETS_SMALL_TO_LARGE: NumberSetOption[] = [...SETS_OUTER_TO_INNER].reverse();

const EXERCISES: { titleDa: string; content: InteractiveExerciseContent }[] = [
  {
    titleDa: "Øvelse 1: Find den mindste talmængde",
    content: {
      type: "interactive_exercise",
      kind: "set_membership",
      promptDa: "Hvilken er den mindste talmængde, der indeholder tallet 5?",
      numberLabel: "5",
      sets: SETS_OUTER_TO_INNER,
      correctSetId: "N",
      explanationDa:
        "5 er et af de tal, vi tæller med: 1, 2, 3, 4, 5, … Det ligger derfor allerede i den inderste mængde, de naturlige tal (ℕ). 5 hører også til de større mængder udenom (ℤ, ℚ, ℝ), men den mindste mængde, der indeholder 5, er ℕ.",
      hintDa: "Tænk på hvilke tal du bruger, når du tæller: 1, 2, 3, 4, 5, …",
    },
  },
  {
    titleDa: "Øvelse 2: Hvorfor er √2 irrationalt?",
    content: {
      type: "interactive_exercise",
      kind: "visual_choice",
      promptDa: "Hvorfor er √2 et irrationalt tal?",
      discoveryDa:
        "I kvadratet ovenfor har siderne længden 1. Ifølge Pythagoras' sætning har diagonalen længden √(1² + 1²) = √2 ≈ 1,41421356…  — et tal med uendeligt mange decimaler, der aldrig går i periode.",
      options: [
        {
          id: "a",
          textDa: "Fordi √2 ikke kan skrives som en brøk mellem to hele tal, hvor nævneren er forskellig fra 0",
          isCorrect: true,
        },
        { id: "b", textDa: "Fordi √2 er et negativt tal", isCorrect: false },
        { id: "c", textDa: "Fordi √2 ikke kan placeres på en tallinje", isCorrect: false },
        { id: "d", textDa: "Fordi √2 er større end 2", isCorrect: false },
      ],
      explanationsDa: {
        a: "Rigtigt. Et tal er rationalt, netop når det kan skrives som en brøk a/b, hvor a og b er hele tal og b ≠ 0. Der findes ingen sådan brøk, der giver nøjagtig √2 — derfor er √2 irrationalt.",
        b: "Det er forkert — √2 er positivt, cirka 1,414. Om et tal er negativt har desuden ikke noget at gøre med, om det er rationalt eller irrationalt.",
        c: "Det er forkert — √2 kan udmærket placeres på tallinjen, mellem 1 og 2. At et tal er irrationalt betyder ikke, at det ikke findes på tallinjen, kun at det ikke kan skrives som en brøk mellem to hele tal.",
        d: "Det er forkert — √2 er cirka 1,414, altså mindre end 2, ikke større.",
      },
      hintDa: "Et rationalt tal kan altid skrives som en brøk a/b, hvor a og b er hele tal, og b er forskellig fra 0. Kan du finde sådan en brøk, der giver nøjagtig √2?",
    },
  },
  {
    titleDa: "Øvelse 3: Den mindste mængde, der indeholder ½",
    content: {
      type: "interactive_exercise",
      kind: "card_select",
      promptDa: "Hvilken er den mindste talmængde, der indeholder ½?",
      numberLabel: "½",
      cards: SETS_SMALL_TO_LARGE,
      correctCardId: "Q",
      explanationDa:
        "½ kan skrives som 1 divideret med 2 — altså en brøk mellem to hele tal — og er derfor et rationalt tal (ℚ). Men ½ er ikke et helt tal, da det ikke er et af tallene …, −2, −1, 0, 1, 2, … Derfor er ℚ den mindste talmængde, der indeholder ½.",
      hintDa: "Kan ½ skrives som en brøk mellem to hele tal? Er ½ også selv et helt tal?",
    },
  },
  {
    titleDa: "Øvelse 4: Forklar −3",
    content: {
      type: "interactive_exercise",
      kind: "sentence_completion",
      promptDa: "Forklar hvorfor −3 er et helt tal, men ikke et naturligt tal, ved at fuldføre de to sætninger.",
      sentences: [
        {
          id: "s1",
          prefixDa: "−3 er et helt tal, fordi det er et",
          suffixDa: ".",
          options: [
            { id: "a", textDa: "negativt helt tal", isCorrect: true },
            { id: "b", textDa: "decimaltal med uendeligt mange decimaler", isCorrect: false },
            { id: "c", textDa: "primtal", isCorrect: false },
            { id: "d", textDa: "tal, der ikke kan skrives som en brøk", isCorrect: false },
          ],
          explanationDa:
            "De hele tal (ℤ) består af de naturlige tal, deres negative modstykker og 0. −3 er et negativt helt tal og hører derfor til ℤ.",
        },
        {
          id: "s2",
          prefixDa: "−3 er ikke et naturligt tal, fordi de naturlige tal bruges til",
          suffixDa: ".",
          options: [
            { id: "a", textDa: "at tælle med", isCorrect: true },
            { id: "b", textDa: "at måle temperatur", isCorrect: false },
            { id: "c", textDa: "at beskrive brøkdele af en helhed", isCorrect: false },
            { id: "d", textDa: "at angive negative mængder", isCorrect: false },
          ],
          explanationDa:
            "De naturlige tal, 1, 2, 3, …, er de tal, vi bruger, når vi tæller. Man tæller aldrig 'minus noget', så −3 er ikke et naturligt tal, selvom det er et helt tal.",
        },
      ],
      hintDa: "Tænk på hvilke tal du siger højt, når du tæller op fra 1 — og om et af dem nogensinde er negativt.",
    },
  },
  {
    titleDa: "Øvelse 5: Klassificér tre tal",
    content: {
      type: "interactive_exercise",
      kind: "classification",
      promptDa: "Klassificér hvert af de følgende tal efter den mindste talmængde, det hører til.",
      items: [
        {
          id: "a",
          labelDa: "0,75",
          correctSetId: "Q",
          explanationDa:
            "0,75 = 75/100 = ¾ — en brøk mellem to hele tal. Derfor er 0,75 et rationalt tal (ℚ). Det er ikke et helt tal, da det ikke er et af tallene …, −1, 0, 1, ….",
        },
        {
          id: "b",
          labelDa: "−8",
          correctSetId: "Z",
          explanationDa:
            "−8 er et negativt helt tal. Det hører til de hele tal (ℤ) — og dermed også til ℚ og ℝ — men ikke til de naturlige tal, da naturlige tal ikke er negative.",
        },
        {
          id: "c",
          labelDa: "√9",
          correctSetId: "N",
          explanationDa:
            "√9 = 3, fordi 3 · 3 = 9. Selvom der står et rodtegn, er værdien 3 — et naturligt tal (ℕ). Rodtegnet i sig selv afgør ikke, om et tal er irrationalt; det er værdien, der tæller.",
        },
      ],
      sets: SETS_SMALL_TO_LARGE,
      hintDa: "Prøv først at omskrive eller udregne tallet. Er det et helt tal? Kan det skrives som en brøk mellem to hele tal?",
    },
  },
  {
    titleDa: "Øvelse 6: Talmængdernes rækkefølge",
    content: {
      type: "interactive_exercise",
      kind: "ordering",
      promptDa: "Sæt de fire talmængder i korrekt rækkefølge, startende med den mindste og endende med den største.",
      items: SETS_OUTER_TO_INNER,
      initialOrder: ["Q", "N", "R", "Z"],
      correctOrder: ["N", "Z", "Q", "R"],
      explanationDa:
        "Talmængderne ligger inde i hinanden: de naturlige tal (ℕ) ligger inde i de hele tal (ℤ), de hele tal ligger inde i de rationale tal (ℚ), og de rationale tal ligger inde i de reelle tal (ℝ). Derfor er ethvert naturligt tal også et helt, rationalt og reelt tal — men ikke omvendt.",
      hintDa: "Start med at tænke på de tal, du tæller med — det er den mindste af de fire mængder.",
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
        inArray(lessonContentBlocks.blockType, ["quiz_set", "text_explanation", "interactive_exercise"]),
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

  console.log(`${CATALOGUE_CODE}: ${EXERCISES.length} interactive_exercise blocks (re)seeded; any manuscript reading step removed.`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
