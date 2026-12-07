import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-20-01 ("Hvad er grupperede
 * observationer?") — content-only, an introductory/conceptual lesson
 * (why group data into intervals, what information is lost) rather
 * than its own computation — each concrete computational skill it
 * introduces gets its own later lesson (20-02 through 20-07).
 */
const hfMatC2001Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-20-01",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, hvad grupperede observationer er, hvorfor man grupperer data i intervaller, og hvilke oplysninger man mister i forhold til de ugrupperede observationer.",
  definitions: [
    "grupperede observationer: data organiseret i intervaller med en intervalhyppighed for hvert interval, i stedet for de enkelte observationsværdier",
    "et interval er et sammenhængende område på tallinjen",
  ],
  conceptsIntroduced: [
    "intervalhyppigheden er antallet af observationer i et interval — summen af alle intervalhyppigheder skal give det samlede antal observationer",
    "grupperede data mister oplysning om de PRÆCISE enkeltværdier — man ved kun, hvor mange der ligger i hvert interval, ikke hvilke konkrete tal",
    "man kan ikke beregne den PRÆCISE middelværdi ud fra intervalhyppighederne alene — kun en tilnærmelse (senere lektioner)",
    "valget af intervaller (antal og bredde) afhænger af datamaterialet og det spørgsmål, man vil besvare — for få, brede intervaller mister detaljer; for mange, smalle intervaller kan gøre et diagram uoverskueligt",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [],
  workedExamples: [
    "tolv plantehøjder (cm): 11,14,16,18,19,21,22,25,27,28,31,34 grupperet i [10;20[, [20;30[, [30;40[ → intervalhyppigheder 5,5,2 (sum=12)",
  ],
  prerequisiteConcepts: ["HF-MAT-C-19-02 (ugrupperede observationer)"],
  excludedConcepts: ["konkrete beregninger på intervaller — det er de følgende lektioner (20-02 til 20-07)"],
  expectedAbilities: ["forklare med egne ord, hvad grupperede observationer er, og hvilke oplysninger man mister ved at gruppere data"],
  compatibleFamilyIds: ["grouped-stats.interval-table.v1"],
};

lessonContextSchema.parse(hfMatC2001Context);

export default hfMatC2001Context;
