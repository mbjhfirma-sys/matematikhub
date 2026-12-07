import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-23-13 ("Mundtlig eksamen",
 * chapter "Matematiske metoder og eksamensforberedelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_23_13: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-23-13",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne strukturere en mundtlig matematisk præsentation med relevante definitioner, formler, forklaringer, eksempler og udvalgte beviser. Eleven skal kunne anvende matematisk fagsprog og forklare sammenhænge selvstændigt i en faglig samtale.",
  definitions: [],
  conceptsIntroduced: [
      "den mundtlige prøve er individuel; spørgsmålet tager udgangspunkt i et emne, holdet har arbejdet med; cirka 24 minutters forberedelse og cirka 24 minutters eksamination (præsentation + faglig samtale); spørgsmålene offentliggøres før prøven",
      "en præsentation bør starte med en definition, vise et konkret eksempel, og derefter en mere generel beregning eller et bevis, hvis spørgsmålet kræver det",
      "et bevis for en topunktsformel kræver generelle udtryk for to vilkårlige punkter — ikke kun et taleksempel",
      "under den faglige samtale skal eleven kunne begrunde og uddybe svar i nye eksempler, ikke kun læse op fra noter",
    ],
  formulasTaught: [
      "f(x) = ax + b",
      "a = (y₂ − y₁)/(x₂ − x₁)",
    ],
  notationTaught: [
      "a (hældningskoefficient), b (begyndelsesværdi)",
    ],
  calculationMethodsTaught: [
      "bestemme forskriften for en lineær funktion ud fra to punkter, og forberede en struktureret mundtlig præsentation",
    ],
  workedExamples: [
      "f(x)=2x+3: f(0)=3 (skæring med y-aksen), stigning 2 for hver forøgelse af x med 1",
      "to punkter (1,5) og (3,9): a=(9−5)/(3−1)=2, indsæt (1,5): 5=2·1+b ⟺ b=3",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-10 (lineære funktioner)",
    ],
  excludedConcepts: [],
  expectedAbilities: [
      "strukturere en mundtlig præsentation med definition, eksempel, beregning og eventuelt bevis, og forklare sammenhænge i en faglig samtale",
    ],
  compatibleFamilyIds: [
      "linear-function.two-point-formula-proof.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_23_13);

export default context_hf_mat_c_23_13;
