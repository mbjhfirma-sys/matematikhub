import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-22-12 ("Den modsatte hændelse").
 */
const hfMatC2212Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-22-12",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå, at sandsynligheden for, at en hændelse ikke indtræffer, kan bestemmes ved hjælp af P(ikke A) = 1 − P(A). Eleven skal kunne anvende metoden til at forenkle sandsynlighedsberegninger. Dette er en understøttende metode baseret på, at den samlede sandsynlighed er 1.",
  definitions: ["den modsatte hændelse til A (skrevet 'ikke A') er mængden af de udfald, hvor A IKKE indtræffer — A og 'ikke A' dækker tilsammen hele U og overlapper ikke"],
  conceptsIntroduced: [
    "fordi A og 'ikke A' er gensidigt udelukkende og dækker alt, gælder P(A) + P(ikke A) = 1",
    "metoden er særligt nyttig, når den modsatte hændelse er LETTERE at beregne end hændelsen selv (fx 'mindst én krone i to kast' er lettere at angribe via 'ingen kroner overhovedet')",
    "det er vigtigt at formulere den modsatte hændelse KORREKT: det modsatte af 'mindst én' er 'ingen', ikke 'præcis én mindre'",
  ],
  formulasTaught: ["P(ikke A) = 1 − P(A)"],
  notationTaught: ["'ikke A' for den modsatte hændelse"],
  calculationMethodsTaught: ["beregne P(A) eller P(ikke A), alt efter hvad der er lettest, og trække fra 1"],
  workedExamples: [
    "terning: P(ikke seks) = 1 − 1/6 = 5/6 ≈ 83,3%",
    "to uafhængige møntkast: P(ingen kroner) = 1/2 · 1/2 = 1/4, så P(mindst én krone) = 1 − 1/4 = 3/4 = 75%",
    "P(regn) = 30% → P(ikke regn) = 100% − 30% = 70%",
  ],
  prerequisiteConcepts: ["HF-MAT-C-22-11 (additionsregel)"],
  excludedConcepts: ["multiplikationsregel for uafhængige hændelser i generel forstand — det er HF-MAT-C-22-13 (bruges her kun som et værktøj for 'ingen succes')"],
  expectedAbilities: ["formulere den korrekte modsatte hændelse, og bruge P(ikke A)=1−P(A) til at forenkle en beregning"],
  compatibleFamilyIds: ["probability.complement-rule.v1"],
};

lessonContextSchema.parse(hfMatC2212Context);

export default hfMatC2212Context;
