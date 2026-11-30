import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-04-06 ("Multiplikation af to parenteser",
 * chapter "Algebra og bogstavregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_04_06: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-04-06",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne multiplicere to flerleddede parenteser ved at gange hvert led i den første parentes med hvert led i den anden. Eleven skal forstå sammenhængen (a+b)(c+d)=ac+ad+bc+bd og kunne visualisere reglen gennem en opdelt arealmodel.",
  definitions: [
      "(a+b)(c+d) = ac+ad+bc+bd — hvert led i den første parentes ganges med hvert led i den anden parentes (fire produkter i alt)",
    ],
  conceptsIntroduced: [
      "en arealmodel (et rektangel delt i fire mindre rektangler) illustrerer hvorfor man får netop fire produkter",
      "efter man har ganget ud, skal man samle de ens led for at få det reducerede resultat",
      "metoden gælder også når led er negative, og fortegnene følger de almindelige multiplikationsregler",
    ],
  formulasTaught: [
      "(a+b)(c+d) = ac+ad+bc+bd",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "gange hvert led i den første parentes med hvert led i den anden parentes (fire produkter)",
      "samle ens led efter udgangning for at reducere resultatet",
      "kontrollere resultatet ved at indsætte en talværdi for variablen i både de oprindelige parenteser og det reducerede udtryk",
    ],
  workedExamples: [
      "(x+2)(x+3) = x²+2x+3x+6 = x²+5x+6",
      "(x−2)(x+3) = x²+3x−2x−6 = x²+x−6",
      "(x−2)(x+4) = x²+4x−2x−8 = x²+2x−8 (kontrolleret med x=3: begge giver 7)",
    ],
  prerequisiteConcepts: [
      "reduktion af algebraiske udtryk (HF-MAT-C-04-03)",
      "multiplikation ind i parenteser (HF-MAT-C-04-04)",
    ],
  excludedConcepts: [
      "kvadratsætninger/andengradsligninger — ikke behandlet i denne lektion",
    ],
  expectedAbilities: [
      "gange to flerleddede parenteser med hinanden ved at danne alle fire produkter",
      "samle ens led efter udgangning",
      "forklare sammenhængen med arealmodellen",
    ],
  compatibleFamilyIds: [
      "algebra-expand.binomial-product.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_04_06);

export default context_hf_mat_c_04_06;
