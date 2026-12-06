import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-14-08 ("Trekantens areal", chapter
 * "Grundlæggende geometri") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet. Shares `triangle-basics.area-and-height.v1` with
 * HF-MAT-C-14-09 — this lesson's own manuscript already demonstrates
 * BOTH the forward area formula AND its "regne baglæns" (solve for h)
 * inverse, the exact two templates that family needs for both lessons;
 * see HF-MAT-C-14-09's own context comment for why these two lessons are
 * one family, not two.
 */
const context_hf_mat_c_14_08: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-14-08",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne beregne arealet af en trekant ved hjælp af T=½·g·h. Eleven skal kunne identificere grundlinjen og den tilhørende vinkelrette højde, herunder i en stumpvinklet trekant. Eleven skal kunne forklare arealformlen ud fra en geometrisk illustration.",
  definitions: [
    "grundlinjen g er den side, man tager udgangspunkt i",
    "højden h er den VINKELRETTE afstand fra hjørnet over for grundlinjen til grundlinjens rette linje (ikke en skrå sidelængde)",
    "arealformel: T = ½ · g · h, hvor T er trekantens areal",
  ],
  conceptsIntroduced: [
    "to kopier af samme trekant kan sættes sammen til et parallelogram med samme grundlinje og højde — parallelogrammets areal er g·h, og trekanten er halvdelen af det, deraf ½",
    "i en stumpvinklet trekant kan højden falde UDEN FOR trekanten — man forlænger da grundlinjen med en stiplet linje og finder den vinkelrette afstand ned til forlængelsen; formlen gælder stadig uændret",
    "en typisk fejl er at bruge en skrå sidelængde som højde — højden skal altid stå vinkelret (90°) på den valgte grundlinje",
    "man kan regne baglæns: er arealet og grundlinjen kendt, finder man højden ved at isolere h i formlen",
  ],
  formulasTaught: ["T = ½ · g · h"],
  notationTaught: [],
  calculationMethodsTaught: ["beregne arealet T, når grundlinje g og højde h er kendt", "beregne højden h, når arealet T og grundlinjen g er kendt"],
  workedExamples: [
    "g=8 cm, h=5 cm → T = ½·8·5 = 20 cm²",
    "stumpvinklet trekant, g=6 cm, højden ligger uden for trekanten men måler stadig h=4 cm → T = ½·6·4 = 12 cm²",
    "T=30 cm², g=10 cm → 30 = ½·10·h = 5·h, så h = 6 cm",
  ],
  prerequisiteConcepts: ["HF-MAT-C-14-01 (vinkelrette linjer)", "HF-MAT-C-14-04 (stumpvinklet trekant)"],
  excludedConcepts: ["højden som selvstændigt begreb (fod, indeks hₐ) — HF-MAT-C-14-09"],
  expectedAbilities: ["beregne en trekants areal fra grundlinje og højde", "finde en ukendt grundlinje eller højde, når arealet og den anden er kendt"],
  compatibleFamilyIds: ["triangle-basics.area-and-height.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_14_08);

export default context_hf_mat_c_14_08;
