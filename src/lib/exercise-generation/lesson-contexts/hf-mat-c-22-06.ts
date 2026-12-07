import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-22-06 ("Sandsynlighedstabeller").
 */
const hfMatC2206Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-22-06",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne opstille og aflæse en sandsynlighedstabel med udfald og tilhørende sandsynligheder. Eleven skal forstå, at summen af sandsynlighederne for alle mulige udfald er 1.",
  definitions: ["en sandsynlighedstabel viser udfald på én række og deres sandsynligheder på rækken lige under"],
  conceptsIntroduced: [
    "en sandsynlighedstabel kontrolleres ved at tjekke, at alle værdier ligger mellem 0 og 1, og at de summerer til 1",
    "en tabel, hvor summen IKKE giver 1 (fx 0,4+0,4+0,4=1,2), er ugyldig og indeholder en fejl",
    "man skal ikke antage, at alle udfald har samme sandsynlighed (1/antal udfald), bare fordi der er flere udfald — tabellen viser de FAKTISKE sandsynligheder",
  ],
  formulasTaught: ["summen af alle sandsynligheder i tabellen = 1"],
  notationTaught: ["sandsynlighedstabel: udfald i én række, sandsynligheder (som decimaltal eller procent) i rækken under"],
  calculationMethodsTaught: ["dividere antal kugler/udfald af en farve med det samlede antal for at udfylde tabellen", "lægge sandsynligheder for disjunkte udfald sammen for at besvare 'det ene eller det andet'"],
  workedExamples: [
    "spil med udfaldene A, B, C: P(A)=0,2, P(B)=0,5, P(C)=0,3 — sum=1, B er mest sandsynligt",
    "pose med 10 kugler: 4 røde, 1 blå, 5 grønne → P(rød)=0,4, P(blå)=0,1, P(grøn)=0,5",
    "P(rød eller blå) = 0,4+0,1 = 0,5",
    "en tabel med 0,4, 0,4, 0,4 er IKKE gyldig, da summen er 1,2",
  ],
  prerequisiteConcepts: ["HF-MAT-C-22-05 (sandsynlighedsfelt)"],
  excludedConcepts: ["at udregne en manglende sandsynlighed fra de øvrige — det er HF-MAT-C-22-07"],
  expectedAbilities: ["opstille en sandsynlighedstabel ud fra en beskrivelse, kontrollere dens gyldighed, og besvare spørgsmål om disjunkte udfald"],
  compatibleFamilyIds: ["probability.field-table.v1"],
};

lessonContextSchema.parse(hfMatC2206Context);

export default hfMatC2206Context;
