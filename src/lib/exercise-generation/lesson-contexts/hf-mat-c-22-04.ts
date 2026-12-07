import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-22-04 ("Hændelser").
 */
const hfMatC2204Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-22-04",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå en hændelse som en samling af et eller flere udfald. Eleven skal eksempelvis kunne definere hændelsen, at et terningekast giver et lige tal, og identificere de udfald, der tilhører hændelsen.",
  definitions: [
    "en hændelse er en delmængde af udfaldsrummet U — mængden af de udfald, der opfylder en bestemt betingelse",
    "en hændelse er INDTRUFFET, hvis det faktiske udfald ligger i hændelsens mængde",
  ],
  conceptsIntroduced: [
    "P(A) for en hændelse A i et symmetrisk (lige sandsynligt) udfaldsrum findes ved at dividere antallet af udfald i A med det samlede antal udfald",
    "to hændelser kan overlappe (have fælles udfald) — fx 'lige tal' og 'større end fire' deler udfaldet 6 på en terning",
    "en hændelse kan bestå af ét enkelt udfald, af hele U, eller af ingen udfald",
  ],
  formulasTaught: ["P(A) = antal udfald i A / antal udfald i U (kun gyldig når grundudfaldene er lige sandsynlige)"],
  notationTaught: ["A, B, C ... som navne på hændelser", "P(A) for sandsynligheden for hændelse A"],
  calculationMethodsTaught: ["markere/liste de udfald, der opfylder betingelsen, og dividere deres antal med antallet af udfald i U"],
  workedExamples: [
    "A: terningen viser et lige tal → A={2,4,6}, P(A)=3/6=0,5",
    "B: terningen viser et tal større end fire → B={5,6}, P(B)=2/6=1/3",
    "A og B overlapper i udfaldet 6 (lige OG større end fire)",
    "C: terningen viser mindre end fire → C={1,2,3}, P(C)=3/6=0,5",
  ],
  prerequisiteConcepts: ["HF-MAT-C-22-03 (udfald og udfaldsrum)"],
  excludedConcepts: ["additionsregel for overlappende hændelser — det er HF-MAT-C-22-11", "den generelle P(A)-formel for ikke-dieide eksempler — det er HF-MAT-C-22-09"],
  expectedAbilities: ["identificere hvilke udfald der hører til en hændelse defineret ved en betingelse, og beregne dens sandsynlighed på en fair terning"],
  compatibleFamilyIds: ["probability.favorable-outcomes.v1"],
};

lessonContextSchema.parse(hfMatC2204Context);

export default hfMatC2204Context;
