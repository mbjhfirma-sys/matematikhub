import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-20-09 ("Forskellen mellem
 * histogram og søjlediagram"). Phase 2 §4 correction: this lesson was
 * previously content-only because no family actually tested the
 * classification skill — it only ever served the neighboring
 * histogram-read family. `statistics-chart-type.classify.v1` closes
 * that gap: a real rendered chart (bar or histogram, chosen at random),
 * and the student names which of the two it is.
 */
const hfMatC2009Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-20-09",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne forklare forskellen mellem et søjlediagram (ugrupperede, særskilte observationsværdier) og et histogram (grupperede, sammenhængende intervaller), og vælge den rigtige diagramtype til en given situation.",
  definitions: [],
  conceptsIntroduced: [
    "et søjlediagram viser særskilte observationsværdier — søjlerne har typisk mellemrum imellem sig, fordi værdierne er diskrete og adskilte",
    "et histogram viser grupperede intervaller — blokkene ligger lige ved siden af hinanden UDEN mellemrum, fordi intervallerne dækker sammenhængende områder på tallinjen",
    "man kan IKKE afgøre diagramtypen alene ud fra, om figuren 'har søjler' — man skal læse, hvad den vandrette akse faktisk repræsenterer (særskilte værdier eller intervaller)",
    "valg af diagramtype afhænger af datatypen: heltalsobservationer (fx antal søskende) → søjlediagram; intervalgrupperede data (fx højder i 10 cm-grupper) → histogram",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [],
  workedExamples: ["søjlediagram over antal kæledyr (0,1,2,3) med højder 3,5,4,2 familier; histogram over transporttid grupperet i [0;10[,[10;20[,[20;30[ timer med frekvenser 20%,50%,30%"],
  prerequisiteConcepts: ["HF-MAT-C-19-06 (søjlediagram)", "HF-MAT-C-20-08 (histogram)"],
  excludedConcepts: [],
  expectedAbilities: ["forklare forskellen mellem et søjlediagram og et histogram, og vælge den rigtige diagramtype til en given datatype"],
  compatibleFamilyIds: ["statistics-chart-type.classify.v1", "grouped-stats.histogram-read.v1"],
};

lessonContextSchema.parse(hfMatC2009Context);

export default hfMatC2009Context;
