import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-10-10 ("Bestemmelse af forskrift ud
 * fra hældning og ét punkt", chapter "Lineære funktioner") — extracted
 * from its real manuscript (tools/data/hf-matematik-c-287.json, videoId
 * === catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 *
 * The computation itself (given a and one point, find b) is identical to
 * HF-MAT-C-10-03/10-08's own step, but this lesson's expected deliverable
 * is the FULL forskrift as the stated answer, not b alone — a genuinely
 * different answer shape. compatibleFamilyIds names a family that is not
 * yet built, which should reuse the existing back-substitution logic
 * rather than re-deriving it.
 */
const context_hf_mat_c_10_10: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-10-10",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne opstille en lineær funktion, når hældningskoefficienten og koordinaterne til ét punkt er kendt. Eleven skal forstå, at disse oplysninger er tilstrækkelige til entydigt at bestemme linjen.",
  definitions: [],
  conceptsIntroduced: [
    "en kendt hældning og ét kendt punkt er tilstrækkeligt til at bestemme linjen entydigt — uden hældningen er der uendeligt mange linjer gennem punktet",
    "en typisk fejl er at bruge det kendte punkts y-koordinat direkte som b — b er funktionsværdien ved x=0, ikke nødvendigvis ved det oplyste punkt",
  ],
  formulasTaught: ["f(x) = ax+b", "b = y1 - a·x1"],
  notationTaught: ["x1", "y1"],
  calculationMethodsTaught: ["indsætte den kendte hældning a og det kendte punkts koordinater (x1,y1) i f(x)=ax+b og isolere b for at opstille den fulde forskrift"],
  workedExamples: [
    "a=-½, punkt (4,7): 7=-½·4+b=-2+b ⟹ b=9; forskrift f(x)=-½x+9",
    "a=3, punkt (-2,1): 1=3·(-2)+b=-6+b ⟹ b=7; forskrift f(x)=3x+7",
  ],
  prerequisiteConcepts: ["HF-MAT-C-10-03 (begyndelsesværdien b)", "HF-MAT-C-10-08 (beregning af begyndelsesværdien)"],
  excludedConcepts: ["bestemmelse af forskrift ud fra to punkter (a endnu ukendt) — HF-MAT-C-10-09"],
  expectedAbilities: ["opstille den fulde lineære forskrift f(x)=ax+b, når hældningskoefficienten a og et enkelt punkt (x1,y1) på grafen er givet"],
  compatibleFamilyIds: ["linear-function.equation-from-slope-point.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_10_10);

export default context_hf_mat_c_10_10;
