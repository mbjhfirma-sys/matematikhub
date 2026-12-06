import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-14-06 ("Bevis for trekantens
 * vinkelsum", chapter "Grundlæggende geometri") — extracted from its real
 * manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet. A genuine PROOF-walkthrough lesson —
 * "follow a geometric argument", not a parametrized computation — so
 * this is content-only (worked example + reasoning check), the same
 * honest treatment already established for HF-MAT-C-09-01/09-02/11-01/
 * 13-13. `compatibleFamilyIds` names `triangle-basics.angle-sum.v1`
 * (HF-MAT-C-14-05) — the computational skill THIS PROOF justifies, not a
 * dynamic mechanism for the proof itself (no family or teaching activity
 * in this codebase visualizes a parallel-line/alternate-angles
 * construction, and building one bespoke interactive proof-animation
 * widget for a single lesson would be disproportionate engineering for
 * what the manuscript itself frames as an oral-exam explanation to
 * reproduce, not a skill to drill with varying numbers) — the same
 * "closest existing family for conceptual reinforcement" honesty already
 * established for HF-MAT-C-13-13's own context.
 */
const context_hf_mat_c_14_06: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-14-06",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne følge et geometrisk bevis for, at vinkelsummen i en trekant er 180°. Eleven skal forstå, hvordan en parallel linje gennem et af trekantens hjørner kan anvendes til at samle trekantens tre vinkler i en lige vinkel.",
  definitions: [
    "et bevis er en sammenhængende matematisk argumentation, der viser, hvorfor en påstand nødvendigvis er sand under de givne forudsætninger — uden at måle på en konkret tegning",
    "alternatvinkler: når en linje skærer to parallelle linjer, er de vinkler, der ligger mellem de parallelle linjer på hver sin side af den skærende linje, lige store",
  ],
  conceptsIntroduced: [
    "beviset tegner en ny ret linje gennem hjørne C, parallel med siden AB — det skaber to par alternatvinkler (ved A og ved C, ved B og ved C), som hver er lige store",
    "de tre vinkler A, C, B ligger derefter side om side ved C, under den nye parallelle linje, og udfylder tilsammen en lige vinkel (180°) uden huller eller overlap",
    "beviset bruger ingen særlig sidelængde eller vinkelstørrelse — det virker derfor for ENHVER trekant, også en stumpvinklet, ikke kun det ene tegnede eksempel",
    "et konkret taleksempel (fx A=40°, B=60°, så den orange vinkel ved C må være 80°) illustrerer reglen, men er ikke selv beviset for, at den gælder generelt",
  ],
  formulasTaught: ["A + B + C = 180°"],
  notationTaught: [],
  calculationMethodsTaught: [],
  workedExamples: [
    "trekant ABC, parallel linje gennem C: alternatvinklerne ved C (blå = A, grøn = B) plus trekantens egen orange vinkel C udfylder en lige vinkel, 180°, dvs. A+C+B=180°",
    "talcheck: A=40°, B=60° → den orange vinkel ved C er 80°, og 40+80+60=180",
  ],
  prerequisiteConcepts: ["HF-MAT-C-14-01 (parallelle linjer)", "HF-MAT-C-14-05 (vinkelsumreglen, som bruges her)"],
  excludedConcepts: [],
  expectedAbilities: ["forklare med egne ord, hvorfor en parallel linje gennem et hjørne beviser, at vinkelsummen altid er 180°", "pege på de to par alternatvinkler i beviset og forklare, hvorfor de er lige store"],
  compatibleFamilyIds: ["triangle-basics.angle-sum.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_14_06);

export default context_hf_mat_c_14_06;
