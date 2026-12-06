import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-14-07 ("Trekantens omkreds",
 * chapter "Grundlæggende geometri") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet. `triangle-basics.perimeter.v1` has two templates, both
 * directly from the manuscript's own two worked examples: the forward
 * sum, and the manuscript's own "omkreds og to sider kendt, find den
 * tredje" inverse.
 */
const context_hf_mat_c_14_07: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-14-07",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne beregne en trekants omkreds ved at lægge sidelængderne sammen. Eleven skal kunne anvende O=a+b+c og forstå, at omkredsen måles i længdeenheder.",
  definitions: ["omkredsen O af en trekant er den samlede længde hele vejen rundt: O = a + b + c"],
  conceptsIntroduced: [
    "omkredsen måles i en LÆNGDEenhed (fx meter), ikke en arealenhed (kvadratmeter) — to trekanter kan have samme omkreds uden at have samme areal",
    "alle tre sider skal stå i samme måleenhed, før man lægger dem sammen — en side i centimeter skal først omregnes, hvis de andre står i meter",
  ],
  formulasTaught: ["O = a + b + c"],
  notationTaught: [],
  calculationMethodsTaught: ["beregne omkredsen ved at lægge de tre sidelængder sammen", "finde en ukendt tredje side, når omkredsen og de to andre sider er kendt"],
  workedExamples: [
    "sider 5, 4, 6 meter → O = 5+4+6 = 15 meter",
    "O=24 cm, to sider 7 og 9 cm → tredje side c: 7+9+c=24, så c=24−16=8 cm",
    "ligesidet trekant, alle sider 6 cm → O = 6+6+6 = 18 cm",
  ],
  prerequisiteConcepts: ["HF-MAT-C-14-03 (trekantens side-notation a, b, c)"],
  excludedConcepts: ["trekantens areal — HF-MAT-C-14-08"],
  expectedAbilities: ["beregne en trekants omkreds fra dens tre sidelængder", "finde en ukendt side, når omkredsen og de to øvrige sider er kendt"],
  compatibleFamilyIds: ["triangle-basics.perimeter.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_14_07);

export default context_hf_mat_c_14_07;
