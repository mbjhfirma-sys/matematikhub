import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-10-09 ("Bestemmelse af forskrift ud
 * fra to punkter", chapter "Lineære funktioner") — extracted from its
 * real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 *
 * This is the composite skill: compute a (HF-MAT-C-10-06's own
 * topunktsformlen step), then compute b (HF-MAT-C-10-08's own
 * back-substitution step), then state the full forskrift f(x)=ax+b. Its
 * expected answer is a pair (a,b)/the full expression, not a single
 * number, so it is a genuinely different answer shape from either
 * prerequisite family — compatibleFamilyIds names a family that is not
 * yet built, which should compose both existing steps rather than
 * re-deriving their math.
 */
const context_hf_mat_c_10_09: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-10-09",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne bestemme en fuldstændig lineær funktionsforskrift ud fra to punkter. Eleven skal først beregne a, derefter beregne b og til sidst opstille forskriften f(x)=ax+b.",
  definitions: [],
  conceptsIntroduced: [
    "når to punkter er kendt, bestemmes den fulde forskrift i to trin: først a via topunktsformlen, derefter b ved at indsætte ét af punkterne",
    "man kan bruge ENTEN af de to punkter til at finde b, når a først er fundet — resultatet skal blive det samme; forskellige svar afslører en regnefejl",
    "er b=0, går linjen gennem origo, og man kan undlade at skrive '+0' i forskriften",
  ],
  formulasTaught: ["a = (y2-y1)/(x2-x1)", "b = y1 - a·x1", "f(x) = ax+b"],
  notationTaught: ["x1", "y1", "x2", "y2"],
  calculationMethodsTaught: [
    "beregne a ud fra de to punkter med topunktsformlen, derefter indsætte ét af punkterne i f(x)=ax+b for at finde b, og til sidst opstille den fulde forskrift",
    "kontrollere resultatet ved at indsætte det andet (ubrugte) punkt i den fundne forskrift",
  ],
  workedExamples: [
    "P1=(2,8), P2=(5,20): a=(20-8)/(5-2)=4; 8=4·2+b=8+b ⟹ b=0; forskrift f(x)=4x",
    "P1=(1,9), P2=(4,3): a=(3-9)/(4-1)=-2; 9=-2·1+b=-2+b ⟹ b=11; forskrift f(x)=-2x+11; kontrol med P2: -2·4+11=3 ✓",
  ],
  prerequisiteConcepts: ["HF-MAT-C-10-06 (beregning af hældningskoefficient ud fra to punkter)", "HF-MAT-C-10-08 (beregning af begyndelsesværdien)"],
  excludedConcepts: ["bestemmelse af forskrift ud fra hældning og ét punkt (a allerede kendt) — HF-MAT-C-10-10"],
  expectedAbilities: ["bestemme den fulde lineære forskrift f(x)=ax+b ud fra to givne punkter (x1,y1) og (x2,y2) med x1≠x2"],
  compatibleFamilyIds: ["linear-function.equation-from-two-points.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_10_09);

export default context_hf_mat_c_10_09;
