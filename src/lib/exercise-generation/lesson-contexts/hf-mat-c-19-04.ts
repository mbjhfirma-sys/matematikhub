import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-19-04 ("Frekvens").
 */
const hfMatC1904Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-19-04",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne beregne frekvensen (andelen) af en observationsværdi ud fra dens hyppighed og det samlede antal observationer, og angive den som decimaltal eller procent.",
  definitions: ["frekvensen af en observationsværdi er hyppigheden divideret med det samlede antal observationer — en andel, ikke et antal"],
  conceptsIntroduced: [
    "frekvens = hyppighed / samlet antal observationer; gang med 100 for procent",
    "frekvenser fra forskellige store grupper kan sammenlignes direkte, selvom hyppighederne (de rå antal) ikke kan",
    "summen af alle frekvenser i en tabel skal give 1 (eller 100%) — en nyttig kontrol, men afrundede procenter summerer ikke altid præcis til 100 uden at det er en fejl",
  ],
  formulasTaught: ["frekvens = hyppighed / samlet antal observationer"],
  notationTaught: [],
  calculationMethodsTaught: ["divider hyppigheden med det samlede antal observationer, og gang med 100 for procent"],
  workedExamples: ["20 elever: 5 har cyklet 0 dage, 8 har cyklet 3 dage, 7 har cyklet 5 dage — frekvenser: 5/20=25%, 8/20=40%, 7/20=35%; sum=100%"],
  prerequisiteConcepts: ["HF-MAT-C-19-03 (hyppighed)"],
  excludedConcepts: ["kumuleret frekvens — det er næste lektions emne"],
  expectedAbilities: ["beregne frekvensen af en given værdi som decimaltal eller procent ud fra en hyppighedstabel"],
  compatibleFamilyIds: ["statistics-basics.frequency-table.v1"],
};

lessonContextSchema.parse(hfMatC1904Context);

export default hfMatC1904Context;
