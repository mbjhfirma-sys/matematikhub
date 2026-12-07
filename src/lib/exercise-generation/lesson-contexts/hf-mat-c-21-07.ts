import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-21-07 ("Rækkefølgens betydning").
 */
const hfMatC2107Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-21-07",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne afgøre, om rækkefølgen har betydning i et kombinatorisk problem. Eleven skal forstå forskellen mellem at vælge en gruppe af personer og at placere personer i en bestemt rækkefølge. Dette er en nødvendig forudsætning for korrekt brug af kombinationsformlen.",
  definitions: [],
  conceptsIntroduced: [
    "spørg: giver et bytte af de valgte elementer et NYT resultat? Hvis ja (forskellige roller, fx formand/næstformand), betyder rækkefølgen noget. Hvis nej (samme rolle, fx et udvalg), betyder den ikke",
    "det ORDNEDE antal (roller betyder noget) er altid r! gange større end det UORDNEDE antal (samme rolle), fordi hver gruppe på r elementer kan ordnes på r! måder",
    "en kode (fx '12' vs. '21') er typisk et eksempel, hvor rækkefølgen betyder noget; et valg af numre til en gruppe uden rækkefølge er det modsatte",
  ],
  formulasTaught: ["ordnet antal = uordnet antal · r!", "uordnet antal = ordnet antal / r!"],
  notationTaught: [],
  calculationMethodsTaught: ["beregn det ordnede antal via multiplikationsprincippet, og dividér med r! for at fjerne rækkefølgens betydning"],
  workedExamples: [
    "4 personer, vælg 2 til udvalg (rækkefølge ligegyldig): 6. Vælg formand+næstformand blandt de samme 4 (rækkefølge betyder noget): 4·3=12=6·2!",
    "5 personer: ordnet (1.- og 2.-plads) giver 5·4=20; uordnet (vælg 2 til gruppe) giver 20/2=10",
  ],
  prerequisiteConcepts: ["HF-MAT-C-21-04 (multiplikationsprincippet)", "HF-MAT-C-21-06 (fakultet)"],
  excludedConcepts: ["kombinationsformlens generelle n!/(r!(n-r)!)-form — det er HF-MAT-C-21-08/21-09"],
  expectedAbilities: ["afgøre om rækkefølgen betyder noget i en given situation, og beregne enten det ordnede eller det tilsvarende uordnede antal"],
  compatibleFamilyIds: ["combinatorics.permutation-vs-combination.v1"],
};

lessonContextSchema.parse(hfMatC2107Context);

export default hfMatC2107Context;
