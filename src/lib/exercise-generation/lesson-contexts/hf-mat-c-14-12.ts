import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-14-12 ("Midtnormalen", chapter
 * "Grundlæggende geometri") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet. `triangle-basics.perpendicular-bisector-distance.v1`
 * directly reuses the manuscript's own worked example structure (a point
 * P on the perpendicular bisector, at a known perpendicular distance
 * above the midpoint M of AB) and its own Pythagoras check (4,3 → 5) —
 * the defining EQUIDISTANCE property is exactly what gets computed and
 * graded, not merely asserted.
 */
const context_hf_mat_c_14_12: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-14-12",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå, at midtnormalen er den linje, der går vinkelret gennem et linjestykkes midtpunkt. Eleven skal kunne konstruere midtnormalen og forstå, at dens punkter har samme afstand til linjestykkets to endepunkter.",
  definitions: [
    "midtnormalen til et linjestykke AB er den rette linje, der går gennem AB's midtpunkt M og står vinkelret (90°) på AB",
    "ethvert punkt på midtnormalen har samme afstand til A som til B (ligger lige langt fra begge endepunkter)",
  ],
  conceptsIntroduced: [
    "for et punkt P på midtnormalen, i perpendikulær afstand fra M, danner PA og PB to retvinklede trekanter med samme to katetelængder (den vandrette halve AB, og den fælles lodrette afstand til P) — derfor er PA og PB altid lige lange, uanset hvor højt oppe på midtnormalen P ligger",
    "midtnormalen kan konstrueres med to cirkler med samme radius, centreret i hhv. A og B — linjen gennem cirklernes to skæringspunkter ER midtnormalen",
    "midtnormalen er en HEL ret linje gennem midtpunktet (ikke kun et linjestykke fra et hjørne, som medianen) og behøver ikke gå gennem noget hjørne",
  ],
  formulasTaught: ["afstand fra et punkt P på midtnormalen til et endepunkt: √((AB/2)² + h²), hvor h er P's vinkelrette afstand til M (Pythagoras)"],
  notationTaught: [],
  calculationMethodsTaught: ["beregne afstanden fra et punkt på midtnormalen til linjestykkets endepunkter, givet linjestykkets længde og punktets vinkelrette afstand til midtpunktet"],
  workedExamples: ["AB=8 cm (så halvdelen er 4 cm), P ligger 3 cm over M → PA = PB = √(4²+3²) = √25 = 5 cm"],
  prerequisiteConcepts: ["HF-MAT-C-14-10 (midtpunkt af et linjestykke)"],
  excludedConcepts: [],
  expectedAbilities: ["beregne afstanden fra et punkt på midtnormalen til linjestykkets to endepunkter, og bekræfte at de to afstande er lige store"],
  compatibleFamilyIds: ["triangle-basics.perpendicular-bisector-distance.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_14_12);

export default context_hf_mat_c_14_12;
