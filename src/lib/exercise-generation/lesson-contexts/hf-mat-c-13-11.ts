import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-13-11 ("Interpolation og
 * ekstrapolation", chapter "Regression og matematisk modellering") —
 * extracted from its real manuscript (tools/data/hf-matematik-c-287.json,
 * videoId === catalogueCode). reviewStatus "ai_extracted": no
 * independent human educator review has happened yet — do not change
 * this to "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names a family that is not yet built
 * (`regression.interpolate-or-extrapolate.v1`) — a `CategoricalField`
 * classification (interpolation vs. ekstrapolation), the genuinely new
 * ability this lesson introduces; evaluating the model itself at x_0 is
 * already tested elsewhere (HF-MAT-C-13-07), so this family's own
 * primary ask is the classification, not a restatement of that
 * evaluation skill.
 */
const context_hf_mat_c_13_11: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-13-11",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå forskellen mellem at anvende en model inden for det observerede dataområde og uden for det observerede dataområde. Eleven skal kunne anvende modellen til begge typer beregninger og forstå, hvorfor prognoser uden for dataområdet ofte er mere usikre.",
  definitions: [
    "interpolation er at bruge en model til at bestemme en værdi INDEN FOR det observerede dataområde",
    "ekstrapolation er at bruge en model til at bestemme en værdi UDEN FOR det observerede dataområde (enten fremad eller bagud)",
  ],
  conceptsIntroduced: [
    "dataområdet er intervallet fra den mindste til den største observerede x-værdi — ligger x_0 inden i dette interval (uanset om der findes en observation netop der), er det interpolation",
    "ekstrapolation kan også gå BAGUD i tid, ikke kun fremad — det afgørende er, om x_0 ligger uden for det observerede interval, ikke i hvilken retning",
    "interpolation er typisk mindre usikker end ekstrapolation, men er ALDRIG en garanti — man kender stadig ikke den faktiske værdi mellem målingerne, kun modellens skøn",
    "jo længere x_0 ligger fra dataområdet, desto vigtigere er det at vurdere, om modellens antagelser stadig holder dér",
  ],
  formulasTaught: [],
  notationTaught: ["interpolation", "ekstrapolation"],
  calculationMethodsTaught: ["afgøre, om en given x_0 ligger inden for eller uden for det observerede dataområde, og dermed om beregningen er interpolation eller ekstrapolation"],
  workedExamples: [
    "pakkede varer, data for 0-4 timer; x_0=1 time ligger INDEN I [0,4] → interpolation (f(1)=45 varer)",
    "x_0=6 timer ligger UDEN FOR [0,4] → ekstrapolation (f(6)=70 varer) — usikker, fordi vi intet ved om udviklingen efter time 4 (fx kan medarbejderne blive trætte)",
    "x_0=3 timer: interpolation. x_0=8 timer: ekstrapolation (efter den sidste måling ved 4 timer)",
  ],
  prerequisiteConcepts: ["observeret værdi og modelværdi (HF-MAT-C-13-07)"],
  excludedConcepts: [],
  expectedAbilities: ["afgøre, om en beregning for en given x_0 er interpolation eller ekstrapolation, ud fra det observerede dataområde"],
  compatibleFamilyIds: ["regression.interpolate-or-extrapolate.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_13_11);

export default context_hf_mat_c_13_11;
