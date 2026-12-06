import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-18-05 ("En side og to hosliggende
 * vinkler – VSV"). Reuses `triangle-basics.angle-sum.v1`
 * (HF-MAT-C-14-05) directly — its generic A+B+C=180° calculation is
 * exactly this lesson's own computable core (finding the third angle,
 * e.g. 180−45−45=90, or the "prøv selv" 180−30−70=80), confirmed by
 * reading that family's own already-generic `buildPromptDa` before
 * extending its `supportedLessonCodes` rather than duplicating it.
 */
const hfMatC1805Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-18-05",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne konstruere en trekant ud fra en kendt side og de to HOSLIGGENDE vinkler ved siden (VSV), og kunne finde den tredje vinkel ved hjælp af vinkelsummen.",
  definitions: ["trekantstilfældet VSV: en sidelængde og vinklerne ved BEGGE sidens endepunkter er kendt"],
  conceptsIntroduced: [
    "konstruér den kendte side som grundlinje",
    "konstruér en stråle fra hvert af grundlinjens to endepunkter, der danner den kendte vinkel med grundlinjen",
    "strålernes skæringspunkt er det tredje hjørne",
    "den tredje vinkel følger af vinkelsummen: 180° minus de to kendte vinkler",
    "hvis de to kendte vinkler allerede summerer til 180° eller mere, er der ikke plads til en positiv tredje vinkel, og trekanten kan ikke konstrueres",
  ],
  formulasTaught: ["A + B + C = 180°"],
  notationTaught: [],
  calculationMethodsTaught: ["find den tredje vinkel i en trekant ved at trække de to kendte vinkler fra 180°"],
  workedExamples: [
    "AB=10 cm, vinkel A=45°, vinkel B=45° — den tredje vinkel (C) er 180−45−45=90°; med lige store kateter bliver AC=BC≈7,07 cm (kontrolleret med Pythagoras)",
    "vinkler på 30° og 70° ved grundlinjen giver en tredje vinkel på 80°",
    "vinkler på 100° og 90° summerer allerede til 190°, så der er ingen plads til en positiv tredje vinkel — ingen sådan trekant findes",
  ],
  prerequisiteConcepts: ["HF-MAT-C-14-05 (vinkelsummen i en trekant)", "HF-MAT-C-18-04 (SVS)"],
  excludedConcepts: [],
  expectedAbilities: ["beregne den tredje vinkel i en trekant ud fra de to andre, og afgøre om en gyldig trekant overhovedet findes"],
  compatibleFamilyIds: ["triangle-basics.angle-sum.v1"],
};

lessonContextSchema.parse(hfMatC1805Context);

export default hfMatC1805Context;
