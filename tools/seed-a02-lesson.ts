/**
 * Authors and publishes A02 (Reduktion og formler) — completes A06's own
 * prerequisite chain for real (Phase 2's prerequisite feature was only ever
 * exercised against a temporarily-published A02 during verification; this
 * makes that link permanent). Uses the new "expression_simplify" activity
 * type (Phase 4) — a second, independent reliable-subset validator
 * alongside A06's equation-solving one. Mirrors seed-a06-lesson.ts's
 * per-question idempotent structure.
 */
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import {
  lessons,
  skills,
  tracks,
  trackLessonMappings,
  questionVersions,
  hints,
  type ExpressionSimplifyConfig,
  type ExpressionSimplifyAnswerKey,
  type ExpressionSimplifyGeneratorConfig,
} from "../src/lib/db/schema";

const EXPLANATION_DA = `At reducere et udtryk betyder at skrive det så enkelt som muligt, uden at ændre dets værdi.

Den vigtigste regel er den distributive lov: Når et tal står lige foran en parentes, skal det ganges med hvert eneste led inde i parentesen — ikke kun det første.

a(b + c) = ab + ac
a(b − c) = ab − ac

Efter du har ganget parenteserne ud, samler du led af samme type: alle led med x for sig, alle rene tal for sig.

Et udtryk er først færdigt reduceret, når der ikke længere er nogen parenteser tilbage, og alle led af samme type er samlet.`;

const WORKED_EXAMPLE_DA = `Reducer udtrykket 4(x − 1) + 3x.

Trin 1: Gang parentesen ud — multiplicér 4 med hvert led inde i parentesen.
4(x − 1) = 4x − 4

Trin 2: Skriv udtrykket med parentesen ganget ud.
4x − 4 + 3x

Trin 3: Saml led af samme type — de to x-led lægges sammen.
4x + 3x − 4 = 7x − 4

Udtrykket er nu reduceret: 7x − 4. Der er ingen parenteser tilbage, og x-leddene er samlet.`;

const EXPLORE_GEOGEBRA_CONFIG = {
  appName: "graphing",
  // a is draggable: f (unreduced) and g (reduced) redefine together and stay
  // coincident for every value of a — a live demonstration that reducing
  // doesn't change the value, not just true for the one worked example.
  setupCommands: ["a=Slider(2,6,1)", "f(x)=a*(x-1)+3*x", "g(x)=(a+3)*x-a"],
  promptDa:
    "Træk i tallet a. De to grafer ligger altid oveni hinanden — reduktionen ændrer aldrig værdien, uanset hvad a er.",
};

// Practise/Demonstrate draw from the curated pool above; a Demonstrate
// session generates a fresh instance from this once that pool is exhausted
// (src/lib/practice/generate.ts). status stays "draft" so pickNextQuestion's
// status='published' filter never serves the template row itself.
const GENERATOR_TEMPLATE_PROMPT = "[Skabelon] Reduktion outer(x+inner)+extra*x";
const GENERATOR_TEMPLATE: ExpressionSimplifyGeneratorConfig = {
  kind: "expression_simplify",
  outerRange: [2, 6],
  innerRange: [-9, 9],
  extraRange: [-6, 6],
};

type QuestionSeed = {
  promptDa: string;
  targetSimplifiedLatex: string;
  hints: [string, string, string];
};

const PRACTISE_QUESTIONS: QuestionSeed[] = [
  {
    promptDa: "Reducer udtrykket: 3(x+2) − x",
    targetSimplifiedLatex: "2x+6",
    hints: [
      "Gang først tallet foran parentesen med hvert led inde i parentesen — ikke kun det første.",
      "3(x+2) bliver til 3x + 6. Saml derefter x-leddene: 3x og −x.",
      "Lignende eksempel: 2(x+3) − x bliver 2x + 6 − x = x + 6.",
    ],
  },
  {
    promptDa: "Reducer udtrykket: 4(x−1) + 3x",
    targetSimplifiedLatex: "7x-4",
    hints: [
      "Gang 4 med hvert led i parentesen: både x og −1.",
      "4(x−1) bliver 4x − 4. Læg så 3x til, og saml x-leddene.",
      "Lignende eksempel: 2(x−3) + x bliver 2x − 6 + x = 3x − 6.",
    ],
  },
  {
    promptDa: "Reducer udtrykket: 2(x+5) − 3x",
    targetSimplifiedLatex: "-x+10",
    hints: [
      "Gang 2 med både x og 5 inde i parentesen.",
      "2(x+5) bliver 2x + 10. Træk så 3x fra, og saml x-leddene.",
      "Lignende eksempel: 3(x+2) − 5x bliver 3x + 6 − 5x = −2x + 6.",
    ],
  },
  {
    promptDa: "Reducer udtrykket: 5(x−2) + 2x",
    targetSimplifiedLatex: "7x-10",
    hints: [
      "Gang 5 med både x og −2 inde i parentesen.",
      "5(x−2) bliver 5x − 10. Læg så 2x til, og saml x-leddene.",
      "Lignende eksempel: 3(x−4) + x bliver 3x − 12 + x = 4x − 12.",
    ],
  },
  {
    promptDa: "Reducer udtrykket: 3(2x+1) − 4x",
    targetSimplifiedLatex: "2x+3",
    hints: [
      "Gang 3 med både 2x og 1 inde i parentesen.",
      "3(2x+1) bliver 6x + 3. Træk så 4x fra, og saml x-leddene.",
      "Lignende eksempel: 2(3x+2) − 5x bliver 6x + 4 − 5x = x + 4.",
    ],
  },
  {
    promptDa: "Reducer udtrykket: 2(3x−1) + x",
    targetSimplifiedLatex: "7x-2",
    hints: [
      "Gang 2 med både 3x og −1 inde i parentesen.",
      "2(3x−1) bliver 6x − 2. Læg så x til, og saml x-leddene.",
      "Lignende eksempel: 3(2x−1) + x bliver 6x − 3 + x = 7x − 3.",
    ],
  },
];

