import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-03-05 ("Kubikrødder og n-te rødder",
 * chapter "Potenser og rødder") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_03_05: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-03-05",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå sammenhængen mellem højere potenser og rødder. Eleven skal kunne anvende kubikrod og n-te rod til at bestemme ukendte størrelser og eksempelvis løse en simpel ligning som x^3=27.",
  definitions: [
      "kubikroden (tredjeroden) af et tal er det tal, som ganget med sig selv tre gange giver tallet under roden",
      "en n'te rod af et tal er det tal som opløftet i n'te giver tallet under roden; det lille tal ved rodtegnet (roden orden) fortæller hvilken potens der gøres om",
    ],
  conceptsIntroduced: [
      "en ulige rod (fx kubikrod) af et negativt tal har en reel, negativ værdi",
      "en lige rod (fx kvadratrod, fjerderod) af et negativt tal har ingen reel værdi",
      "en lige rod af et ikke-negativt tal angiver altid den ikke-negative værdi",
      "en ligning som x^3=27 løses ved at tage kubikroden på begge sider",
    ],
  formulasTaught: [],
  notationTaught: [
      "rodtegn med lille tal for rodens orden, fx ³√ for kubikrod, ⁴√ for fjerderod",
    ],
  calculationMethodsTaught: [
      "finde en n'te rod ved at identificere hvilket tal opløftet i n'te giver tallet under roden",
      "løse en ligning x^n=k ved at tage den n'te rod på begge sider",
      "afgøre om en rod af et negativt tal har en reel værdi, afhængigt af om rodens orden er lige eller ulige",
    ],
  workedExamples: [
      "³√27 = 3 (3·3·3=27)",
      "x^3=27 → x=³√27=3",
      "⁴√16 = 2 (2·2·2·2=16)",
      "³√(−8) = −2",
      "⁴√(−81) har ingen reel værdi, men ³√(−64) = −4",
      "³√10 ligger mellem 2 og 3",
    ],
  prerequisiteConcepts: [
      "kvadratrødder (HF-MAT-C-03-04)",
      "potensregneregler (HF-MAT-C-03-02)",
    ],
  excludedConcepts: [
      "potensligninger med koefficienter og konstanter — næste lektion (HF-MAT-C-03-06)",
    ],
  expectedAbilities: [
      "beregne en kubikrod eller n'te rod af et tal",
      "løse en simpel ligning på formen x^n=k ved at tage den rigtige rod",
      "forklare forskellen mellem lige og ulige rødder af negative tal",
    ],
  compatibleFamilyIds: [
      "root-meaning.nth-root.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_03_05);

export default context_hf_mat_c_03_05;
