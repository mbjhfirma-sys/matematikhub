import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-22-05 ("Sandsynlighedsfelt").
 */
const hfMatC2205Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-22-05",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå et sandsynlighedsfelt som en matematisk model, der beskriver et udfaldsrum og sandsynligheden for hvert udfald. Eleven skal kunne opstille og fortolke en sådan model.",
  definitions: [
    "et sandsynlighedsfelt består af et udfaldsrum U og en sandsynlighed for hvert udfald i U",
    "et gyldigt sandsynlighedsfelt kræver: (1) hver sandsynlighed ligger mellem 0 og 1, og (2) alle sandsynlighederne tilsammen giver 1",
  ],
  conceptsIntroduced: [
    "et sandsynlighedsfelt kan være IKKE-symmetrisk, selvom det bygger på lige sandsynlige grundudfald (fx et lykkehjul med ulige mange felter i hver farve)",
    "sandsynligheden for 'det ene eller det andet' udfald findes ved at lægge sandsynlighederne sammen, når udfaldene ikke kan indtræffe samtidig",
  ],
  formulasTaught: ["summen af alle sandsynligheder i et sandsynlighedsfelt = 1"],
  notationTaught: ["en tabel med udfald på øverste række og sandsynligheder nedenunder"],
  calculationMethodsTaught: ["dividere antal lige sandsynlige grundudfald af en type med det samlede antal grundudfald, for at finde sandsynligheden for den type"],
  workedExamples: [
    "lykkehjul med 10 lige store felter: 5 røde, 3 blå, 2 grønne → P(rød)=0,5, P(blå)=0,3, P(grøn)=0,2, sum=1",
    "P(blå eller grøn) = 0,3+0,2 = 0,5 (de to farver kan ikke forekomme samtidig)",
    "lykkehjul med 4 røde, 4 blå, 2 grønne (ud af 10) → P(rød)=0,4, P(blå)=0,4, P(grøn)=0,2",
  ],
  prerequisiteConcepts: ["HF-MAT-C-22-04 (hændelser)"],
  excludedConcepts: ["den generelle additionsregel for overlappende hændelser — det er HF-MAT-C-22-11"],
  expectedAbilities: ["opstille et sandsynlighedsfelt som en tabel, kontrollere dets gyldighed, og læse/summere sandsynligheder fra det"],
  compatibleFamilyIds: ["probability.field-table.v1"],
};

lessonContextSchema.parse(hfMatC2205Context);

export default hfMatC2205Context;
