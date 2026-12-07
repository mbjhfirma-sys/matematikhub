import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-22-09 ("Gunstige og mulige udfald").
 */
const hfMatC2209Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-22-09",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne bestemme sandsynligheden for en hændelse i et symmetrisk sandsynlighedsfelt ved hjælp af P(A) = antal gunstige udfald / antal mulige udfald. Eleven skal forstå, at metoden forudsætter lige sandsynlige grundudfald.",
  definitions: ["gunstige udfald er de udfald, der opfylder den hændelse, man undersøger — ordet betyder blot 'opfylder betingelsen', ikke nødvendigvis en gevinst"],
  conceptsIntroduced: [
    "P(A) = antal gunstige udfald / antal mulige udfald virker, FORDI hvert enkelt grundudfald har samme sandsynlighed (1/n), og man lægger dem sammen for hvert gunstigt udfald",
    "formlen gælder kun, når man tæller LIGE SANDSYNLIGE grundudfald — ikke når man blot tæller kategorier, der i sig selv ikke er lige sandsynlige (fx farver med ulige antal kugler)",
    "metoden udvides her ud over terninger til poser med kugler og kortspil",
  ],
  formulasTaught: ["P(A) = antal gunstige udfald / antal mulige udfald (kun ved lige sandsynlige grundudfald)"],
  notationTaught: ["P(A) for sandsynligheden for hændelse A"],
  calculationMethodsTaught: ["tælle gunstige udfald, tælle mulige udfald, forkorte brøken"],
  workedExamples: [
    "terning, 'større end fire': 2 gunstige (5,6) blandt 6 → P=2/6=1/3≈33,3%",
    "pose med 2 røde og 6 blå kugler (8 i alt, lige sandsynlige enkeltkugler): P(rød)=2/8=1/4=25%",
    "52 kort uden jokere, 4 esser: P(es)=4/52=1/13",
    "trække et hvilket som helst kort: P=52/52=1",
  ],
  prerequisiteConcepts: ["HF-MAT-C-22-08 (symmetrisk sandsynlighedsfelt)", "HF-MAT-C-22-04 (hændelser)"],
  excludedConcepts: ["kombinatorisk optælling af par/kombinationer af udfald — det er HF-MAT-C-22-16"],
  expectedAbilities: ["anvende P(A)=gunstige/mulige korrekt, og genkende når grundudfaldene IKKE er lige sandsynlige"],
  compatibleFamilyIds: ["probability.favorable-outcomes.v1"],
};

lessonContextSchema.parse(hfMatC2209Context);

export default hfMatC2209Context;
