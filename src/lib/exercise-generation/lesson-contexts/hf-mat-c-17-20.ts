import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-17-20 ("Trigonometri i praktiske
 * situationer") — `triangle-trig.practical-application.v1`, a DEDICATED
 * family (same "real-world framing earns its own family" precedent as
 * `similar-triangles.shadow-height.v1`/`right-triangle.practical-
 * application.v1`). Two templates straight from the manuscript's own
 * two worked examples: tower height via angle of elevation (with an eye-
 * height offset to add back) and incline angle via rise/run.
 */
const hfMatC1720Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-17-20",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne opstille retvinklede trekantmodeller for praktiske problemer, eksempelvis måling af højder, afstande og hældningsvinkler. Eleven skal kunne vælge en passende trigonometrisk metode og fortolke resultatet med korrekt enhed.",
  definitions: [],
  conceptsIntroduced: [
    "en højdemåling fra øjenhøjde (ikke fra jorden) finder kun stykket FRA øjenhøjde OP TIL toppen — selve øjenhøjden skal lægges til bagefter for den fulde højde",
    "en hældningsvinkel findes med invers tangens fra forholdet mellem den lodrette stigning og den vandrette afstand",
    "det er skitsen (hvilken side er hosliggende/modstående/hypotenuse), der afgør den rigtige metode — ikke en fast opskrift",
  ],
  formulasTaught: ["h (fra øjenhøjde) = vandret afstand · tan(vinkel); total højde = h + øjenhøjde", "hældningsvinkel = tan⁻¹(lodret stigning / vandret afstand)"],
  notationTaught: [],
  calculationMethodsTaught: ["beregne en højde fra en vandret afstand og en observeret vinkel (tangens), og lægge en målehøjde-offset til", "beregne en hældningsvinkel fra en lodret stigning og en vandret afstand (invers tangens)"],
  workedExamples: ["afstand=25 m, vinkel=40°, øjenhøjde=1,6 m → h≈25·tan(40°)≈20,98 m, total≈22,6 m", "stigning=0,9 m over 6 m → tan⁻¹(0,9/6)=tan⁻¹(0,15)≈8,53°"],
  prerequisiteConcepts: ["HF-MAT-C-17-12/13/14 (sidelængder)", "HF-MAT-C-17-15/16/17 (invers trig)"],
  excludedConcepts: [],
  expectedAbilities: ["opstille en retvinklet trekant for en praktisk højde/afstands-situation og beregne den ukendte størrelse med den rigtige trigonometriske metode", "lægge en målehøjde-offset til, når vinklen er observeret fra en højde over jorden, ikke fra jorden selv"],
  compatibleFamilyIds: ["triangle-trig.practical-application.v1"],
};

lessonContextSchema.parse(hfMatC1720Context);

export default hfMatC1720Context;
