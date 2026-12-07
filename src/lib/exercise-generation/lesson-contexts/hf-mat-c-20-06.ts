import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-20-06 ("Intervalmidtpunkt").
 */
const hfMatC2006Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-20-06",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne beregne intervalmidtpunktet som gennemsnittet af intervallets to endepunkter, og forstå dets rolle som en REPRÆSENTATIV værdi for observationerne i intervallet.",
  definitions: ["intervalmidtpunktet er gennemsnittet af intervallets nedre og øvre grænse: midtpunkt = (nedre + øvre)/2"],
  conceptsIntroduced: [
    "intervalmidtpunktet bruges som et SKØN for observationerne i et interval, når deres præcise værdier ikke er kendt — det er IKKE en faktisk observation",
    "to ækvivalente måder at finde midtpunktet: gennemsnittet af de to grænser, ELLER nedre grænse plus halvdelen af intervalbredden",
    "et skøn baseret på midtpunktet kan afvige fra den faktiske sum af observationerne i intervallet — det er en TILNÆRMELSE, ikke en eksakt værdi",
  ],
  formulasTaught: ["intervalmidtpunkt = (nedre grænse + øvre grænse) / 2"],
  notationTaught: [],
  calculationMethodsTaught: ["læg de to grænser sammen og dividér med 2"],
  workedExamples: [
    "interval [20;30[ → midtpunkt=(20+30)/2=25; fem observationer 21,22,25,27,28 har faktisk sum 123, mens skønnet 5·25=125 er tæt på, men ikke identisk",
    "interval [0;15[ → midtpunkt=7,5 (ikke det samme som bredden 15)",
  ],
  prerequisiteConcepts: ["HF-MAT-C-20-02 (intervaller og intervalbredde)"],
  excludedConcepts: [],
  expectedAbilities: ["beregne intervalmidtpunktet for et givet interval"],
  compatibleFamilyIds: ["grouped-stats.interval-basics.v1"],
};

lessonContextSchema.parse(hfMatC2006Context);

export default hfMatC2006Context;
