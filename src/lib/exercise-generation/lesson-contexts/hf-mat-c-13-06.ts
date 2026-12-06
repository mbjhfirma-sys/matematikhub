import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-13-06 ("Valg mellem lineær og
 * eksponentiel model", chapter "Regression og matematisk modellering")
 * — extracted from its real manuscript (tools/data/hf-matematik-c-287.json,
 * videoId === catalogueCode). reviewStatus "ai_extracted": no
 * independent human educator review has happened yet — do not change
 * this to "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names a family that is not yet built
 * (`regression.classify-linear-or-exponential.v1`) — a `Categorical
 * Field` classification ability (constant difference vs. constant
 * ratio), the same answer kind `exponential-function.classify-
 * monotonicity.v1`/`linear-function.classify-monotonicity.v1` already
 * established, applied here to a genuinely different judgment (which
 * MODEL TYPE fits a dataset, not a function's own monotonicity).
 */
const context_hf_mat_c_13_06: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-13-06",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne vurdere, om en lineær eller eksponentiel model er hensigtsmæssig til beskrivelse af en sammenhæng. Eleven skal kunne undersøge, om data har omtrent konstante absolutte eller procentvise ændringer, og sammenligne modellernes grafiske forløb.",
  definitions: [
    "data med en omtrent KONSTANT ABSOLUT ændring (samme tal lagt til hver gang) passer bedst til en lineær model",
    "data med en omtrent KONSTANT PROCENTVIS ændring (samme forhold mellem på hinanden følgende værdier) passer bedst til en eksponentiel model",
  ],
  conceptsIntroduced: [
    "metoden kræver, at x-værdierne har lige store intervaller imellem sig — man kan ikke sammenligne ændringer direkte, hvis nogle intervaller er længere end andre",
    "man undersøger FØRST, om differencerne (forskellene) mellem på hinanden følgende værdier er nogenlunde ens; er de IKKE det, undersøger man i stedet, om FORHOLDENE (kvotienterne) er nogenlunde ens",
    "to modeller kan give næsten samme resultat tæt på begyndelsen, men adskille sig markant længere ude — fordi den eksponentielle models afvigelse fra den lineære vokser med x",
    "i virkelige data er der ofte variation i begge retninger — man kan udføre begge regressioner og sammenligne, hvilken der giver mindre/mere jævnt fordelte afvigelser, samt spørge hvad der giver mening i situationen",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: ["beregne differencerne mellem på hinanden følgende y-værdier for at undersøge, om de er konstante", "beregne forholdene (kvotienterne) mellem på hinanden følgende y-værdier for at undersøge, om de er konstante"],
  workedExamples: [
    "produktion A, uger 0-3: 100,120,140,160 — differencer 20,20,20 (konstante) → lineær model f(x)=20x+100",
    "produktion B, uger 0-3: 100,120,144,173 — differencer 20,24,29 (IKKE konstante); forhold 1,2, 1,2, ≈1,201 (nogenlunde konstante, ≈20 % vækst/uge) → eksponentiel model g(x)≈100·1,2^x",
  ],
  prerequisiteConcepts: ["lineær regression (HF-MAT-C-13-04)", "eksponentiel regression (HF-MAT-C-13-05)"],
  excludedConcepts: [],
  expectedAbilities: ["undersøge, om et datasæts differencer eller forhold er nogenlunde konstante", "vælge, hvilken modeltype (lineær eller eksponentiel) der passer bedst til et givet datasæt"],
  compatibleFamilyIds: ["regression.classify-linear-or-exponential.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_13_06);

export default context_hf_mat_c_13_06;
