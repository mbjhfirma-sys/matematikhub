import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-17-06 ("Tangens i enhedscirklen",
 * chapter "Trigonometri") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet — do not change this to "human_reviewed" without that
 * review actually occurring. compatibleFamilyIds names a family that is
 * not yet built (expected and fine per check-lesson-contexts.ts).
 */
const context_hf_mat_c_17_06: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-17-06",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå tangens som forholdet mellem sinus og cosinus, når cosinus ikke er nul. Eleven skal kunne aflæse tangens ved hjælp af enhedscirklens tangentlinje og forstå, hvordan tangens ændrer sig, når vinklen nærmer sig 90°.",
  definitions: [
    "tangens til en vinkel v er tan(v) = sin(v)/cos(v), defineret når cos(v) ≠ 0",
    "tangenten til enhedscirklen ved punktet (1,0) er den lodrette linje x=1 — forlænger man radius ud til denne linje, giver skæringspunktets y-koordinat tangens til vinklen",
  ],
  conceptsIntroduced: [
    "den store trekant (fra origo, langs x-aksen til (1,0), og lodret op til skæringspunktet T) er ensvinklet med den lille trekant inde i enhedscirklen — samme vinkel ved origo, samme forhold mellem lodret og vandret side",
    "fordi den store trekants vandrette side er netop 1, er dens lodrette side (højden til T) selve forholdet sin(v)/cos(v), altså tangens",
    "når vinklen nærmer sig 90°, går cosinus mod 0 og sinus mod 1 — forholdet (tangens) bliver derfor større og større uden grænse",
    "ved præcis 90° er cosinus 0, og tangens er IKKE defineret (division med 0)",
  ],
  formulasTaught: ["tan(v) = sin(v)/cos(v)", "tan(v) = modstående/hosliggende"],
  notationTaught: ["tan(v)", "tangent til en cirkel"],
  calculationMethodsTaught: [
    "dividere sin(v) med cos(v) for at finde tan(v)",
    "aflæse tangens grafisk som højden af skæringspunktet T, hvor den forlængede radius møder tangentlinjen x=1",
  ],
  workedExamples: [
    "v=45°: sin(45°)=cos(45°), så tan(45°)=1",
    "v=30°: tan(30°)=0,5/0,866≈0,577",
    "v=90°: cos(90°)=0, så tan(90°) er ikke defineret",
    "tan(60°) > tan(30°), fordi den forlængede radius ved 60° rammer tangentlinjen højere op",
  ],
  prerequisiteConcepts: ["HF-MAT-C-17-04 (cosinus i enhedscirklen)", "HF-MAT-C-17-05 (sinus i enhedscirklen)"],
  excludedConcepts: ["beregning af tangens i en konkret retvinklet trekant med sidelængder — HF-MAT-C-17-09, 17-14"],
  expectedAbilities: ["beregne tangens til en vinkel som sin(v)/cos(v), og forklare hvorfor tangens til 90° ikke er defineret"],
  compatibleFamilyIds: ["unit-circle.tangent-ratio.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_17_06);

export default context_hf_mat_c_17_06;
