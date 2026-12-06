import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-18-06 ("To vinkler og en
 * ikke-mellemliggende side – VVS"). Reuses `triangle-basics.angle-
 * sum.v1` (HF-MAT-C-14-05/HF-MAT-C-18-05) directly — the lesson's own
 * core move is converting VVS into VSV by first computing the missing
 * angle via A+B+C=180°, exactly the same arithmetic.
 */
const hfMatC1806Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-18-06",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne konstruere en trekant ud fra to kendte vinkler og en side, der IKKE ligger mellem dem (VVS), ved først at beregne den manglende vinkel og derved gøre opgaven om til VSV.",
  definitions: ["trekantstilfældet VVS: to vinkler og en sidelængde, hvor siden ikke ligger mellem de to kendte vinkler"],
  conceptsIntroduced: [
    "når den kendte side ikke ligger mellem de to kendte vinkler, kan man ikke umiddelbart konstruere to stråler fra siden ud fra de oplyste vinkler",
    "løsningen er at beregne den manglende vinkel ved siden ved hjælp af vinkelsummen (180° minus de to kendte vinkler) — nu kendes vinklerne ved BEGGE sidens endepunkter, og opgaven er gjort om til VSV",
    "herefter konstrueres trekanten præcis som i VSV: en stråle fra hvert endepunkt af den kendte side, med de (nu kendte) vinkler",
  ],
  formulasTaught: ["A + B + C = 180°"],
  notationTaught: [],
  calculationMethodsTaught: ["beregn den manglende vinkel ved den kendte sides andet endepunkt, så opgaven kan løses som VSV"],
  workedExamples: [
    "vinkel A=30°, vinkel C=90°, AB=10 cm — vinkel B=180−30−90=60°; herefter konstrueres ud fra AB og vinklerne 30° (ved A) og 60° (ved B); BC≈5 cm, AC≈8,66 cm",
    "vinkel A=50°, vinkel C=60°, AB=7 cm — vinkel B=180−50−60=70°",
  ],
  prerequisiteConcepts: ["HF-MAT-C-18-05 (VSV)"],
  excludedConcepts: [],
  expectedAbilities: ["genkende, at en VVS-opgave skal omsættes til VSV ved at beregne den manglende vinkel først"],
  compatibleFamilyIds: ["triangle-basics.angle-sum.v1"],
};

lessonContextSchema.parse(hfMatC1806Context);

export default hfMatC1806Context;
