import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-20-07 ("Middelværdi for
 * grupperede observationer").
 */
const hfMatC2007Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-20-07",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne beregne en tilnærmet middelværdi for grupperede observationer ved at bruge intervalmidtpunkterne som repræsentative værdier, vægtet med intervalhyppighederne.",
  definitions: [],
  conceptsIntroduced: [
    "når de enkelte observationsværdier ikke er kendt, bruges intervalmidtpunktet som en repræsentativ værdi for ALLE observationer i det interval",
    "gang hvert intervalmidtpunkt med intervallets hyppighed, læg produkterne sammen, og dividér med det samlede antal observationer",
    "resultatet er altid et SKØN (en tilnærmelse), aldrig den præcise middelværdi — fordi de enkelte observationers faktiske placering inden for hvert interval er ukendt",
    "bruges intervalfrekvenser (andele) i stedet for hyppigheder, skal man IKKE dividere med antallet en ekstra gang bagefter — frekvenserne er allerede andele",
  ],
  formulasTaught: ["tilnærmet middelværdi = Σ(intervalmidtpunkt · intervalhyppighed) / samlet antal observationer"],
  notationTaught: [],
  calculationMethodsTaught: ["find intervalmidtpunkterne, gang hvert med sin hyppighed, læg produkterne sammen, og dividér med det samlede antal"],
  workedExamples: [
    "intervaller [0;10[,[10;20[,[20;30[ med hyppigheder 2,5,3 og midtpunkter 5,15,25 → (2·5+5·15+3·25)/10=(10+75+75)/10=16",
  ],
  prerequisiteConcepts: ["HF-MAT-C-20-06 (intervalmidtpunkt)", "HF-MAT-C-19-08 (middelværdi ud fra en hyppighedstabel)"],
  excludedConcepts: [],
  expectedAbilities: ["beregne en tilnærmet middelværdi for grupperede observationer ved hjælp af intervalmidtpunkter"],
  compatibleFamilyIds: ["grouped-stats.interval-table.v1"],
};

lessonContextSchema.parse(hfMatC2007Context);

export default hfMatC2007Context;
