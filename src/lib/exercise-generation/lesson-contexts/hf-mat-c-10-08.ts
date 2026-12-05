import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-10-08 ("Beregning af
 * begyndelsesværdien", chapter "Lineære funktioner") — extracted from its
 * real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 *
 * This lesson's manuscript teaches exactly the same algebraic step
 * HF-MAT-C-10-03 already teaches — given a and one point (x,y), isolate
 * b from f(x)=ax+b — as a reinforcement right before it gets composed
 * into HF-MAT-C-10-09/10-10's full "determine the whole forskrift"
 * lessons. compatibleFamilyIds therefore names the already-built,
 * already-approved "linear-function.intercept-from-point.v1"
 * (HF-MAT-C-10-03's family): its supportedLessonCodes array was extended
 * (not replaced) to include this lesson — see
 * src/lib/exercise-generation/families/linear-function-intercept.ts.
 * Appending at the end leaves supportedLessonCodes[0] ("HF-MAT-C-10-03")
 * unchanged, so computeFamilyContentHash is unaffected and the existing
 * approval stays valid.
 */
const context_hf_mat_c_10_08: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-10-08",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne bestemme b, når hældningskoefficienten og ét punkt på grafen er kendt. Eleven skal kunne anvende formlen b=y1-ax1 og forstå, hvordan den fremkommer ved at isolere b i den lineære funktionsforskrift.",
  definitions: ["b=y1-ax1, hvor a er den kendte hældning og (x1,y1) er et kendt punkt på grafen"],
  conceptsIntroduced: [
    "indsætter man det kendte punkts koordinater i f(x)=ax+b, fås en ligning med kun b som ukendt, som løses ved at isolere b",
    "geometrisk svarer udregningen til at gå fra det kendte punkt tilbage mod y-aksen og følge hældningen undervejs",
  ],
  formulasTaught: ["f(x) = ax+b", "b = y1 - a·x1"],
  notationTaught: ["x1", "y1"],
  calculationMethodsTaught: ["indsætte den kendte hældning a og punktets koordinater (x1,y1) i f(x)=ax+b og isolere b algebraisk"],
  workedExamples: [
    "a=2, punkt (3,11): 11=2·3+b=6+b, så b=5; forskrift f(x)=2x+5",
    "a=-3, punkt (2,4): 4=-3·2+b=-6+b, så b=10; forskrift f(x)=-3x+10",
  ],
  prerequisiteConcepts: ["HF-MAT-C-10-03 (begyndelsesværdien b)"],
  excludedConcepts: ["bestemmelse af hældningen a ud fra to punkter — HF-MAT-C-10-06", "opstilling af den fulde forskrift fra to punkter eller fra hældning+punkt — HF-MAT-C-10-09, HF-MAT-C-10-10"],
  expectedAbilities: ["bestemme begyndelsesværdien b, når hældningskoefficienten a og et punkt (x1,y1), der ikke er skæringspunktet med y-aksen, er givet"],
  compatibleFamilyIds: ["linear-function.intercept-from-point.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_10_08);

export default context_hf_mat_c_10_08;
