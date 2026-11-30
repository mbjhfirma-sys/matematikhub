/**
 * Authors R02 (Parenteser og lighed) as the pilot skill for the round-based
 * "Spørgsmålssystem" (src/lib/rounds/*) — a finite, hand-authored bank of 9
 * equation_transform questions (3 easy/3 medium/3 hard), each with real
 * tiered hints, all flagged includeInRoundBank so the 100-cap trigger and
 * exposure/no-repeat rules actually apply to them. With 9 questions and a
 * round size of 6, the SECOND round a student starts will correctly hit the
 * "insufficient_bank" state (3 unseen left) — intentional, so that state is
 * reachable without needing 17 rounds to prove it works.
 *
 * Re-running this replaces R02's round-bank questions and hints wholesale —
 * authored content, safe to overwrite on reseed, unlike user data (any
 * round_attempts already created against the old rows cascade-delete with
 * them, same tradeoff already accepted for lesson_content_blocks reseeding).
 */
import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import {
  lessons,
  skills,
  tracks,
  trackLessonMappings,
  questionVersions,
  hints,
  type EquationTransformConfig,
  type EquationTransformAnswerKey,
} from "../src/lib/db/schema";

type SeedQuestion = {
  promptDa: string;
  solutionX: number;
  difficulty: "easy" | "medium" | "hard";
  hintConcept: string;
  hintNextStep: string;
  hintSimilarExample: string;
};

const QUESTIONS: SeedQuestion[] = [
  {
    promptDa: "Løs 2(x + 3) = 14",
    solutionX: 4,
    difficulty: "easy",
    hintConcept: "Gang ind i parentesen, før du flytter noget til den anden side af lighedstegnet.",
    hintNextStep: "2(x + 3) bliver til 2x + 6, når du ganger 2 ind i parentesen. Ligningen er nu 2x + 6 = 14.",
    hintSimilarExample: "Lignende eksempel: 3(x + 1) = 15 → 3x + 3 = 15 → 3x = 12 → x = 4.",
  },
  {
    promptDa: "Løs 5(x − 2) = 15",
    solutionX: 5,
    difficulty: "easy",
    hintConcept: "Et minus i parentesen ganges ud på samme måde som et plus — husk fortegnet.",
    hintNextStep: "5(x − 2) bliver til 5x − 10, når du ganger 5 ind. Ligningen er nu 5x − 10 = 15.",
    hintSimilarExample: "Lignende eksempel: 4(x − 1) = 16 → 4x − 4 = 16 → 4x = 20 → x = 5.",
  },
  {
    promptDa: "Løs 3(x + 4) = 21",
    solutionX: 3,
    difficulty: "easy",
    hintConcept: "Gang hvert led inde i parentesen med tallet foran parentesen.",
    hintNextStep: "3(x + 4) bliver til 3x + 12. Ligningen er nu 3x + 12 = 21.",
    hintSimilarExample: "Lignende eksempel: 2(x + 5) = 16 → 2x + 10 = 16 → 2x = 6 → x = 3.",
  },
  {
    promptDa: "Løs 3(x + 2) = 18",
    solutionX: 4,
    difficulty: "medium",
    hintConcept: "Start altid med at ophæve parentesen, selvom der også står noget uden for den.",
    hintNextStep: "3(x + 2) bliver til 3x + 6. Ligningen er nu 3x + 6 = 18.",
    hintSimilarExample: "Lignende eksempel: 2(x + 3) = 16 → 2x + 6 = 16 → 2x = 10 → x = 5.",
  },
  {
    promptDa: "Løs 4x + 2(x − 3) = 18",
    solutionX: 4,
    difficulty: "medium",
    hintConcept: "Her er der et x-led uden for parentesen — det skal du lægge sammen med x-leddet inde fra parentesen bagefter.",
    hintNextStep: "2(x − 3) bliver til 2x − 6. Ligningen er nu 4x + 2x − 6 = 18, altså 6x − 6 = 18.",
    hintSimilarExample: "Lignende eksempel: 3x + 2(x + 1) = 17 → 3x + 2x + 2 = 17 → 5x + 2 = 17 → 5x = 15 → x = 3.",
  },
  {
    promptDa: "Løs 2(x − 5) + 3 = 1",
    solutionX: 4,
    difficulty: "medium",
    hintConcept: "Ophæv parentesen først, og saml derefter de rene tal (konstanterne) uden for parentesen.",
    hintNextStep: "2(x − 5) bliver til 2x − 10. Ligningen er nu 2x − 10 + 3 = 1, altså 2x − 7 = 1.",
    hintSimilarExample: "Lignende eksempel: 3(x − 2) + 4 = 7 → 3x − 6 + 4 = 7 → 3x − 2 = 7 → 3x = 9 → x = 3.",
  },
  {
    promptDa: "Løs 2(x + 3) = 3(x − 1)",
    solutionX: 9,
    difficulty: "hard",
    hintConcept: "Der er parenteser på begge sider af lighedstegnet — ophæv begge, før du samler x-led og tal hver for sig.",
    hintNextStep: "Venstre side bliver 2x + 6, højre side bliver 3x − 3. Ligningen er nu 2x + 6 = 3x − 3.",
    hintSimilarExample: "Lignende eksempel: 3(x + 1) = 2(x + 4) → 3x + 3 = 2x + 8 → x = 5.",
  },
  {
    promptDa: "Løs −3(x − 2) = 9",
    solutionX: -1,
    difficulty: "hard",
    hintConcept: "Et negativt tal foran parentesen vender fortegnet på begge led inde i parentesen.",
    hintNextStep: "−3(x − 2) bliver til −3x + 6. Ligningen er nu −3x + 6 = 9.",
    hintSimilarExample: "Lignende eksempel: −2(x − 1) = 8 → −2x + 2 = 8 → −2x = 6 → x = −3.",
  },
  {
    promptDa: "Løs 5(x + 1) − 2x = 2(x + 10)",
    solutionX: 15,
    difficulty: "hard",
    hintConcept: "Ophæv begge parenteser først, og reducér derefter alle x-led på venstre side, inden du samler leddene fra begge sider.",
    hintNextStep: "5(x + 1) bliver 5x + 5, så venstre side er 5x + 5 − 2x = 3x + 5. Højre side bliver 2x + 20.",
    hintSimilarExample: "Lignende eksempel: 4(x + 2) − x = 2(x + 7) → 4x + 8 − x = 2x + 14 → 3x + 8 = 2x + 14 → x = 6.",
  },
];

