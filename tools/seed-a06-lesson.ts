/**
 * Fully authors and publishes A06 (Ligninger og kontrol) — the one lesson
 * actually presented to students in Phase 1. Everything else in the
 * catalogue stays draft/unpublished (see seed-curriculum-catalogue.ts).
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
  type EquationTransformConfig,
  type ErrorCorrectionConfig,
  type EquationTransformAnswerKey,
  type LinearEquationGeneratorConfig,
} from "../src/lib/db/schema";

const EXPLANATION_DA = `En ligning fortæller os, at to udtryk er lige store — de er i balance, ligesom en vægt.

Når vi løser en ligning, er reglen enkel: Hvad du end gør ved den ene side af lighedstegnet, skal du gøre præcis det samme ved den anden side. Lægger du et tal til på den ene side, skal du lægge det samme tal til på den anden. Ganger du med et tal på den ene side, skal du gange med det samme tal på den anden.

Så længe du følger den regel, forbliver ligningen sand — vægten forbliver i balance — og du kan blive ved med at omskrive, indtil x står alene på den ene side.

Til sidst bør du altid kontrollere dit svar: sæt din løsning ind i den oprindelige ligning, og tjek at begge sider faktisk giver det samme tal.`;

const WORKED_EXAMPLE_DA = `Løs ligningen 2x + 3 = 11.

Trin 1: Træk 3 fra på begge sider, så "+3" forsvinder fra venstre side.
2x + 3 − 3 = 11 − 3
2x = 8

Trin 2: Divider begge sider med 2, så x står alene.
2x / 2 = 8 / 2
x = 4

Kontrol: Sæt x = 4 ind i den oprindelige ligning.
2 · 4 + 3 = 8 + 3 = 11 ✓

Begge sider giver 11, så x = 4 er den korrekte løsning.`;

const EXPLORE_GEOGEBRA_CONFIG = {
  appName: "graphing",
  // "a" is a real draggable slider, not a fixed coefficient — dragging it
  // redefines f live and the intersection point moves with it.
  setupCommands: ["a=Slider(1,5,1)", "f(x)=a*x+3", "g(x)=11", "A=Intersect(f,g)"],
  promptDa: "Træk i tallet a, og se hvordan skæringspunktet — og dermed løsningen — flytter sig.",
};

// Practise/Demonstrate draw from the curated pool above; a Demonstrate
// session generates a fresh instance from this once that pool is exhausted
// (src/lib/practice/generate.ts). status stays "draft" so pickNextQuestion's
// status='published' filter never serves the template row itself.
const GENERATOR_TEMPLATE_PROMPT = "[Skabelon] Lineær ligning ax+b=c";
const GENERATOR_TEMPLATE: LinearEquationGeneratorConfig = {
  kind: "linear_equation",
  aRange: [2, 9],
  solutionRange: [2, 12],
};

type QuestionSeed = {
  equationLatex: string;
  promptDa: string;
  solutionX: number;
  hints: [string, string, string]; // concept, next_step, similar_example
};

const PRACTISE_QUESTIONS: QuestionSeed[] = [
  {
    equationLatex: "2x+3=11",
    promptDa: "Løs ligningen: 2x + 3 = 11",
    solutionX: 4,
    hints: [
      "En ligning er i balance, ligesom en vægt. Gør du det samme ved begge sider — lægger til, trækker fra, ganger eller dividerer — forbliver den i balance.",
      "Prøv at trække 3 fra på begge sider, så du får et led med kun x tilbage på venstre side.",
      "Lignende eksempel: I 3x + 2 = 14 trækker vi 2 fra begge sider: 3x = 12. Divider med 3: x = 4.",
    ],
  },
  {
    equationLatex: "3x-4=11",
    promptDa: "Løs ligningen: 3x − 4 = 11",
    solutionX: 5,
    hints: [
      "En ligning er i balance. Det du gør ved den ene side, skal du også gøre ved den anden.",
      "Prøv at lægge 4 til på begge sider, så minus-4 forsvinder fra venstre side.",
      "Lignende eksempel: I 2x − 5 = 9 lægger vi 5 til begge sider: 2x = 14. Divider med 2: x = 7.",
    ],
  },
  {
    equationLatex: "5x+2=27",
    promptDa: "Løs ligningen: 5x + 2 = 27",
    solutionX: 5,
    hints: [
      "Husk balance-reglen: samme handling på begge sider bevarer ligheden.",
      "Prøv at trække 2 fra på begge sider først.",
      "Lignende eksempel: I 4x + 3 = 23 trækker vi 3 fra: 4x = 20. Divider med 4: x = 5.",
    ],
  },
  {
    equationLatex: "4x-7=9",
    promptDa: "Løs ligningen: 4x − 7 = 9",
    solutionX: 4,
    hints: [
      "Ligningen skal forblive i balance — gør det samme ved begge sider.",
      "Prøv at lægge 7 til på begge sider, så du står tilbage med kun 4x på venstre side.",
      "Lignende eksempel: I 6x − 5 = 19 lægger vi 5 til: 6x = 24. Divider med 6: x = 4.",
    ],
  },
  {
    equationLatex: "6x+5=41",
    promptDa: "Løs ligningen: 6x + 5 = 41",
    solutionX: 6,
    hints: [
      "Samme handling på begge sider af lighedstegnet bevarer balancen.",
      "Prøv at trække 5 fra på begge sider.",
      "Lignende eksempel: I 3x + 7 = 25 trækker vi 7 fra: 3x = 18. Divider med 3: x = 6.",
    ],
  },
  {
    equationLatex: "7x-3=25",
    promptDa: "Løs ligningen: 7x − 3 = 25",
    solutionX: 4,
    hints: [
      "Husk: hvad du gør ved den ene side, skal du også gøre ved den anden.",
      "Prøv at lægge 3 til på begge sider.",
      "Lignende eksempel: I 5x − 2 = 18 lægger vi 2 til: 5x = 20. Divider med 5: x = 4.",
    ],
  },
];

// 5 distinct forms: 3 to first reach demonstrated_independent
// (INDEPENDENT_CORRECT_THRESHOLD in src/lib/evidence/recompute.ts) plus at
// least 1 more so a later spaced recheck has a never-before-served question
// to hand out — Demonstrate's exclusion is permanent-once-served, so a
// recheck is structurally impossible without headroom beyond the threshold.
const DEMONSTRATE_QUESTIONS: { equationLatex: string; promptDa: string; solutionX: number }[] = [
  { equationLatex: "8x+1=33", promptDa: "Løs ligningen: 8x + 1 = 33", solutionX: 4 },
  { equationLatex: "9x-6=21", promptDa: "Løs ligningen: 9x − 6 = 21", solutionX: 3 },
  { equationLatex: "5x+4=29", promptDa: "Løs ligningen: 5x + 4 = 29", solutionX: 5 },
  { equationLatex: "6x+7=37", promptDa: "Løs ligningen: 6x + 7 = 37", solutionX: 5 },
  { equationLatex: "8x-5=27", promptDa: "Løs ligningen: 8x − 5 = 27", solutionX: 4 },
];

// Practise-only (see DEMONSTRATE_ACTIVITY_TYPES in practice/service.ts).
// Grading reuses validateLinearEquationStep unmodified — the student types
// the corrected line into the same workspace field used for equation_transform.
const ERROR_CORRECTION_QUESTIONS: {
  promptDa: string;
  shownSolutionSteps: string[];
  solutionX: number;
}[] = [
  {
    promptDa: "Find og ret fejlen i løsningen af 2x + 5 = 17.",
    shownSolutionSteps: ["2x+5=17", "2x=22", "x=11"], // should subtract 5, not add: 2x=12, x=6
    solutionX: 6,
  },
  {
    promptDa: "Find og ret fejlen i løsningen af 4x − 3 = 13.",
    shownSolutionSteps: ["4x-3=13", "4x=10", "x=2,5"], // should add 3, not subtract: 4x=16, x=4
    solutionX: 4,
  },
];

async function main() {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "A06")).limit(1);
  if (!lesson) {
    throw new Error("A06 not found in lessons — run `npm run db:seed:catalogue` first.");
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
  if (!skill) throw new Error("A06's skill row not found.");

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
    const config: EquationTransformConfig = { initialEquation: q.equationLatex };
    const answerKey: EquationTransformAnswerKey = { solutionX: q.solutionX };

    const [question] = await db
      .insert(questionVersions)
      .values({
        skillId: skill.id,
        promptDa: q.promptDa,
        activityType: "equation_transform",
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
      await db.insert(hints).values({
        questionVersionId: question.id,
        tier: t.tier,
        contentDa: t.content,
      });
    }
    practiseAdded++;
  }

  let demonstrateAdded = 0;
  for (const q of DEMONSTRATE_QUESTIONS) {
    if (existingByPrompt.has(q.promptDa)) continue;
    const config: EquationTransformConfig = { initialEquation: q.equationLatex };
    const answerKey: EquationTransformAnswerKey = { solutionX: q.solutionX };

    await db.insert(questionVersions).values({
      skillId: skill.id,
      promptDa: q.promptDa,
      activityType: "equation_transform",
      config,
      answerKey,
      status: "published",
    });
    demonstrateAdded++;
  }

  let errorCorrectionAdded = 0;
  for (const q of ERROR_CORRECTION_QUESTIONS) {
    if (existingByPrompt.has(q.promptDa)) continue;
    const config: ErrorCorrectionConfig = { shownSolutionSteps: q.shownSolutionSteps };
    const answerKey: EquationTransformAnswerKey = { solutionX: q.solutionX };

    await db.insert(questionVersions).values({
      skillId: skill.id,
      promptDa: q.promptDa,
      activityType: "error_correction",
      config,
      answerKey,
      status: "published",
    });
    errorCorrectionAdded++;
  }

  let templateAdded = false;
  if (!existingByPrompt.has(GENERATOR_TEMPLATE_PROMPT)) {
    await db.insert(questionVersions).values({
      skillId: skill.id,
      promptDa: GENERATOR_TEMPLATE_PROMPT,
      activityType: "equation_transform",
      config: { initialEquation: "" } satisfies EquationTransformConfig,
      answerKey: { solutionX: 0 } satisfies EquationTransformAnswerKey,
      status: "draft",
      generatorConfig: GENERATOR_TEMPLATE,
    });
    templateAdded = true;
  }

  // Publish A06 across every track that includes it (all 8, per the blueprint).
  const allTracks = await db.select().from(tracks);
  let publishedCount = 0;
  for (const track of allTracks) {
    const trackMappings = await db
      .select()
      .from(trackLessonMappings)
      .where(eq(trackLessonMappings.trackId, track.id));
    const mapping = trackMappings.find((m) => m.lessonId === lesson.id);

    if (mapping) {
      await db
        .update(trackLessonMappings)
        .set({ publicationStatus: "published" })
        .where(eq(trackLessonMappings.id, mapping.id));
      publishedCount++;
    }
  }

  console.log(
    `A06 published: lesson content; added ${practiseAdded} practise, ${demonstrateAdded} demonstrate, ${errorCorrectionAdded} error-correction question(s) this run ` +
      `(bank now: ${PRACTISE_QUESTIONS.length} practise + ${DEMONSTRATE_QUESTIONS.length} demonstrate + ${ERROR_CORRECTION_QUESTIONS.length} error-correction); ` +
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
