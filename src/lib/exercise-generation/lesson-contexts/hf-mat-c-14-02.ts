import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-14-02 ("Vinkler", chapter
 * "Grundlæggende geometri") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet. `angle-basics.classify.v1` mirrors the manuscript's own
 * practice shape directly (its own "vurdér 25°, 90° og 155°" exercise).
 */
const context_hf_mat_c_14_02: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-14-02",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå, hvad en vinkel er, og hvordan den måles i grader. Eleven skal kunne genkende spidse, rette og stumpe vinkler samt forstå betydningen af en vinkel på henholdsvis 90° og 180°.",
  definitions: [
    "en vinkel er åbningen mellem to ben, der begynder i det samme punkt (toppunktet)",
    "en spids vinkel er større end 0° og mindre end 90°",
    "en ret vinkel er præcis 90°",
    "en stump vinkel er større end 90° og mindre end 180°",
    "en lige vinkel er præcis 180° — benene peger i hver sin retning langs en ret linje",
  ],
  conceptsIntroduced: [
    "en vinkels størrelse afhænger kun af retningerne på dens to ben, ikke af, hvor lange benene er tegnet",
    "en vinkelmåler har to talskalaer — man skal tjekke, hvilken skala der starter ved 0° ved det ben, man måler fra, og forkaste det urealistiske aflæsning (fx 140° når åbningen klart er mindre end en ret vinkel)",
  ],
  formulasTaught: [],
  notationTaught: ["° for grader", "en lille firkant mellem benene markerer en ret vinkel (90°)"],
  calculationMethodsTaught: ["klassificere en given vinkel som spids, ret, stump eller lige ved at sammenligne den med 90° og 180°"],
  workedExamples: ["25° er mindre end 90° og derfor spids", "90° er ret", "155° ligger mellem 90° og 180° og er derfor stump"],
  prerequisiteConcepts: ["HF-MAT-C-14-01 (grundbegreber, herunder vinkelrette linjer som netop 90°)"],
  excludedConcepts: ["trekantens vinkelsum — HF-MAT-C-14-05"],
  expectedAbilities: ["klassificere en vinkel som spids, ret, stump eller lige ud fra dens gradtal"],
  compatibleFamilyIds: ["angle-basics.classify.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_14_02);

export default context_hf_mat_c_14_02;
