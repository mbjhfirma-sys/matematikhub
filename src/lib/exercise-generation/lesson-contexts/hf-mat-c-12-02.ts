import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-12-02 ("Sammenhæng mellem potenser
 * og logaritmer", chapter "Logaritmer") — extracted from its real
 * manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring. Same
 * underlying computation as HF-MAT-C-12-01 (log(c)), framed here as
 * solving 10^x=c rather than direct evaluation — covered by the SAME
 * family (`logarithm.evaluate.v1`), appended to its own
 * `supportedLessonCodes`.
 */
const context_hf_mat_c_12_02: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-12-02",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå sammenhængen 10^x=c ⇔ x=log(c). Eleven skal kunne forklare, hvordan logaritmer bruges til at bestemme en ukendt eksponent.",
  definitions: ["10^x=c og x=log(c) er to ækvivalente måder at udtrykke den samme sammenhæng, når c er positiv — de beskriver præcis de samme løsninger"],
  conceptsIntroduced: [
    "når x står i eksponenten og c er kendt, kan ligningen 10^x=c omskrives direkte til x=log(c) — et EKSAKT svar, uden afrunding, der først afrundes når man indtaster det på et digitalt værktøj",
    "man kan altid gå den modsatte vej igen: genskabe potensligningen 10^x=c ud fra logaritmeudtrykket x=log(c)",
    "resultatet kan kontrolleres ved at indsætte den (uafrundede) fundne værdi som eksponent på 10 igen og bekræfte, at man får c tilbage",
    "10^x=1 har løsningen x=0 (fordi 10^0=1) — det er vigtigt ikke at forveksle 'en logaritme, der giver 0' med 'logaritmen til 0', som slet ikke er defineret",
  ],
  formulasTaught: ["10^x = c ⇔ x = log(c) (for c > 0)"],
  notationTaught: ["⇔ (ækvivalens)"],
  calculationMethodsTaught: ["omskrive en ligning af formen 10^x=c til x=log(c), og beregne log(c) med et digitalt værktøj", "kontrollere resultatet ved at indsætte det igen som eksponent på 10"],
  workedExamples: [
    "10^x=500: x=log(500)≈2,699; kontrol: 10^2,699…≈500",
    "10^x=0,01: x=log(0,01)=-2, fordi 10^-2=1/100=0,01",
    "10^x=1: x=log(1)=0",
  ],
  prerequisiteConcepts: ["hvad en logaritme er (HF-MAT-C-12-01)"],
  excludedConcepts: ["ligninger med et andet grundtal end 10, fx a^x=c — HF-MAT-C-12-04"],
  expectedAbilities: ["omskrive en ligning 10^x=c (c positiv) til x=log(c), og beregne resultatet", "kontrollere en fundet løsning ved indsættelse"],
  compatibleFamilyIds: ["logarithm.evaluate.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_12_02);

export default context_hf_mat_c_12_02;