async function main() {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "R02")).limit(1);
  if (!lesson) throw new Error("R02 not found — run `npm run db:seed:catalogue` first.");

  await db.update(lessons).set({ status: "published" }).where(eq(lessons.id, lesson.id));

  const [skill] = await db.select().from(skills).where(eq(skills.lessonId, lesson.id)).limit(1);
  if (!skill) throw new Error("R02's skill row not found.");

  const existing = await db
    .select({ id: questionVersions.id })
    .from(questionVersions)
    .where(and(eq(questionVersions.skillId, skill.id), eq(questionVersions.includeInRoundBank, true)));
  if (existing.length > 0) {
    await db.delete(questionVersions).where(
      and(eq(questionVersions.skillId, skill.id), eq(questionVersions.includeInRoundBank, true)),
    );
  }

  for (const q of QUESTIONS) {
    // Derived from promptDa (not a second hand-typed field) so the equation
    // shown to the student and the one machine-parsed into the workspace
    // can never drift out of sync with each other.
    const initialEquation = q.promptDa.replace(/^Løs /, "").replace(/\s+/g, "");
    const [inserted] = await db
      .insert(questionVersions)
      .values({
        skillId: skill.id,
        promptDa: q.promptDa,
        activityType: "equation_transform",
        config: { initialEquation } satisfies EquationTransformConfig,
        answerKey: { solutionX: q.solutionX } satisfies EquationTransformAnswerKey,
        status: "published",
        difficulty: q.difficulty,
        includeInRoundBank: true,
      })
      .returning();

    await db.insert(hints).values([
      { questionVersionId: inserted.id, tier: "concept", contentDa: q.hintConcept },
      { questionVersionId: inserted.id, tier: "next_step", contentDa: q.hintNextStep },
      { questionVersionId: inserted.id, tier: "similar_example", contentDa: q.hintSimilarExample },
    ]);
  }

  const allTracks = await db.select().from(tracks);
  const mappings = await db.select().from(trackLessonMappings).where(eq(trackLessonMappings.lessonId, lesson.id));
  let publishedCount = 0;
  for (const track of allTracks) {
    const mapping = mappings.find((m) => m.trackId === track.id);
    if (mapping) {
      await db.update(trackLessonMappings).set({ publicationStatus: "published" }).where(eq(trackLessonMappings.id, mapping.id));
      publishedCount++;
    }
  }

  console.log(
    `R02 published: ${QUESTIONS.length} round-bank questions (3 easy/3 medium/3 hard) with hints (re)seeded; ` +
      `mappings published across ${publishedCount}/${allTracks.length} tracks.`,
  );
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
