import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-05-13 ("Opstilling af ligninger ud fra tekst",
 * chapter "Lineære ligninger") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_05_13: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-05-13",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne oversætte en praktisk problemstilling til en matematisk ligning. Eleven skal kunne vælge en ubekendt, identificere de kendte størrelser, opstille ligningen, løse den og forklare resultatets betydning i den oprindelige situation.",
  definitions: [],
  conceptsIntroduced: [
      "man skal vælge og skrive ned hvad den ubekendte x konkret betyder (med enhed), så ligningen har en tydelig forbindelse til opgaven",
      "et fast gebyr/grundbeløb og en variabel del (pris pr. enhed gange antal) oversættes til en ligning på formen (pris pr. enhed)·x + (fast beløb) = (totalbeløb)",
      "løsningen skal fortolkes og besvares med ord og korrekt enhed i den oprindelige sammenhæng, ikke bare som et rent tal",
      "en negativ eller på anden måde meningsløs løsning skal undersøges i forhold til om den giver mening i den praktiske situation",
      "det er vigtigt at skelne mellem et gebyr for hele købet og et gebyr pr. enhed, da det giver forskellige ligninger",
    ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [
      "vælge en ubekendt og skrive dens betydning og enhed",
      "oversætte en tekstopgaves kendte størrelser til et algebraisk udtryk og en ligning",
      "løse ligningen og fortolke resultatet i opgavens oprindelige sammenhæng",
    ],
  workedExamples: [
      "cykeludlejning: 25x+40=140 → x=4 timer",
      "billetter: 4x+20=260 → x=60 kr pr. billet",
    ],
  prerequisiteConcepts: [
      "ligninger med x på begge sider (HF-MAT-C-05-07)",
      "kontrol af ligningens løsning (HF-MAT-C-05-10)",
    ],
  excludedConcepts: [
      "ligninger med flere ubekendte eller systemer af ligninger — ikke behandlet i denne lektion",
    ],
  expectedAbilities: [
      "vælge en passende ubekendt og beskrive dens betydning",
      "opstille en ligning der korrekt modellerer en tekstopgave",
      "løse ligningen og besvare det oprindelige spørgsmål med korrekt enhed og fortolkning",
    ],
  compatibleFamilyIds: [
      "linear-equation.word-problem.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_05_13);

export default context_hf_mat_c_05_13;
