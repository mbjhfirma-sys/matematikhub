import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-03-04 ("Kvadratrødder",
 * chapter "Potenser og rødder") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_03_04: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-03-04",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå kvadratroden som den ikke-negative størrelse, der ganget med sig selv giver tallet under rodtegnet. Eleven skal kunne beregne simple kvadratrødder og forstå sammenhængen mellem anden potens og kvadratrod.",
  definitions: [
      "kvadratroden af et tal er det ikke-negative tal, som ganget med sig selv giver tallet under rodtegnet",
      "kvadratrod gør kvadrering om, for den ikke-negative værdi",
    ],
  conceptsIntroduced: [
      "kvadratroden kan findes geometrisk som sidelængden af et kvadrat med et givet areal",
      "en kvadratrod har altid en entydig, ikke-negativ værdi — i modsætning til ligningen x^2=tal, som kan have to løsninger",
      "man kan ikke tage kvadratroden af et negativt tal og få et reelt tal",
      "når tallet under roden ikke er et perfekt kvadrat, kan man indkredse værdien mellem to hele tal og bruge et digitalt værktøj for en tilnærmet decimalværdi, men beholde den eksakte rodværdi i mellemregninger",
    ],
  formulasTaught: [],
  notationTaught: [
      "kvadratrodstegn √ (uden lille tal ved roden betyder kvadratrod/andenrod)",
    ],
  calculationMethodsTaught: [
      "finde kvadratroden af et perfekt kvadrat ved at genkende hvilket tal ganget med sig selv giver det",
      "indkredse kvadratroden af et ikke-perfekt kvadrat mellem to hele tal",
      "skelne mellem den eksakte rodværdi og en afrundet tilnærmelse",
    ],
  workedExamples: [
      "√25 = 5 (5·5=25)",
      "√49 = 7",
      "√0 = 0",
      "√10 ligger mellem 3 og 4 (da 3^2=9 og 4^2=16); ≈ 3,162",
      "√25=5 men x^2=25 har to løsninger (5 og −5)",
      "√20 ligger mellem 4 og 5, eksakt √20, ≈ 4,47",
    ],
  prerequisiteConcepts: [
      "hvad er en potens (HF-MAT-C-03-01)",
    ],
  excludedConcepts: [
      "kubikrødder og n'te rødder — næste lektion (HF-MAT-C-03-05)",
      "løsning af potensligninger — senere lektion (HF-MAT-C-03-06)",
    ],
  expectedAbilities: [
      "beregne kvadratroden af et perfekt kvadrat",
      "forklare hvorfor kvadratroden altid er ikke-negativ",
      "forklare hvorfor et negativt tal ikke har en reel kvadratrod",
    ],
  compatibleFamilyIds: [
      "root-meaning.square-root.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_03_04);

export default context_hf_mat_c_03_04;
