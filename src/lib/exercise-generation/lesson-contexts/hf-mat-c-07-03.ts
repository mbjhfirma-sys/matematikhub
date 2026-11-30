import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-07-03 ("Beregning af procentandelen",
 * chapter "Procentregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_07_03: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-07-03",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne bestemme, hvor mange procent en del udgør af en helhed. Eleven skal kunne anvende forholdet mellem delen og helheden og omregne resultatet til procent.",
  definitions: [
      "Procentandelen af en del i forhold til en helhed findes ved at dividere delen med helheden og omregne til procent.",
    ],
  conceptsIntroduced: [
      "Procentandel = (del/helhed) · 100, hvor helhed ikke må være nul",
      "Den almindelige fejl at ombytte del og helhed (helhed/del i stedet for del/helhed)",
      "Sammenligning af to gruppers relative andele uafhængigt af deres absolutte antal (andel ≠ antal)",
    ],
  formulasTaught: [
      "procentandel = (del / helhed) · 100 %, helhed ≠ 0",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "Division af del med helhed til decimaltal, derefter multiplikation med 100 for at få procent",
    ],
  workedExamples: [
      "9 ud af 30 cyklende elever -> 9/30 = 0,30 = 30 %",
      "Sammenligning af to grupper: 6 ud af 20 (30 %) versus 9 ud af 45 (20 %), som viser at den gruppe med flest i antal ikke nødvendigvis har den største andel",
    ],
  prerequisiteConcepts: [
      "Procent som hundrededele og omregning til decimaltal (HF-MAT-C-07-01)",
      "Beregning af en procentdel af en størrelse (HF-MAT-C-07-02)",
    ],
  excludedConcepts: [
      "Beregning af en procentdel af en størrelse (del findes, helhed og procent kendt) (hører til HF-MAT-C-07-02)",
      "Beregning af den oprindelige helhed ud fra en procentdel og en værdi (hører til HF-MAT-C-07-04)",
    ],
  expectedAbilities: [
      "Kan beregne hvor stor en procentdel en given del udgør af en given helhed",
      "Kan undgå fejlen at dividere helhed med del i stedet for del med helhed",
      "Kan sammenligne to forholds relative størrelse uafhængigt af deres absolutte antal",
    ],
  compatibleFamilyIds: [
      "percentage-calculate.share.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_07_03);

export default context_hf_mat_c_07_03;
