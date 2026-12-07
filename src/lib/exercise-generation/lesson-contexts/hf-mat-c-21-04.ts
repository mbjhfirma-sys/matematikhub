import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-21-04 ("Multiplikationsprincippet").
 */
const hfMatC2104Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-21-04",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, at multiplikationsprincippet anvendes, når et valg består af flere delvalg med et fast antal muligheder ved hvert trin. Eleven skal kunne anvende m·n og visualisere sammenhængen ved hjælp af tælletræer eller tabeller.",
  definitions: ["multiplikationsprincippet: består et valg af flere delvalg efter hinanden, og er antallet af muligheder for hvert delvalg FAST (uafhængigt af de tidligere valg), er det samlede antal produktet af delvalgenes antal"],
  conceptsIntroduced: [
    "multiplikationsprincippet kræver, at antallet af muligheder for et senere delvalg er DET SAMME, uanset hvad der blev valgt tidligere — er det ikke tilfældet, skal man i stedet lægge de faktiske antal sammen (additionsprincippet) for hver gren",
    "princippet generaliserer til mere end to delvalg: gang alle delvalgenes antal sammen",
    "en kode med gentagelse tilladt vs. ikke tilladt ændrer antallet af muligheder for de SENERE cifre",
  ],
  formulasTaught: ["m · n (to delvalg med fast antal muligheder)"],
  notationTaught: ["m, n for antal muligheder ved hvert delvalg"],
  calculationMethodsTaught: ["identificér delvalgene i et sammensat valg, kontrollér at antallet af muligheder er fast for hvert delvalg, og gang antallene sammen"],
  workedExamples: [
    "3 hovedretter × 4 desserter = 12 menuer; med 2 drikkevarer tilføjet bliver det 3·4·2=24",
    "hovedret 1 har kun 2 desserter, de to andre har 4 hver: 2+4+4=10 (IKKE 3·4, fordi antallet ikke er fast)",
    "kode med bogstav (A,B,C) og tal (0-9): 3·10=30 koder; to cifre med gentagelse: 10·10=100; uden gentagelse: 10·9=90",
  ],
  prerequisiteConcepts: ["HF-MAT-C-21-01 (hvad er kombinatorik)", "HF-MAT-C-21-03 (additionsprincippet)"],
  excludedConcepts: ["tilfælde hvor antallet af muligheder varierer mellem grene — det kræver addition af de faktiske antal, ikke multiplikation"],
  expectedAbilities: ["genkende et sammensat valg bestående af flere delvalg med fast antal muligheder, og beregne det samlede antal som et produkt"],
  compatibleFamilyIds: ["combinatorics.counting-principles.v1"],
};

lessonContextSchema.parse(hfMatC2104Context);

export default hfMatC2104Context;
