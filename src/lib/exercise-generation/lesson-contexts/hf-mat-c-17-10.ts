import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-17-10 ("Hvorfor virker sinus,
 * cosinus og tangens?") — a genuine REASONING lesson (similar-triangles
 * ratio-invariance argument, connected to the unit circle) — content-
 * only, same honest pattern as HF-MAT-C-09-02/13-13/14-06/16-03.
 * `compatibleFamilyIds` names `triangle-task.sin.right-triangle.v1` —
 * the computational skill this reasoning justifies (why the ratio is
 * the same for every similar right triangle, regardless of size).
 */
const hfMatC1710Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-17-10",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, at forholdet mellem bestemte sidelængder i ensvinklede retvinklede trekanter er konstant. Eleven skal kunne følge en geometrisk argumentation for, hvordan forholdene hænger sammen med enhedscirklen og afhænger af vinklen frem for trekantens størrelse.",
  definitions: [],
  conceptsIntroduced: [
    "to retvinklede trekanter med samme spidse vinkel er ensvinklede (deres anden spidse vinkel følger automatisk af vinkelsumreglen) — forstørres en trekant med faktor k, ganges alle sider med k, men forholdet (k·a)/(k·c)=a/c er uændret, fordi k forkortes væk",
    "lægges den valgte vinkel i enhedscirklens origo med den hosliggende katete langs x-aksen, og skaleres trekanten så hypotenusen får længden 1, lander hypotenusens endepunkt netop på cirklen med koordinaterne (cos(vinkel), sin(vinkel)) — det er den geometriske forklaring på, hvorfor cosinus er x-koordinaten og sinus er y-koordinaten",
    "tangens=sinus/cosinus følger algebraisk: (a/c)/(b/c)=a/b, fordi c forkortes væk",
  ],
  formulasTaught: ["tan(vinkel) = sin(vinkel)/cos(vinkel)"],
  notationTaught: [],
  calculationMethodsTaught: [],
  workedExamples: [
    "lille trekant 3,4,5: sin=3/5=0,6, cos=4/5=0,8, tan=3/4=0,75; stor trekant (k=2) 6,8,10: sin=6/10=0,6, cos=8/10=0,8, tan=6/8=0,75 — samme tre forhold",
  ],
  prerequisiteConcepts: ["HF-MAT-C-15 (ensvinklede trekanter)", "HF-MAT-C-17-03/04/05 (enhedscirklen)", "HF-MAT-C-17-07/08/09 (sin/cos/tan i en retvinklet trekant)"],
  excludedConcepts: [],
  expectedAbilities: ["forklare med egne ord, hvorfor sinus/cosinus/tangens kun afhænger af vinklen, ikke af trekantens størrelse, ved at bruge ensvinklede trekanter og/eller enhedscirklen"],
  compatibleFamilyIds: ["triangle-task.sin.right-triangle.v1"],
};

lessonContextSchema.parse(hfMatC1710Context);

export default hfMatC1710Context;
