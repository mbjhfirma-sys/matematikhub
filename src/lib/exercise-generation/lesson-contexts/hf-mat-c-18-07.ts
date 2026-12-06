import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-18-07 ("To sider og en
 * ikke-mellemliggende vinkel – SSV").
 */
const hfMatC1807Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-18-07",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå, at trekantstilfældet SSV (to sider og en ikke-mellemliggende vinkel) — modsat SSS, SVS og VSV/VVS — kan give nul, én eller to forskellige trekanter, og kunne afgøre hvilket ved at sammenligne den kendte side med den vinkelrette afstand fra det modstående hjørne.",
  definitions: [
    "trekantstilfældet SSV: to sidelængder og en vinkel, der IKKE ligger mellem de to kendte sider",
    "den vinkelrette afstand h fra et hjørne til en stråle: h = (den hosliggende kendte side) · sin(den kendte vinkel)",
  ],
  conceptsIntroduced: [
    "konstruér den ene kendte side og en stråle fra dens ene endepunkt ved den kendte vinkel — det tredje hjørne skal ligge på denne stråle",
    "konstruér en cirkel med centrum i siden andet endepunkt og radius lig med den anden kendte sidelængde — det tredje hjørne skal også ligge på denne cirkel",
    "cirklen kan skære strålen i NUL, ÉT eller TO punkter, afhængigt af hvor stor cirklens radius (den kendte side, der ikke er grundlinjen) er, sammenlignet med den vinkelrette afstand h og med grundlinjens egen længde",
    "er radius mindre end h: cirklen når slet ikke strålen — 0 trekanter",
    "er radius lig med h: cirklen rører strålen i netop ét punkt (en ret vinkel ved det tredje hjørne) — 1 trekant",
    "er radius mellem h og grundlinjens længde: cirklen skærer strålen i to punkter, der begge giver en gyldig trekant — 2 trekanter",
    "er radius mindst lige så stor som grundlinjen: kun ét af de to skæringspunkter ligger i den rigtige retning fra udgangspunktet — 1 trekant",
  ],
  formulasTaught: ["h = (kendt hosliggende side) · sin(kendt vinkel)"],
  notationTaught: [],
  calculationMethodsTaught: ["beregn h, og sammenlign den kendte modstående side med h og med den kendte hosliggende side for at afgøre antallet af mulige trekanter"],
  workedExamples: [
    "AB=8, vinkel A=30°, BC=5 — h=8·sin(30°)=4; da 4<5<8, giver det 2 forskellige trekanter",
    "samme AB og vinkel, men BC=4 (lig med h) — cirklen rører strålen i ét punkt, 1 trekant med ret vinkel ved C",
    "samme AB og vinkel, men BC=3 (mindre end h) — ingen trekant findes",
    "samme AB og vinkel, men BC=9 (større end AB) — kun ét gyldigt skæringspunkt, 1 trekant",
  ],
  prerequisiteConcepts: ["HF-MAT-C-18-04 (SVS)", "HF-MAT-C-17-12 (beregning af sidelængder med sinus)"],
  excludedConcepts: [],
  expectedAbilities: ["beregne h og klassificere, om en given SSV-opgave giver 0, 1 eller 2 trekanter"],
  compatibleFamilyIds: ["triangle-construction.ssv-count-triangles.v1"],
};

lessonContextSchema.parse(hfMatC1807Context);

export default hfMatC1807Context;
