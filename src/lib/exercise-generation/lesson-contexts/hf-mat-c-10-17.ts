import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-10-17 ("Opstilling af lineære
 * modeller", chapter "Lineære funktioner") — extracted from its real
 * manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names a family that is not yet built.
 */
const context_hf_mat_c_10_17: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-10-17",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne opstille en lineær model ud fra en praktisk problemstilling, hvor der er en begyndelsesværdi og en fast ændring pr. enhed. Eleven skal eksempelvis kunne opstille en taxapris ud fra en startpris og en kilometerpris.",
  definitions: [],
  conceptsIntroduced: [
    "en praktisk situation med en engangsværdi (betales/gælder uanset mængde) og en fast ændring pr. enhed modelleres som f(x)=ax+b, hvor a er ændringen pr. enhed og b er engangsværdien",
    "modellen kan bruges begge veje: indsæt x for at finde prisen/værdien, eller sæt f(x) lig med en kendt værdi og løs for x",
    "en model er en forenkling — den gælder kun, så længe de antagelser, den bygger på (fx 'ingen andre gebyrer'), faktisk holder",
  ],
  formulasTaught: ["f(x) = ax+b"],
  notationTaught: [],
  calculationMethodsTaught: [
    "identificere den faste ændring pr. enhed (a) og engangsværdien (b) fra en tekstbeskrivelse, og opstille forskriften f(x)=ax+b",
    "løse f(x)=ax+b=kendt værdi for x (fx 'hvor langt kan man køre for et givet beløb')",
  ],
  workedExamples: [
    "taxa: startpris 45 kr., 10 kr./km ⟹ f(x)=10x+45; f(8)=10·8+45=125 kr.",
    "samme model omvendt: 155 kr. til rådighed ⟹ 10x+45=155 ⟹ 10x=110 ⟹ x=11 km",
    "ny taxa: startpris 50 kr., 8 kr./km ⟹ f(x)=8x+50",
  ],
  prerequisiteConcepts: ["HF-MAT-C-10-01 (hvad er en lineær funktion)"],
  excludedConcepts: ["sammenligning af to konkurrerende modeller — HF-MAT-C-10-18"],
  expectedAbilities: ["opstille en lineær model f(x)=ax+b ud fra en tekstbeskrevet praktisk situation, og bruge modellen til at beregne en værdi i begge retninger"],
  compatibleFamilyIds: ["linear-function.model-from-context.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_10_17);

export default context_hf_mat_c_10_17;
