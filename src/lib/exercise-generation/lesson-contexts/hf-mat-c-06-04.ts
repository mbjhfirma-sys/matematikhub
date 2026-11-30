import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-06-04 ("Formler med brøker",
 * chapter "Formler og formelomskrivning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_06_04: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-06-04",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne isolere en variabel i en formel, som indeholder en brøk. Eleven skal eksempelvis kunne omskrive A=½hg til h=2A/g og forstå de enkelte algebraiske trin.",
  definitions: [],
  conceptsIntroduced: [
      "en brøkfaktor som ½ fjernes ved at gange begge sider med 2 (det reciprokke tal), ikke ved at dividere med 2 — en typisk fejl er at forveksle disse",
      "en ukendt i en nævner (fx t i v=s/t) flyttes ud ved først at gange begge sider med nævneren, ikke ved at ombytte bogstaverne direkte",
    ],
  formulasTaught: [
      "A = ½hg ⟹ h = 2A/g",
      "v = s/t ⟹ t = s/v",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "gange begge sider af formlen med 2 for at fjerne en faktor ½",
      "dividere begge sider med en resterende faktor for at isolere variablen",
      "gange begge sider med nævneren, når den ukendte står i en nævner, og derefter dividere for at isolere den",
    ],
  workedExamples: [
      "A=½hg, A=30 cm², g=12 cm → h=2·30/12=5 cm",
      "v=s/t, s=90 km, v=60 km/t → t=90/60=1,5 time",
    ],
  prerequisiteConcepts: [
      "isolering af en variabel (HF-MAT-C-06-03)",
      "division af brøker (HF-MAT-C-02-06)",
    ],
  excludedConcepts: [
      "formler med potenser og rødder — næste lektion (HF-MAT-C-06-05)",
    ],
  expectedAbilities: [
      "fjerne en brøkfaktor i en formel ved at gange med det reciprokke tal",
      "flytte en ukendt ud af en nævner ved at gange begge sider med nævneren",
      "isolere den ønskede variabel og indsætte konkrete tal",
    ],
  compatibleFamilyIds: [
      "formula-rearrange.isolate-fraction.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_06_04);

export default context_hf_mat_c_06_04;
