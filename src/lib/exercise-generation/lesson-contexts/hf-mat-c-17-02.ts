import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-17-02 ("Hosliggende og modstående
 * katete", chapter "Trigonometri") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet — do not change this to "human_reviewed" without that
 * review actually occurring. compatibleFamilyIds names a family that is
 * not yet built (expected and fine per check-lesson-contexts.ts).
 */
const context_hf_mat_c_17_02: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-17-02",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne identificere den hosliggende katete, den modstående katete og hypotenusen i forhold til en valgt spids vinkel. Eleven skal forstå, at de to kateters betegnelser afhænger af, hvilken vinkel der arbejdes med.",
  definitions: [
    "hypotenusen er siden over for den rette vinkel — den ændrer ikke navn, uanset hvilken spids vinkel man arbejder med",
    "den modstående katete i forhold til en valgt vinkel er den side, der ligger over for (ikke rører) det hjørne",
    "den hosliggende katete i forhold til en valgt vinkel er den katete, der møder det hjørne (og som ikke er hypotenusen)",
  ],
  conceptsIntroduced: [
    "hvilken katete der kaldes 'modstående' og 'hosliggende' afhænger af, HVILKEN spids vinkel man har valgt at arbejde med — flytter man valget fra én spids vinkel til den anden, bytter de to kateter navn",
    "hypotenusen er den eneste side, der aldrig bytter navn, fordi den altid ligger over for den rette vinkel, uanset hvilken spids vinkel man vælger",
    "ord som 'vandret'/'lodret' eller trekantens rotation på figuren er irrelevante — det er kun placeringen i forhold til DEN VALGTE vinkel, der afgør navnet",
  ],
  formulasTaught: [],
  notationTaught: ["hypotenuse", "modstående katete", "hosliggende katete", "trekant ABC"],
  calculationMethodsTaught: [
    "finde den rette vinkel og hypotenusen først, markere den spidse vinkel man arbejder med, og derefter navngive de to kateter som modstående (ligger over for) og hosliggende (møder vinklen)",
  ],
  workedExamples: [
    "trekant ABC, ret vinkel ved C, sider a=3, b=4, c=5. I forhold til A: modstående=a=3, hosliggende=b=4, hypotenuse=c=5",
    "samme trekant, i forhold til B i stedet: modstående=b=4, hosliggende=a=3, hypotenuse=c=5 (hypotenusen uændret, kateternes navne byttet)",
  ],
  prerequisiteConcepts: ["HF-MAT-C-17-01 (hvad er trigonometri)"],
  excludedConcepts: ["beregning af forholdstal/trigonometriske funktioner — HF-MAT-C-17-01, HF-MAT-C-17-07 til 17-09"],
  expectedAbilities: [
    "givet en retvinklet trekant og en valgt spids vinkel, navngive korrekt hvilken side er hypotenusen, hvilken er den modstående katete, og hvilken er den hosliggende katete",
  ],
  compatibleFamilyIds: ["trigonometry.identify-sides.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_17_02);

export default context_hf_mat_c_17_02;
