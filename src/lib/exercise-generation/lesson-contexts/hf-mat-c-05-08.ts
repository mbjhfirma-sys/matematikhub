import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-05-08 ("Ligninger med parenteser",
 * chapter "Lineære ligninger") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_05_08: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-05-08",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne løse ligninger, der indeholder parenteser, ved først at anvende parentesregler og derefter almindelige ligningsregler. Eleven skal eksempelvis kunne løse 3(x+2)=4x-11 og forklare hvert trin i omskrivningen.",
  definitions: [],
  conceptsIntroduced: [
      "en ligning med parenteser løses i to faser: først ganges parentesen ud (eller fjernes med fortegnsskift, hvis der står minus foran), derefter bruges de almindelige ligningsregler",
      "parentesregler og ligningsregler har forskellige funktioner og bruges i en bestemt rækkefølge",
    ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [
      "gange faktoren uden for parentesen med hvert led inde i parentesen (eller skifte fortegn på hvert led hvis der kun står minus)",
      "samle x-leddene på én side og de konstante led på den anden, som i en ligning med x på begge sider",
      "isolere x med division",
    ],
  workedExamples: [
      "3(x+2)=4x−11 → 3x+6=4x−11 → 6=x−11 → x=17",
      "−2(x−3) = −2x+6 (delberegning)",
      "10−(x−2)=5 → 10−x+2=5 → 12−x=5 → x=7",
    ],
  prerequisiteConcepts: [
      "multiplikation ind i parenteser (HF-MAT-C-04-04)",
      "minus foran parenteser (HF-MAT-C-04-05)",
      "ligninger med x på begge sider (HF-MAT-C-05-07)",
    ],
  excludedConcepts: [
      "ligninger med brøker — næste lektion (HF-MAT-C-05-09)",
    ],
  expectedAbilities: [
      "gange en parentes ud eller fjerne den med korrekt fortegnsskift i en ligning",
      "løse den resulterende ligning uden parenteser",
      "forklare hvorfor parentesreglerne skal anvendes før ligningsreglerne",
    ],
  compatibleFamilyIds: [
      "linear-equation.parentheses.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_05_08);

export default context_hf_mat_c_05_08;
