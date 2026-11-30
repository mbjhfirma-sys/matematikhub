import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-05-09 ("Ligninger med brøker",
 * chapter "Lineære ligninger") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_05_09: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-05-09",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne løse førstegradsligninger med brøker ved at multiplicere begge sider med en passende fællesnævner. Eleven skal forstå, hvordan brøkerne dermed kan fjernes, så ligningen bliver enklere at løse.",
  definitions: [],
  conceptsIntroduced: [
      "man kan fjerne brøker fra en ligning ved at gange begge sider med en fællesnævner for alle de faste nævnere i ligningen",
      "hele hver side (ikke kun ét led) skal ganges med fællesnævneren, inklusive konstante led uden brøk",
      "hvis en nævner indeholder den ubekendte, skal man undersøge hvilke værdier der gør nævneren nul (nævnt som en forudsætning, ikke udfoldet i denne lektion da nævnerne her kun er faste tal)",
    ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [
      "finde den mindste fællesnævner for alle brøkernes nævnere i ligningen",
      "gange begge sider af ligningen med fællesnævneren, led for led",
      "løse den resulterende ligning uden brøker som en almindelig førstegradsligning",
    ],
  workedExamples: [
      "x/2+x/3=10 → (gang med 6) 3x+2x=60 → 5x=60 → x=12",
      "x/4+2=x/6+3 → (gang med 12) 3x+24=2x+36 → x=12",
    ],
  prerequisiteConcepts: [
      "addition af brøker (HF-MAT-C-02-03)",
      "ligninger med x på begge sider (HF-MAT-C-05-07)",
      "ligninger med parenteser (HF-MAT-C-05-08)",
    ],
  excludedConcepts: [
      "ligninger hvor den ubekendte selv står i en nævner — ikke behandlet i denne lektion",
    ],
  expectedAbilities: [
      "finde en fællesnævner for brøkerne i en ligning",
      "gange en ligning med en fællesnævner for at fjerne brøker, inklusive konstante led",
      "løse den resulterende brøkfri ligning",
    ],
  compatibleFamilyIds: [
      "linear-equation.fractions.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_05_09);

export default context_hf_mat_c_05_09;
