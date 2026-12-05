import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-17-05 ("Sinus i enhedscirklen",
 * chapter "Trigonometri") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet — do not change this to "human_reviewed" without that
 * review actually occurring. compatibleFamilyIds names a family that is
 * not yet built (expected and fine per check-lesson-contexts.ts).
 */
const context_hf_mat_c_17_05: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-17-05",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå, at sinus til en vinkel svarer til y-koordinaten for det tilhørende punkt på enhedscirklen. Eleven skal kunne aflæse sinusværdier og forstå sammenhængen mellem vinklen og punktets lodrette placering.",
  definitions: ["sinus til en vinkel v er y-koordinaten for det tilhørende punkt P på enhedscirklen — skrevet sin(v)"],
  conceptsIntroduced: [
    "sinus aflæses ved at følge punktet P vandret hen til y-aksen og læse den lodrette koordinat",
    "sinus svarer også til forholdet modstående/hypotenuse i den retvinklede trekant, radius (=1) giver",
    "når vinklen vokser fra 0° til 90°, bliver sinus STØRRE: sin(0°)=0, sin(90°)=1 — den modsatte udvikling af cosinus",
    "ved 45° er sinus og cosinus lige store, fordi radius ligger midt mellem de to akser",
  ],
  formulasTaught: ["sin(v) = y-koordinaten for punktet på enhedscirklen = modstående/hypotenuse"],
  notationTaught: ["sin(v)"],
  calculationMethodsTaught: ["tegne/finde punktet for en given vinkel på enhedscirklen, og aflæse dets y-koordinat som sinus til vinklen"],
  workedExamples: [
    "v=30°: sin(30°)=0,5",
    "v=60°: sin(60°)≈0,87",
    "v=15° (anslået): sin(15°)≈0,26",
    "ved 30°: sin(30°)=0,5 og cos(30°)≈0,87 — forskellig aflæsningsakse, forskellig værdi for samme vinkel",
  ],
  prerequisiteConcepts: ["HF-MAT-C-17-03 (hvad er enhedscirklen)", "HF-MAT-C-17-04 (cosinus i enhedscirklen)"],
  excludedConcepts: ["cosinus (x-koordinaten) — HF-MAT-C-17-04", "tangens — HF-MAT-C-17-06"],
  expectedAbilities: ["aflæse eller vurdere sinus til en given vinkel som y-koordinaten for det tilhørende punkt på enhedscirklen"],
  compatibleFamilyIds: ["unit-circle.read-sine.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_17_05);

export default context_hf_mat_c_17_05;
