import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-14-11 ("Vinkelhalveringslinjen",
 * chapter "Grundlæggende geometri") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet. `triangle-basics.angle-bisector.v1` targets the one
 * exact numeric fact the manuscript itself drills ("hvad er halvdelen af
 * 80 grader?", "prøv med 115 grader") rather than the compass-and-
 * straightedge CONSTRUCTION method, which is a procedure to perform
 * with physical/dynamic-geometry tools, not a single checkable number.
 */
const context_hf_mat_c_14_11: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-14-11",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå, at en vinkelhalveringslinje deler en vinkel i to lige store vinkler. Eleven skal kunne identificere og konstruere vinkelhalveringslinjer i trekanter.",
  definitions: [
    "en vinkelhalveringslinje går gennem en vinkels toppunkt og deler åbningen i to PRÆCIS lige store vinkler",
    "vinkelhalveringslinjen fra vinkel A betegnes vₐ (fra B: v_B, osv., jf. formelsamlingen)",
  ],
  conceptsIntroduced: [
    "en vinkelhalveringslinje er ikke nødvendigvis en median — den halverer vinklen, men deler ikke automatisk den modstående side i to lige lange stykker",
    "den skal heller ikke nødvendigvis stå vinkelret på den modstående side, som højden gør",
    "den kan konstrueres med passer og lineal (to buer fra toppunktets ben, derefter to buer med samme åbning der skærer hinanden inde i vinklen) eller direkte med et værktøj i et dynamisk geometriprogram",
  ],
  formulasTaught: [],
  notationTaught: ["vₐ, v_B, v_C for vinkelhalveringslinjen fra hvert hjørne"],
  calculationMethodsTaught: ["beregne de to lige store delvinkler, en vinkelhalveringslinje deler en given vinkel i (vinklen divideret med 2)"],
  workedExamples: ["vinkel A=80° → delvinkler på 40° og 40° (80÷2=40, og 40+40=80)", "vinkel på 115° → delvinkler på 57,5° og 57,5° (115÷2=57,5)"],
  prerequisiteConcepts: ["HF-MAT-C-14-02 (vinkler og grader)"],
  excludedConcepts: ["midtnormalen — HF-MAT-C-14-12"],
  expectedAbilities: ["beregne de to lige store delvinkler, en vinkelhalveringslinje deler en given vinkel i"],
  compatibleFamilyIds: ["triangle-basics.angle-bisector.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_14_11);

export default context_hf_mat_c_14_11;
