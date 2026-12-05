import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-17-04 ("Cosinus i enhedscirklen",
 * chapter "Trigonometri") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet — do not change this to "human_reviewed" without that
 * review actually occurring. compatibleFamilyIds names a family that is
 * not yet built (expected and fine per check-lesson-contexts.ts).
 */
const context_hf_mat_c_17_04: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-17-04",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå, at cosinus til en vinkel svarer til x-koordinaten for det tilhørende punkt på enhedscirklen. Eleven skal kunne aflæse cosinusværdier og visualisere, hvordan værdien ændrer sig, når vinklen ændres.",
  definitions: ["cosinus til en vinkel v er x-koordinaten for det tilhørende punkt P på enhedscirklen — skrevet cos(v)"],
  conceptsIntroduced: [
    "cosinus aflæses ved at følge punktet P lodret ned til x-aksen og læse den vandrette koordinat",
    "cosinus svarer også til forholdet hosliggende/hypotenuse i den retvinklede trekant, radius (=1) giver",
    "når vinklen vokser fra 0° til 90°, bliver cosinus MINDRE: cos(0°)=1, cos(90°)=0",
    "en grafisk aflæsning har begrænset præcision — man skriver et tilnærmelsestegn (≈), ikke et eksakt lighedstegn, når værdien er vurderet mellem to skalamærker",
  ],
  formulasTaught: ["cos(v) = x-koordinaten for punktet på enhedscirklen = hosliggende/hypotenuse"],
  notationTaught: ["cos(v)", "≈ (tilnærmelsestegn)"],
  calculationMethodsTaught: ["tegne/finde punktet for en given vinkel på enhedscirklen, og aflæse dets x-koordinat som cosinus til vinklen"],
  workedExamples: [
    "v=60°: cos(60°)=0,5",
    "v=30°: cos(30°)≈0,87",
    "v=53° (anslået grafisk): cos(53°)≈0,60",
    "sammenligning: cos(70°) < cos(20°), fordi punktet ved 70° ligger tættere på y-aksen",
  ],
  prerequisiteConcepts: ["HF-MAT-C-17-03 (hvad er enhedscirklen)"],
  excludedConcepts: ["sinus (y-koordinaten) — HF-MAT-C-17-05", "tangens — HF-MAT-C-17-06"],
  expectedAbilities: ["aflæse eller vurdere cosinus til en given vinkel som x-koordinaten for det tilhørende punkt på enhedscirklen"],
  compatibleFamilyIds: ["unit-circle.read-cosine.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_17_04);

export default context_hf_mat_c_17_04;
