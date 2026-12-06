import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-14-01 ("Geometriske grundbegreber",
 * chapter "Grundlæggende geometri") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet — do not change this to "human_reviewed" without that
 * review actually occurring. The first lesson of a genuinely new
 * curriculum domain for this codebase (Euclidean geometry) — no existing
 * family or widget from chapters 01-13 is reusable here.
 * `geometry-basics.lines-relationship.v1` targets the one crisp,
 * randomizable numeric criterion this lesson states explicitly (two
 * lines crossing at exactly 90° are perpendicular); point/line-segment/
 * parallel-lines notation reading is covered by the worked example and
 * reasoning check instead of a dedicated family, since those are
 * structural/vocabulary facts rather than a varying computation.
 */
const context_hf_mat_c_14_01: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-14-01",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kende og kunne anvende begreberne punkt, linje, linjestykke, sidelængde, parallelle linjer og vinkelrette linjer. Eleven skal kunne forstå og anvende matematisk notation for geometriske figurer.",
  definitions: [
    "et punkt viser en placering og har ikke selv længde eller bredde",
    "et linjestykke er en afgrænset del af en ret linje med to endepunkter, f.eks. AB, hvor AB (uden pil) betegner dens LÆNGDE",
    "en ret linje har i teorien ingen endepunkter og fortsætter i begge retninger",
    "to rette linjer er parallelle, hvis de ligger i samme plan og aldrig mødes — afstanden mellem dem er den samme hele vejen",
    "to rette linjer er vinkelrette på hinanden, hvis de danner en vinkel på 90° dér, hvor de mødes",
  ],
  conceptsIntroduced: [
    "de samme begreber (punkt, linjestykke, hjørne) bruges, uanset om de beskriver et landkort eller en geometrisk figur som en trekant",
    "en streg mellem to markerede punkter er et linjestykke (har to endepunkter), ikke en uendelig ret linje",
  ],
  formulasTaught: [],
  notationTaught: ["AB (uden overstreg/pil) for linjestykkets LÆNGDE, når AB er navnet på linjestykket mellem punkterne A og B", "en lille firkant i et hjørne markerer en ret vinkel (90°)"],
  calculationMethodsTaught: ["afgøre, om to linjer er vinkelrette, ved at sammenligne vinklen mellem dem med 90°"],
  workedExamples: [
    "et lille områdekort: punkt A (husets indgang), punkt B, linjestykket AB=6 meter; en sti krydser vejen i en vinkel på 90°, så sti og vej er vinkelrette på hinanden",
    "to lige skinner på en jernbane er parallelle: de mødes aldrig, uanset hvor langt de forlænges",
  ],
  prerequisiteConcepts: [],
  excludedConcepts: ["trekantens egen hjørne/vinkel/side-notation (store/små bogstaver) — HF-MAT-C-14-03"],
  expectedAbilities: ["afgøre, om to linjer, der mødes i en given vinkel, er vinkelrette på hinanden", "forklare forskellen på en ret linje, et linjestykke og et punkt"],
  compatibleFamilyIds: ["geometry-basics.lines-relationship.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_14_01);

export default context_hf_mat_c_14_01;
