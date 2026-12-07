import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-22-17 ("Gennemsnitlig gevinst i et spil").
 */
const hfMatC2217Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-22-17",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne beregne den gennemsnitlige forventede gevinst ud fra en forelagt metode ved at multiplicere hvert muligt gevinstbeløb med den tilhørende sandsynlighed og summere resultaterne. Eleven skal forstå, at resultatet beskriver et teoretisk gennemsnit over mange spil og ikke nødvendigvis gevinsten i et enkelt spil.",
  definitions: [
    "udbetalingen er beløbet, man får tilbage fra spillet; nettogevinsten er udbetalingen minus indsatsen",
    "den forventede (gennemsnitlige) nettogevinst er summen af hver mulig nettogevinst ganget med dens sandsynlighed",
  ],
  conceptsIntroduced: [
    "den forventede nettogevinst er et TEORETISK GENNEMSNIT over mange gentagelser af spillet, ikke en garanti for resultatet i ét enkelt spil — ingen af de faktiske udfald behøver svare til det beregnede gennemsnit",
    "et positivt forventet gennemsnit betyder ikke, at man er sikker på at vinde penge i et enkelt spil",
    "man kan også beregne den forventede UDBETALING (før indsatsen trækkes fra) som et mellemtrin",
  ],
  formulasTaught: ["forventet nettogevinst = Σ (nettogevinst_i · sandsynlighed_i)"],
  notationTaught: [],
  calculationMethodsTaught: ["gange hver mulig nettogevinst med dens sandsynlighed, og lægge produkterne sammen"],
  workedExamples: [
    "indsats 5 kr, udbetaling 0/10/20 kr med sandsynlighed 0,5/0,4/0,1: nettogevinst −5/5/15 kr → forventet nettogevinst = −2,5+2+1,5 = 1 kr",
    "100 tænkte spil fordelt efter sandsynlighederne: samlet nettogevinst 100 kr, divideret med 100 spil giver igen 1 kr/spil",
    "forventet UDBETALING (før indsats): 0·0,5+10·0,4+20·0,1 = 6 kr; trækkes indsatsen fra, fås igen 1 kr",
  ],
  prerequisiteConcepts: ["HF-MAT-C-22-06 (sandsynlighedstabeller)"],
  excludedConcepts: [],
  expectedAbilities: ["beregne en forventet nettogevinst fra en given sandsynlighedsfordeling, og forklare, at det er et gennemsnit, ikke en garanti"],
  compatibleFamilyIds: ["probability.expected-value.v1"],
};

lessonContextSchema.parse(hfMatC2217Context);

export default hfMatC2217Context;
