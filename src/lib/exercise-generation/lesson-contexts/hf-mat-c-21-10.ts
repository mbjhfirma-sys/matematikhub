import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-21-10 ("Argumentation for
 * kombinationsformlen"). Content-only: this lesson's own skill is
 * following/reproducing a DERIVATION (why does dividing by r! work?),
 * not a new computation beyond what HF-MAT-C-21-09 already drills.
 */
const hfMatC2110Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-21-10",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne følge en argumentation for, hvordan kombinationsformlen kan fremkomme ved først at tælle ordnede valg og derefter dividere med antallet af rækkefølger, som repræsenterer den samme kombination.",
  definitions: [],
  conceptsIntroduced: [
    "det ordnede antal (vælg r blandt n, rækkefølge betyder noget) er n·(n−1)·…·(n−r+1), som kan skrives n!/(n−r)!",
    "hver gruppe af r forskellige elementer optræder PRÆCIS r! gange blandt de ordnede valg (én gang for hver rækkefølge, gruppen kan stå i)",
    "dividerer man det ordnede antal med r!, fjerner man netop denne overtælling, og man står tilbage med kombinationsformlen K(n,r)=n!/(r!(n−r)!)",
    "argumentet forudsætter, at elementerne er forskellige, og at hvert element højst vælges én gang — ved gentagelser ville regnestykket være anderledes",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [],
  workedExamples: ["5 kort, vælg 3 ordnet: 5·4·3=60. Hver gruppe på 3 kort optræder i 3!=6 rækkefølger. 60/6=10=K(5,3)"],
  prerequisiteConcepts: ["HF-MAT-C-21-06 (fakultet)", "HF-MAT-C-21-07 (rækkefølgens betydning)", "HF-MAT-C-21-09 (kombinationsformlen)"],
  excludedConcepts: ["udvælgelse MED gentagelser — nævnes som en anderledes situation, dækkes ikke her"],
  expectedAbilities: ["forklare, hvorfor man dividerer med r! i kombinationsformlen, ved at genfortælle argumentet om ordnede valg og overtælling"],
  compatibleFamilyIds: ["combinatorics.combination-formula.v1"],
};

lessonContextSchema.parse(hfMatC2110Context);

export default hfMatC2110Context;
