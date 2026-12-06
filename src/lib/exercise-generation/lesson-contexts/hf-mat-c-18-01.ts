import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-18-01 ("Skitsetegning af
 * trekanter") — content-only, same honest pattern as
 * HF-MAT-C-09-02/13-13/14-06/16-03/17-10. The core letter-naming skill
 * (which side gets which letter, relative to the opposite vertex) is
 * already `triangle-basics.opposite-side-or-angle.v1` (HF-MAT-C-14-03)
 * — this lesson's own contribution is the SKETCH-vs-CONSTRUCTION
 * distinction and the discipline of marking only confirmed values
 * (never guessing an unlabeled side/angle), which isn't itself a
 * computable skill.
 */
const hfMatC1801Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-18-01",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne lave en skitse af en trekant ud fra givne mål, placere de kendte sidelængder og vinkler ved de rigtige hjørner og sider, og forstå forskellen mellem en skitse og en målfast geometrisk konstruktion.",
  definitions: ["en skitse er en oversigtstegning, der viser sammenhængen mellem oplysningerne, uden at være tegnet i målestoksforhold — modsat en geometrisk konstruktion, hvor målene skal passe præcist"],
  conceptsIntroduced: [
    "en side navngives med det lille bogstav for det hjørne, den ligger over for (siden AB ligger over for C og hedder derfor også c)",
    "en vinkel markeres ved det hjørne, den faktisk hører til, ikke ved den første side, der nævnes i opgaveteksten",
    "en ukendt side eller vinkel markeres med et bogstav eller spørgsmålstegn — man gætter aldrig en værdi, der ikke er oplyst",
    "en ret vinkel markeres kun med den lille firkant, når opgaven faktisk oplyser, at den er 90°, ikke fordi den 'ser ret ud' på skitsen",
  ],
  formulasTaught: [],
  notationTaught: ["lille bogstav for en side = det modstående hjørnes store bogstav"],
  calculationMethodsTaught: [],
  workedExamples: [
    "trekant ABC: AB=6 cm, AC=4 cm, vinkel A=50° — AB ligger over for C (kaldes c), AC ligger over for B (kaldes b), vinkel A markeres mellem AB og AC",
    "trekant ABC: a=5 cm, b=12 cm, C=90° — den rette vinkel markeres ved C med en lille firkant; a og b er kateterne, c er den ukendte hypotenuse",
  ],
  prerequisiteConcepts: ["HF-MAT-C-14-03 (side-vinkel-notation)"],
  excludedConcepts: ["geometrisk konstruktion med dynamisk program — HF-MAT-C-18-02"],
  expectedAbilities: ["tegne og navngive en trekant korrekt ud fra en opgaves oplysninger, uden at antage ikke-oplyste mål"],
  compatibleFamilyIds: ["triangle-basics.opposite-side-or-angle.v1"],
};

lessonContextSchema.parse(hfMatC1801Context);

export default hfMatC1801Context;
