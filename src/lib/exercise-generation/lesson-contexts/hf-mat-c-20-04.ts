import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-20-04 ("Intervalfrekvens").
 */
const hfMatC2004Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-20-04",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne beregne intervalfrekvensen (andelen) for et givet interval ud fra intervalhyppigheden og det samlede antal observationer.",
  definitions: ["intervalfrekvensen er intervalhyppigheden divideret med det samlede antal observationer"],
  conceptsIntroduced: [
    "intervalfrekvens = intervalhyppighed / samlet antal observationer; gang med 100 for procent",
    "summen af alle intervalfrekvenser i en tabel skal give 100% (eller tæt på, ved afrunding)",
    "intervalfrekvens gør det muligt at sammenligne grupper af FORSKELLIG størrelse",
    "det interval med størst frekvens er ikke nødvendigvis det, der indeholder den 'typiske' observation præcist — kun at den STØRSTE ANDEL observationer ligger der",
  ],
  formulasTaught: ["intervalfrekvens = intervalhyppighed / samlet antal observationer"],
  notationTaught: [],
  calculationMethodsTaught: ["divider intervalhyppigheden med det samlede antal observationer"],
  workedExamples: ["40 personer: 4,16,12,8 i intervallerne [0;10[,[10;20[,[20;30[,[30;40[ → frekvenser 10%,40%,30%,20% (sum=100%)"],
  prerequisiteConcepts: ["HF-MAT-C-20-03 (intervalhyppighed)", "HF-MAT-C-19-04 (frekvens)"],
  excludedConcepts: ["kumuleret frekvens — det er næste lektion"],
  expectedAbilities: ["beregne intervalfrekvensen for et givet interval, som decimaltal eller procent"],
  compatibleFamilyIds: ["grouped-stats.interval-table.v1"],
};

lessonContextSchema.parse(hfMatC2004Context);

export default hfMatC2004Context;
