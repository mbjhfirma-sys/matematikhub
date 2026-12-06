import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-15-06 ("Skalafaktor, omkreds og
 * areal", chapter "Ensvinklede trekanter") — extracted from its real
 * manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet.
 */
const context_hf_mat_c_15_06: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-15-06",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå, hvordan en forstørrelse af en trekants sidelængder påvirker omkredsen og arealet. Eleven skal kunne undersøge, hvorfor omkredsen multipliceres med k, mens arealet multipliceres med k^2.",
  definitions: [],
  conceptsIntroduced: [
    "ganges alle tre sider a,b,c med k, bliver den nye omkreds k·a+k·b+k·c=k·(a+b+c) — den GAMLE omkreds ganget med k (k kan sættes uden for en parentes)",
    "ganges grundlinje OG højde begge med k, bliver det nye areal ½·(k·g)·(k·h)=k²·(½·g·h) — den GAMLE areal ganget med k², fordi BÅDE grundlinje og højde (to dimensioner) skaleres",
    "en formindskelse med k=0,5 halverer omkredsen, men arealet bliver kun en FJERDEDEL (0,5²=0,25) af det oprindelige",
  ],
  formulasTaught: ["ny omkreds = k · (gammel omkreds)", "nyt areal = k² · (gammelt areal)"],
  notationTaught: [],
  calculationMethodsTaught: ["beregne den nye omkreds eller det nye areal, givet den oprindelige værdi og skalafaktoren k", "beregne den oprindelige omkreds eller det oprindelige areal, givet den nye værdi og k"],
  workedExamples: [
    "trekant 3,4,5 cm (omkreds 12 cm, areal 6 cm²), k=2: ny trekant 6,8,10 cm, ny omkreds 24 cm (=2·12), nyt areal 24 cm² (=2²·6, IKKE 2·6)",
    "k=0,5, oprindeligt areal 40 cm²: nyt areal=0,5²·40=0,25·40=10 cm²",
  ],
  prerequisiteConcepts: ["HF-MAT-C-15-03 (skalafaktoren k)", "HF-MAT-C-14-07/14-08 (trekantens omkreds og areal)"],
  excludedConcepts: [],
  expectedAbilities: ["beregne den nye omkreds eller det nye areal efter en skalering med k", "beregne den oprindelige omkreds eller det oprindelige areal, givet den skalerede værdi og k", "forklare, hvorfor arealet skaleres med k² og ikke k"],
  compatibleFamilyIds: ["similar-triangles.scale-perimeter-area.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_15_06);

export default context_hf_mat_c_15_06;
