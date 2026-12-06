import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-19-10 ("Forskellen mellem median
 * og middelværdi").
 */
const hfMatC1910Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-19-10",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, at middelværdi og median kan beskrive det samme datasæt forskelligt, og at medianen typisk er mindre følsom over for ekstreme observationer end middelværdien.",
  definitions: [],
  conceptsIntroduced: [
    "middelværdien bruger alle observationernes STØRRELSE (de indgår direkte i summen) — en enkelt meget stor eller lille observation kan trække den langt",
    "medianen bruger kun observationernes PLACERING i den sorterede række — en observation, der allerede er størst, ændrer ikke medianen, uanset hvor meget større den bliver",
    "når middelværdi og median afviger meget fra hinanden, er det tegn på en skæv fordeling eller en ekstrem observation",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: ["beregn både middelværdi og median, og sammenlign, hvordan en ændring i den største observation påvirker hver af dem"],
  workedExamples: [
    "lønninger 20,22,24,26,28 (tusinde kr.) → middelværdi=24, median=24 (ens)",
    "ændres 28 til 108 → middelværdi bliver 40, men medianen forbliver 24 — kun middelværdien reagerer på den ekstreme værdi",
  ],
  prerequisiteConcepts: ["HF-MAT-C-19-07 (middelværdi)", "HF-MAT-C-19-09 (median)"],
  excludedConcepts: [],
  expectedAbilities: ["forklare, hvorfor medianen ofte er mere robust over for ekstreme observationer end middelværdien, med reference til et konkret datasæt"],
  compatibleFamilyIds: ["statistics-basics.mean-vs-median.v1"],
};

lessonContextSchema.parse(hfMatC1910Context);

export default hfMatC1910Context;
