import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-14-13 ("Cirklens areal og
 * omkreds", chapter "Grundlæggende geometri") — extracted from its real
 * manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet. `circle-basics.area-and-
 * circumference.v1` deliberately generates some instances with the
 * DIAMETER given instead of the radius — the manuscript explicitly names
 * "en typisk fejl" (using the diameter as if it were the radius) as the
 * exact mistake to guard against, so the family exercises it directly
 * rather than only ever giving r.
 */
const context_hf_mat_c_14_13: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-14-13",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kende begreberne centrum, radius, diameter og pi. Eleven skal kunne anvende formlerne A=πr² og O=2πr og forstå forskellen mellem cirklens areal og omkreds.",
  definitions: [
    "centrum er cirklens midtpunkt; radius r er afstanden fra centrum til kanten; diameteren er 2r (en linje fra én side af cirklen gennem centrum til den modsatte side)",
    "π (pi) er forholdet mellem en cirkels omkreds og dens diameter — altid det samme tal, cirka 3,14159, med uendeligt mange decimaler uden gentaget mønster",
    "omkreds: O = 2πr (længden hele vejen rundt om cirklen)",
    "areal: A = πr² (fladen indenfor cirklen)",
  ],
  conceptsIntroduced: [
    "en typisk fejl er at indsætte en opgivet DIAMETER direkte som radius — man skal altid huske at halvere diameteren først, hvis det er den, der er opgivet",
    "fordobles radius, fordobles omkredsen også, men arealet bliver FIRE gange så stort, fordi radius indgår i anden potens i arealformlen",
  ],
  formulasTaught: ["O = 2πr", "A = πr²"],
  notationTaught: ["r for radius, π for pi"],
  calculationMethodsTaught: ["beregne omkreds og areal fra en given radius", "beregne omkreds og areal fra en given diameter (ved først at halvere den til radius)"],
  workedExamples: [
    "r=3 meter → O=2π·3=6π ≈ 18,85 meter; A=π·3²=9π ≈ 28,27 m²",
    "diameter=10 cm → radius=5 cm → O=10π cm; A=25π cm² (IKKE π·10²)",
  ],
  prerequisiteConcepts: [],
  excludedConcepts: ["areal af parallelogram/trapez — HF-MAT-C-14-14", "rumfang/overfladeareal af runde rumlige figurer — HF-MAT-C-14-15"],
  expectedAbilities: ["beregne en cirkels omkreds og areal, givet radius eller diameter", "undgå at forveksle diameter og radius"],
  compatibleFamilyIds: ["circle-basics.area-and-circumference.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_14_13);

export default context_hf_mat_c_14_13;
