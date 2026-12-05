import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-10-18 ("Sammenligning af lineære
 * modeller", chapter "Lineære funktioner") — extracted from its real
 * manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names a family that is not yet built.
 */
const context_hf_mat_c_10_18: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-10-18",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne sammenligne to lineære modeller ved at undersøge deres hældninger, begyndelsesværdier og skæringspunkt. Eleven skal kunne afgøre, hvornår den ene model giver en større eller mindre værdi end den anden, eksempelvis ved sammenligning af to abonnementer.",
  definitions: [],
  conceptsIntroduced: [
    "den model med lavest begyndelsesværdi er billigst/mindst ved x=0, men det er ikke nødvendigvis tilfældet for alle x, hvis hældningerne er forskellige",
    "skæringspunktet mellem de to modeller er det sted, hvor de er lige store/dyre — på hver side af skæringspunktet skifter den, der er størst",
    "man kan afgøre, hvilken model der er størst på et givet interval, ved at undersøge differencen mellem dem (fx g(x)-f(x)): fortegnet på differencen afgør, hvilken model der er størst",
    "har to modeller samme hældning, er differencen mellem dem konstant, og den med lavest begyndelsesværdi er altid billigst/mindst",
  ],
  formulasTaught: ["f(x) = ax+b", "f(x) = g(x)"],
  notationTaught: [],
  calculationMethodsTaught: [
    "sammenligne to modellers begyndelsesværdier og hældninger, finde deres skæringspunkt ved at sætte forskrifterne lig med hinanden, og undersøge en værdi på hver side af skæringspunktet for at afgøre, hvilken model der er størst/mindst der",
  ],
  workedExamples: [
    "abonnement A: f(x)=10x+40, abonnement B: g(x)=5x+70. Skæring: 10x+40=5x+70 ⟹ 5x=30 ⟹ x=6, pris 100 kr.",
    "ved x=3: A=70 kr., B=85 kr. — A billigst. Ved x=10: A=140 kr., B=120 kr. — B billigst",
    "differencen g(x)-f(x)=-5x+30: negativ for x>6 (A dyrere), nul ved x=6, positiv for x<6 (A billigere)",
  ],
  prerequisiteConcepts: ["HF-MAT-C-10-16 (skæringspunkt mellem to lineære funktioner)", "HF-MAT-C-10-17 (opstilling af lineære modeller)"],
  excludedConcepts: [],
  expectedAbilities: [
    "sammenligne to lineære modeller ved at finde deres skæringspunkt og afgøre, hvilken model der giver den største/mindste værdi på hver side af skæringspunktet",
  ],
  compatibleFamilyIds: ["linear-function.compare-models.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_10_18);

export default context_hf_mat_c_10_18;
