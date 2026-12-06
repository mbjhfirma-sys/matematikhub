import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-14-10 ("Medianen i en trekant",
 * chapter "Grundlæggende geometri") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet. `triangle-basics.median-length.v1` is a direct,
 * manuscript-faithful equivalent of "construct it in a dynamic geometry
 * program and measure": the manuscript's own worked example places B,C
 * on the x-axis and A at a fixed point, finds M as the midpoint, and
 * confirms AM=5 via Pythagoras on the 3-4-5 right triangle formed by A's
 * horizontal/vertical offset from M — this family reproduces exactly
 * that coordinate-geometry computation (midpoint, then the distance
 * formula) rather than building a bespoke draggable-construction widget
 * for one lesson.
 */
const context_hf_mat_c_14_10: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-14-10",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå, at en median går fra et hjørne til midtpunktet på den modstående side. Eleven skal kunne identificere og konstruere en median og bestemme dens længde ved hjælp af et dynamisk geometriprogram.",
  definitions: ["en median fra et hjørne er linjestykket fra det hjørne til MIDTPUNKTET på den modstående side", "medianen fra A til side a (=BC) betegnes mₐ"],
  conceptsIntroduced: [
    "medianen skal ramme sidens midtpunkt — den behøver IKKE stå vinkelret på siden (det er forskellen fra højden)",
    "medianen og højden fra samme hjørne falder kun sammen i særlige tilfælde (fx fra toppunktet i en ligebenet trekant)",
    "medianens længde kan bestemmes ved at placere trekanten i et koordinatsystem, finde sidens midtpunkt, og bruge Pythagoras (afstandsformlen) på de vandrette og lodrette afstande fra hjørnet til midtpunktet",
    "en trekant har tre medianer, én fra hvert hjørne",
  ],
  formulasTaught: ["midtpunkt af linjestykke fra (x₁,y₁) til (x₂,y₂): ((x₁+x₂)/2, (y₁+y₂)/2)", "afstand mellem to punkter via Pythagoras: √((Δx)²+(Δy)²)"],
  notationTaught: ["mₐ, m_b, m_c for medianen til hver af de tre sider"],
  calculationMethodsTaught: ["finde midtpunktet M af siden BC, når B og C's koordinater er kendt", "beregne medianens længde AM via afstandsformlen (Pythagoras)"],
  workedExamples: [
    "B=(0,0), C=(10,0), A=(2,4): M (midtpunkt af BC) = (5,0); fra A til M er der 3 cm vandret og 4 cm lodret; AM = √(3²+4²) = √25 = 5 cm",
  ],
  prerequisiteConcepts: ["HF-MAT-C-14-09 (højden, som medianen sammenlignes med)"],
  excludedConcepts: ["vinkelhalveringslinjen — HF-MAT-C-14-11", "midtnormalen — HF-MAT-C-14-12"],
  expectedAbilities: ["finde midtpunktet af en trekants side ud fra endepunkternes koordinater", "beregne en medians længde ved hjælp af afstandsformlen"],
  compatibleFamilyIds: ["triangle-basics.median-length.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_14_10);

export default context_hf_mat_c_14_10;
