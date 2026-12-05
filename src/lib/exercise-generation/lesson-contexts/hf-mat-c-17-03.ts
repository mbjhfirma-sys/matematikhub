import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-17-03 ("Hvad er enhedscirklen?",
 * chapter "Trigonometri") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet — do not change this to "human_reviewed" without that
 * review actually occurring. compatibleFamilyIds names a family that is
 * not yet built (expected and fine per check-lesson-contexts.ts).
 */
const context_hf_mat_c_17_03: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-17-03",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå enhedscirklen som en cirkel med radius 1 og centrum i koordinatsystemets origo. Eleven skal kunne forstå sammenhængen mellem en vinkel og et punkt på enhedscirklen. Fokus skal være på vinkler mellem 0° og 90°.",
  definitions: [
    "enhedscirklen er cirklen med radius 1 og centrum i origo (0,0)",
    "en vinkel v, målt fra den positive x-akse mod uret, bestemmer ét bestemt punkt P på enhedscirklen med koordinaterne (cos v, sin v)",
  ],
  conceptsIntroduced: [
    "fordi radius altid er 1, danner linjestykket fra origo til punktet P sammen med lodrette/vandrette hjælpelinjer en retvinklet trekant med hypotenuse 1 — det gør forholdene (cosinus, sinus) lette at sammenligne uafhængigt af trekantens faktiske størrelse",
    "punktets vandrette koordinat kaldes cosinus til vinklen, og punktets lodrette koordinat kaldes sinus til vinklen",
    "ved 0° er punktet (1,0); ved 90° er punktet (0,1); ved 45° er de to koordinater lige store (begge cirka 0,707)",
    "et punkt, der ikke ligger præcis 1 enhed fra origo (fx (1,1)), kan ikke være et punkt på enhedscirklen",
  ],
  formulasTaught: ["P = (cos v, sin v)"],
  notationTaught: ["enhedscirklen", "origo", "radius"],
  calculationMethodsTaught: [
    "finde et punkts koordinater på enhedscirklen for en given vinkel ved at tegne/aflæse den retvinklede trekant mellem origo, punktet og dets lodrette projektion på x-aksen",
  ],
  workedExamples: [
    "v=30°: punktet P er cirka (0,866; 0,5)",
    "v=60°: punktet P er cirka (0,5; 0,866)",
    "v=90°: punktet P er (0,1)",
    "v=45°: punktet P er cirka (0,707; 0,707)",
  ],
  prerequisiteConcepts: ["HF-MAT-C-17-01 (hvad er trigonometri)", "koordinatsystemet"],
  excludedConcepts: [
    "aflæsning af cosinus eller sinus isoleret som en værdi — HF-MAT-C-17-04, HF-MAT-C-17-05",
    "vinkler uden for 0°–90° (anden/tredje/fjerde kvadrant)",
  ],
  expectedAbilities: ["for en given vinkel mellem 0° og 90° angive det tilhørende punkts koordinater på enhedscirklen som (cos v, sin v)"],
  compatibleFamilyIds: ["unit-circle.point-coordinates.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_17_03);

export default context_hf_mat_c_17_03;
