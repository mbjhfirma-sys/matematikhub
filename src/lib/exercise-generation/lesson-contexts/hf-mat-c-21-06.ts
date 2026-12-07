import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-21-06 ("Fakultet").
 */
const hfMatC2106Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-21-06",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå fakultetsnotationen n! som produktet af de positive hele tal fra 1 til n. Eleven skal kunne beregne simple fakulteter og forstå, hvorfor 0!=1, når fakultet anvendes i kombinationsformlen.",
  definitions: ["n! (n fakultet) er produktet af alle positive hele tal fra 1 til og med n", "0! er per definition 1"],
  conceptsIntroduced: [
    "antallet af mulige rækkefølger af n forskellige elementer på n pladser er n! (multiplikationsprincippet: n muligheder, så n−1, så n−2, ..., så 1)",
    "n! = n · (n−1)!, en rekursiv sammenhæng",
    "0! = 1 følger af denne rekursion (1! = 1·0!, og 1!=1, så 0! må være 1) og svarer til, at der er præcis én måde at foretage et tomt valg på",
  ],
  formulasTaught: ["n! = n · (n−1) · … · 1", "0! = 1"],
  notationTaught: ["n! (udråbstegn efter et helt tal = fakultet)"],
  calculationMethodsTaught: ["gang alle hele tal fra 1 (eller n) op/ned til n (eller 1) sammen"],
  workedExamples: ["5 personer i række: 5·4·3·2·1=120=5!", "3!=1·2·3=6, med de 6 faktiske rækkefølger ABC,ACB,BAC,BCA,CAB,CBA opremset", "4!=24"],
  prerequisiteConcepts: ["HF-MAT-C-21-04 (multiplikationsprincippet)"],
  excludedConcepts: ["kombinationsformlen selv — det er HF-MAT-C-21-09, som BRUGER fakultet, men introduceres separat"],
  expectedAbilities: ["beregne n! for små n, og forklare hvorfor 0!=1"],
  compatibleFamilyIds: ["combinatorics.factorial.v1"],
};

lessonContextSchema.parse(hfMatC2106Context);

export default hfMatC2106Context;
