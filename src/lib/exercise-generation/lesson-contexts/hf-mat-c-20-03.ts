import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-20-03 ("Intervalhyppighed").
 */
const hfMatC2003Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-20-03",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne opstille en grupperet hyppighedstabel ved at tælle, hvor mange observationer der ligger i hvert interval, og kontrollere tabellen ved at summere intervalhyppighederne.",
  definitions: ["intervalhyppigheden er antallet af observationer, der ligger i et givet interval"],
  conceptsIntroduced: [
    "hver observation placeres i netop ét interval (venstre grænse med, højre grænse ikke med), aldrig i flere",
    "summen af alle intervalhyppigheder skal give det samlede antal observationer — stemmer summen ikke, er mindst én observation talt forkert eller slet ikke talt med",
    "man kan læse en grupperet tabel direkte uden at kigge på de enkelte observationer igen, fx for at svare på 'hvor mange ligger i interval X'",
    "en grupperet tabel kan IKKE fortælle, hvor mange observationer der har en bestemt PRÆCIS værdi inde i et interval",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: ["placér hver observation i det rigtige interval, tæl dem, og kontrollér summen mod det samlede antal observationer"],
  workedExamples: [
    "ti ventetider: 2,7,9,10,12,17,19,20,24,27 grupperet i [0;10[,[10;20[,[20;30[ → intervalhyppigheder 3,4,3 (sum=10)",
  ],
  prerequisiteConcepts: ["HF-MAT-C-20-02 (intervaller og intervalbredde)", "HF-MAT-C-19-03 (hyppighed)"],
  excludedConcepts: ["intervalfrekvens — det er næste lektion"],
  expectedAbilities: ["finde intervalhyppigheden for et givet interval ud fra et rådatasæt, og kontrollere tabellen"],
  compatibleFamilyIds: ["grouped-stats.interval-table.v1"],
};

lessonContextSchema.parse(hfMatC2003Context);

export default hfMatC2003Context;
