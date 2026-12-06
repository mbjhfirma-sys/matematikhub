import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-14-14 ("Areal af parallelogram og
 * trapez", chapter "Grundlæggende geometri") — extracted from its real
 * manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet.
 */
const context_hf_mat_c_14_14: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-14-14",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne identificere grundlinjer, parallelle sider og højder og anvende de relevante arealformler. Eleven skal kunne opdele sammensatte geometriske figurer i enklere figurer og beregne det samlede areal.",
  definitions: [
    "et parallelogram har to par parallelle modstående sider; areal A = h · g (højde gange grundlinje — den skrå side skal IKKE bruges i formlen)",
    "et trapez har ét par parallelle sider, a og b; areal A = ½ · h · (a + b) — gennemsnittet af de parallelle sider, ganget med højden",
  ],
  conceptsIntroduced: [
    "et parallelogram kan klippes og flyttes (en trekant fra den ene ende til den anden) til et rektangel med samme grundlinje og højde, uden at ændre arealet — det forklarer, hvorfor A=h·g",
    "to kopier af samme trapez, sat sammen langs en ikke-parallel side, danner et parallelogram med grundlinje (a+b) — det forklarer, hvorfor trapezets areal er halvdelen af (a+b)·h",
    "sammensatte figurer, der grænser op til hinanden uden at overlappe, får man det samlede areal af ved blot at lægge delarealerne sammen",
  ],
  formulasTaught: ["parallelogram: A = h · g", "trapez: A = ½ · h · (a + b)"],
  notationTaught: [],
  calculationMethodsTaught: ["beregne et parallelograms areal fra grundlinje og vinkelret højde", "beregne et trapez's areal fra de to parallelle sider og den vinkelrette højde", "lægge delarealer af to tilstødende (ikke-overlappende) figurer sammen"],
  workedExamples: [
    "parallelogram: grundlinje 8 cm, skrå side 5 cm (bruges IKKE), højde 4 cm → A = 8·4 = 32 cm²",
    "trapez: parallelle sider 10 og 6 cm, højde 4 cm → A = ½·4·(10+6) = ½·4·16 = 32 cm²",
    "parallelogram (32 cm²) og trapez (32 cm²) side om side, uden overlap → samlet areal 64 cm²",
    "trapez: parallelle sider 4 og 8 meter, højde 3 meter → A = ½·3·(4+8) = ½·3·12 = 18 m²",
  ],
  prerequisiteConcepts: ["HF-MAT-C-14-08 (trekantens arealformel, som dette areal bygger videre på)"],
  excludedConcepts: ["cirklens areal — HF-MAT-C-14-13 (en anden figurtype)"],
  expectedAbilities: ["beregne et parallelograms areal", "beregne et trapez's areal", "lægge to tilstødende figurers arealer sammen til et samlet areal"],
  compatibleFamilyIds: ["quadrilateral-basics.area.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_14_14);

export default context_hf_mat_c_14_14;
