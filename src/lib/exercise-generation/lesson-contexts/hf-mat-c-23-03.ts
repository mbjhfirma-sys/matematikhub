import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-23-03 ("Matematisk problemløsning",
 * chapter "Matematiske metoder og eksamensforberedelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_23_03: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-23-03",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne analysere en matematisk problemstilling, identificere relevante oplysninger, vælge en løsningsmetode, gennemføre beregningerne og kontrollere resultatet. Eleven skal forstå, at en korrekt løsning består af mere end blot et facit.",
  definitions: [],
  conceptsIntroduced: [
      "en fuld problemløsning har flere trin: læs opgaven, navngiv den ukendte størrelse, opstil en ligning, løs den, og kontrollér svaret i den oprindelige situation",
      "svaret skal fortolkes i opgavens sammenhæng — et decimaltal er ikke altid en gyldig løsning (f.eks. kan man ikke betale for 0,4 besøg)",
      "en graf kan give en anden repræsentation af samme løsning (skæring mellem to linjer)",
    ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [
      "opstille og løse en lineær ligning af formen fast udgift + pris·antal = budget, og fortolke/afrunde resultatet i konteksten",
    ],
  workedExamples: [
      "svømmehal: 60 kr. oprettelse + 25 kr. pr. besøg, budget 210 kr.: 60 + 25x = 210 ⟺ x = 6 besøg; kontrol: 6·25 + 60 = 210",
      "samme model med budget 220 kr.: (220−60)/25 = 6,4 → kun 6 hele besøg er muligt, da 0,4 besøg ikke kan betales",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-05 (lineære ligninger)",
      "HF-MAT-C-10 (lineære funktioner)",
    ],
  excludedConcepts: [],
  expectedAbilities: [
      "gennemføre en komplet problemløsning: opstille en ligning fra en tekst, løse den, og kontrollere og fortolke svaret i konteksten",
    ],
  compatibleFamilyIds: [
      "linear-equation.word-problem.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_23_03);

export default context_hf_mat_c_23_03;
