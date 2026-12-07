import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-21-03 ("Additionsprincippet").
 */
const hfMatC2103Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-21-03",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, at additionsprincippet anvendes, når man skal vælge enten én mulighed fra en gruppe eller én fra en anden gruppe uden overlap. Eleven skal kunne anvende m+n og forklare, hvorfor antallene lægges sammen.",
  definitions: ["additionsprincippet: hvis to grupper M og N med henholdsvis m og n elementer ikke overlapper, og man skal vælge ét element fra enten den ene eller den anden, er der m+n muligheder"],
  conceptsIntroduced: [
    "additionsprincippet gælder KUN, når man vælger fra én gruppe i alt, ikke én fra hver",
    "grupperne skal være disjunkte (ikke overlappe) — overlapper de, tælles den fælles del dobbelt, hvis man bare lægger sammen",
    "princippet generaliserer til mere end to disjunkte grupper: læg alle gruppers antal sammen",
  ],
  formulasTaught: ["m + n (to disjunkte grupper)"],
  notationTaught: ["m, n for antal elementer i to grupper M og N"],
  calculationMethodsTaught: ["identificér, at valget er 'enten-eller' mellem disjunkte grupper, og læg gruppernes antal sammen"],
  workedExamples: ["4 salater eller 3 supper, vælg én ret: 4+3=7", "5 blå og 6 grønne penalhuse, vælg ét: 5+6=11 (ikke 5·6, fordi der kun vælges ét penalhus)"],
  prerequisiteConcepts: ["HF-MAT-C-21-01 (hvad er kombinatorik)", "HF-MAT-C-21-02 (systematisk optælling)"],
  excludedConcepts: ["multiplikationsprincippet — det er HF-MAT-C-21-04", "tilfælde hvor grupperne overlapper (kræver at trække den fælles del fra, ikke dækket her)"],
  expectedAbilities: ["genkende en 'enten-eller'-situation med disjunkte grupper, og beregne det samlede antal muligheder som m+n"],
  compatibleFamilyIds: ["combinatorics.counting-principles.v1"],
};

lessonContextSchema.parse(hfMatC2103Context);

export default hfMatC2103Context;
