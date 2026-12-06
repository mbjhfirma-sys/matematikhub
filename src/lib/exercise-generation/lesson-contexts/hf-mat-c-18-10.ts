import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-18-10 ("Sammensatte geometriske
 * konstruktioner").
 */
const hfMatC1810Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-18-10",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne opdele en sammensat figur (fx en firkant) i trekanter ved hjælp af en diagonal, konstruere hver trekant ud fra SSS, og kombinere trekanternes arealer til figurens samlede areal.",
  definitions: [],
  conceptsIntroduced: [
    "en diagonal i en firkant deler den i to trekanter, der tilsammen dækker hele firkanten uden at overlappe",
    "er alle tre sidelængder i hver af de to trekanter kendt (inklusive diagonalen som fælles side), kan hver trekant konstrueres med SSS-metoden (to cirkler)",
    "det er vigtigt at vælge det skæringspunkt, der passer med figurens virkelige form (fx det punkt, der ligger på den rigtige side af diagonalen) — det forkerte valg giver en anden figur",
    "figurens samlede areal er summen af de to trekanters arealer",
    "er en af trekanterne retvinklet (hvilket kan ses ved, at de tre sidelængder opfylder Pythagoras), er arealet ½ gange de to korteste sider (kateterne)",
  ],
  formulasTaught: ["T = ½ · (korteste side) · (næstkorteste side), når trekanten er retvinklet"],
  notationTaught: [],
  calculationMethodsTaught: ["opdel en sammensat figur i trekanter via en diagonal, og læg trekanternes arealer sammen"],
  workedExamples: [
    "grund ABCD: AB=6, BC=8, CD=26, DA=24, diagonal AC=10 — trekant ABC (6,8,10) er retvinklet, areal=24; trekant ACD (10,24,26) er retvinklet, areal=120; samlet areal=144",
  ],
  prerequisiteConcepts: ["HF-MAT-C-18-03 (SSS)", "HF-MAT-C-16-02 (verificer Pythagoras)"],
  excludedConcepts: ["Herons formel for en vilkårlig trekants areal ud fra tre sider — ikke en del af HF Matematik C's kernestof; denne lektion bruger kun retvinklede deltrekanter"],
  expectedAbilities: ["opdele en sammensat firkant i to trekanter via en diagonal, og beregne det samlede areal, når begge deltrekanter er retvinklede"],
  compatibleFamilyIds: ["triangle-construction.composite-quadrilateral-area.v1"],
};

lessonContextSchema.parse(hfMatC1810Context);

export default hfMatC1810Context;
