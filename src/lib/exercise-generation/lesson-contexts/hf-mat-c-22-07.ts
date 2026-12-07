import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-22-07 ("Beregning af en manglende sandsynlighed").
 */
const hfMatC2207Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-22-07",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne bestemme en ukendt sandsynlighed i en sandsynlighedstabel ved at anvende reglen om, at alle sandsynligheder tilsammen giver 1. Eleven skal kunne opstille og løse den tilhørende ligning.",
  definitions: [],
  conceptsIntroduced: [
    "en manglende sandsynlighed p findes ved at opstille ligningen (kendte sandsynligheder) + p = 1, og isolere p",
    "man må ikke blande decimaltal og procent i samme udregning uden at omregne",
    "hvis de kendte sandsynligheder allerede summerer til mere end 1 (eller 100%), er oplysningerne ugyldige",
  ],
  formulasTaught: ["p = 1 − (summen af de kendte sandsynligheder)", "p (i procent) = 100% − (summen af de kendte procenter)"],
  notationTaught: ["p som symbol for den ukendte sandsynlighed i en ligning"],
  calculationMethodsTaught: ["lægge de kendte sandsynligheder sammen, og trække summen fra 1 (eller fra 100%)"],
  workedExamples: [
    "rød: 0,45, blå: 0,25, grøn: p → 0,45+0,25+p=1 → p=0,30",
    "fire udfald, tre kendte: 15%, 20%, 35% → p = 100%−70% = 30%",
    "tre udfald, to kendte: 0,6 og 0,2 → p = 1−0,8 = 0,2",
  ],
  prerequisiteConcepts: ["HF-MAT-C-22-06 (sandsynlighedstabeller)"],
  excludedConcepts: [],
  expectedAbilities: ["opstille og løse ligningen for en manglende sandsynlighed, i både decimaltal- og procentform"],
  compatibleFamilyIds: ["probability.missing-probability.v1"],
};

lessonContextSchema.parse(hfMatC2207Context);

export default hfMatC2207Context;
