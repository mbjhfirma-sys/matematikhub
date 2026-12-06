import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-11-11 ("Bestemmelse af forskrift ud
 * fra to punkter", chapter "Eksponentielle funktioner") — extracted from
 * its real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring. The composite
 * skill: compute a (HF-MAT-C-11-09's own step), then compute b
 * (HF-MAT-C-11-10's own step), then state the full forskrift f(x)=b·a^x
 * — directly parallel to `linear-function.equation-from-two-points.v1`
 * (HF-MAT-C-10-09), an `ExpressionField` composing both prerequisite
 * steps into one answer rather than re-deriving their math.
 * compatibleFamilyIds names a family that is not yet built.
 */
const context_hf_mat_c_11_11: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-11-11",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne bestemme en eksponentiel funktionsforskrift ved først at beregne a og derefter b. Eleven skal kunne opstille den færdige forskrift og kontrollere, at begge oplyste punkter ligger på grafen.",
  definitions: [],
  conceptsIntroduced: [
    "når to punkter er kendt, bestemmes den fulde forskrift i to trin: først a via (y2/y1)^(1/(x2-x1)), derefter b ved at indsætte ét af punkterne",
    "man kan bruge ENTEN af de to punkter til at finde b — resultatet skal blive det samme",
    "uafrundede mellemresultater (for a) bør bevares under beregningen af b, så afrundingsfejl ikke forplanter sig",
  ],
  formulasTaught: ["a = (y2/y1)^(1/(x2-x1))", "b = y1/a^x1", "f(x) = b·a^x"],
  notationTaught: ["x1, y1, x2, y2"],
  calculationMethodsTaught: [
    "beregne a ud fra de to punkter, derefter indsætte ét af punkterne i f(x)=b·a^x for at finde b, og til sidst opstille den fulde forskrift",
    "kontrollere resultatet ved at indsætte det andet (ubrugte) punkt i den fundne forskrift",
  ],
  workedExamples: [
    "(2,180) og (4,405): a²=405/180=2,25, a=kvadratrod(2,25)=1,5; indsæt (2,180): 180=b·1,5²=b·2,25, b=180/2,25=80; forskrift f(x)=80·1,5^x",
    "kontrol med begge punkter: f(2)=80·2,25=180 ✓, f(4)=80·1,5⁴=80·5,0625=405 ✓",
  ],
  prerequisiteConcepts: ["beregning af fremskrivningsfaktor ud fra to punkter (HF-MAT-C-11-09)", "beregning af begyndelsesværdien (HF-MAT-C-11-10)"],
  excludedConcepts: [],
  expectedAbilities: ["bestemme den fulde eksponentielle forskrift f(x)=b·a^x ud fra to givne punkter med positive y-værdier og x1≠x2"],
  compatibleFamilyIds: ["exponential-function.equation-from-two-points.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_11_11);

export default context_hf_mat_c_11_11;
