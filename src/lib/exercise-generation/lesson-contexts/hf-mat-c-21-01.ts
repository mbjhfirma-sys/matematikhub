import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-21-01 ("Hvad er kombinatorik?").
 * Content-only: this lesson's own skill is purely conceptual (what
 * counting problems ARE, and the intuition that multiplication is
 * repeated addition across branches) — HF-MAT-C-21-03/21-04 build the
 * actual addition-/multiplication-principle computation skill formally.
 */
const hfMatC2101Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-21-01",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, at kombinatorik handler om at bestemme antallet af mulige valg og sammensætninger. Eleven skal forstå, hvorfor matematiske tællemetoder er nødvendige, når antallet af muligheder bliver for stort til at tælle manuelt.",
  definitions: ["kombinatorik er den del af matematikken, hvor man tæller mulige valg, sammensætninger og placeringer, uden nødvendigvis at kende udfaldet af et valg"],
  conceptsIntroduced: [
    "et sammensat valg (fx trøje og bukser) kan tælles ved direkte optegning for små antal, men bliver hurtigt uoverskueligt",
    "multiplikation er en genvej for gentagen addition af samme antal — 3 trøjer × 2 bukser er det samme som 2+2+2",
    "ordet 'enten' peger på addition (vælg fra én gruppe ELLER en anden), mens 'både' peger på multiplikation (vælg fra begge grupper samtidig)",
    "rækkefølgens/rollens betydning kan ændre, hvad der tælles som forskellige udfald (udvalg vs. formand/næstformand)",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [],
  workedExamples: ["3 trøjer og 2 par bukser giver 3·2=6 sæt tøj; med 4 hatte tilføjet bliver det 6·4=24; med 10 trøjer, 8 bukser og 5 hatte bliver det 10·8·5=400"],
  prerequisiteConcepts: ["de fire regningsarter", "multiplikation som gentagen addition"],
  excludedConcepts: ["additionsprincippets og multiplikationsprincippets formelle notation — det er HF-MAT-C-21-03/21-04"],
  expectedAbilities: ["genkende, om en opgave kalder på at lægge sammen eller gange, ud fra ordene 'enten' og 'både'"],
  compatibleFamilyIds: ["combinatorics.counting-principles.v1"],
};

lessonContextSchema.parse(hfMatC2101Context);

export default hfMatC2101Context;