// 5 forms — same reasoning as A06's demonstrate bank: 3 to first reach
// demonstrated_independent, 2 more headroom for a later spaced recheck,
// since Demonstrate's exclusion is permanent-once-served.
const DEMONSTRATE_QUESTIONS: { promptDa: string; targetSimplifiedLatex: string }[] = [
  { promptDa: "Reducer udtrykket: 4(x+3) − 2x", targetSimplifiedLatex: "2x+12" },
  { promptDa: "Reducer udtrykket: 3(x−4) + 5x", targetSimplifiedLatex: "8x-12" },
  { promptDa: "Reducer udtrykket: 2(x+1) − x", targetSimplifiedLatex: "x+2" },
  { promptDa: "Reducer udtrykket: 5(x+2) − 3x", targetSimplifiedLatex: "2x+10" },
  { promptDa: "Reducer udtrykket: 3(x−1) + 4x", targetSimplifiedLatex: "7x-3" },
];

async function main() {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "A02")).limit(1);
  if (!lesson) {
    throw new Error("A02 not found in lessons — run `npm run db:seed:catalogue` first.");
  }

  await db
    .update(lessons)
    .set({
      status: "published",
      explanationDa: EXPLANATION_DA,
      workedExampleDa: WORKED_EXAMPLE_DA,
      exploreGeogebraConfig: EXPLORE_GEOGEBRA_CONFIG,
    })
    .where(eq(lessons.id, lesson.id));

  const [skill] = await db.select().from(skills).where(eq(skills.lessonId, lesson.id)).limit(1);
  if (!skill) throw new Error("A02's skill row not found.");

  const existingByPrompt = new Map(
    (
      await db
        .select({ id: questionVersions.id, promptDa: questionVersions.promptDa })
        .from(questionVersions)
        .where(eq(questionVersions.skillId, skill.id))
    ).map((q) => [q.promptDa, q.id]),
  );

  let practiseAdded = 0;
  for (const q of PRACTISE_QUESTIONS) {
    if (existingByPrompt.has(q.promptDa)) continue;
    const config: ExpressionSimplifyConfig = {};
    const answerKey: ExpressionSimplifyAnswerKey = { targetSimplifiedLatex: q.targetSimplifiedLatex };

    const [question] = await db
      .insert(questionVersions)
      .values({
        skillId: skill.id,
        promptDa: q.promptDa,
        activityType: "expression_simplify",
        config,
        answerKey,
        status: "published",
      })
      .returning();

    const tiers: Array<{ tier: "concept" | "next_step" | "similar_example"; content: string }> = [
      { tier: "concept", content: q.hints[0] },
      { tier: "next_step", content: q.hints[1] },
      { tier: "similar_example", content: q.hints[2] },
    ];
    for (const t of tiers) {
      await db.insert(hints).values({ questionVersionId: question.id, tier: t.tier, contentDa: t.content });
    }
    practiseAdded++;
  }

  let demonstrateAdded = 0;
  for (const q of DEMONSTRATE_QUESTIONS) {
    if (existingByPrompt.has(q.promptDa)) continue;
    const config: ExpressionSimplifyConfig = {};
    const answerKey: ExpressionSimplifyAnswerKey = { targetSimplifiedLatex: q.targetSimplifiedLatex };

    await db.insert(questionVersions).values({
      skillId: skill.id,
      promptDa: q.promptDa,
      activityType: "expression_simplify",
      config,
      answerKey,
      status: "published",
    });
    demonstrateAdded++;
  }

  let templateAdded = false;
  if (!existingByPrompt.has(GENERATOR_TEMPLATE_PROMPT)) {
    await db.insert(questionVersions).values({
      skillId: skill.id,
      promptDa: GENERATOR_TEMPLATE_PROMPT,
      activityType: "expression_simplify",
      config: {} satisfies ExpressionSimplifyConfig,
      answerKey: { targetSimplifiedLatex: "" } satisfies ExpressionSimplifyAnswerKey,
      status: "draft",
      generatorConfig: GENERATOR_TEMPLATE,
    });
    templateAdded = true;
  }

  const allTracks = await db.select().from(tracks);
  const mappings = await db
    .select()
    .from(trackLessonMappings)
    .where(eq(trackLessonMappings.lessonId, lesson.id));
  let publishedCount = 0;
  for (const track of allTracks) {
    const mapping = mappings.find((m) => m.trackId === track.id);
    if (mapping) {
      await db
        .update(trackLessonMappings)
        .set({ publicationStatus: "published" })
        .where(eq(trackLessonMappings.id, mapping.id));
      publishedCount++;
    }
  }

  console.log(
    `A02 published: lesson content; added ${practiseAdded} practise, ${demonstrateAdded} demonstrate question(s) this run ` +
      `(bank now: ${PRACTISE_QUESTIONS.length} practise + ${DEMONSTRATE_QUESTIONS.length} demonstrate); ` +
      `generator template ${templateAdded ? "added" : "already present"}; ` +
      `mappings published across ${publishedCount}/${allTracks.length} tracks.`,
  );
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
