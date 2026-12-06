import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-19-08 ("Middelværdi ud fra en
 * hyppighedstabel").
 */
const hfMatC1908Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-19-08",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne beregne middelværdien direkte ud fra en hyppighedstabel, ved at gange hver observationsværdi med sin hyppighed, uden at skrive alle enkeltobservationer ud.",
  definitions: [],
  conceptsIntroduced: [
    "gang hver observationsværdi med sin egen hyppighed for at finde den samlede værdi, den bidrager med til summen",
    "dividér med SUMMEN AF HYPPIGHEDERNE (det samlede antal observationer), ikke med antallet af RÆKKER i tabellen",
    "at tage det simple gennemsnit af de forskellige VÆRDIER (uden at veje med hyppighed) giver et forkert, uvægtet resultat",
  ],
  formulasTaught: ["x̄ = (Σ værdi·hyppighed) / (Σ hyppighed)"],
  notationTaught: [],
  calculationMethodsTaught: ["gang hver værdi med sin hyppighed, læg produkterne sammen, og dividér med summen af hyppighederne"],
  workedExamples: [
    "ti familier: 0 børn→1, 1 barn→3, 2 børn→4, 3 børn→2 — produkter: 0,3,8,6; sum=17; sum af hyppigheder=10; x̄=1,7 børn",
    "forkert metode (uvægtet): (0+1+2+3)/4=1,5 — det IKKE det rigtige gennemsnit, fordi hyppighederne er forskellige",
  ],
  prerequisiteConcepts: ["HF-MAT-C-19-07 (middelværdi)", "HF-MAT-C-19-03 (hyppighed)"],
  excludedConcepts: [],
  expectedAbilities: ["beregne et vægtet gennemsnit direkte fra en hyppighedstabel, uden at skrive enkeltobservationerne ud"],
  compatibleFamilyIds: ["statistics-basics.frequency-table.v1"],
};

lessonContextSchema.parse(hfMatC1908Context);

export default hfMatC1908Context;
