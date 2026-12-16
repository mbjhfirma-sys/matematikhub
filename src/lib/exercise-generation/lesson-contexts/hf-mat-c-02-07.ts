import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-02-07 ("Brøker med bogstaver",
 * chapter "Brøkregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_02_07: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-02-07",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne anvende almindelige brøkregler på algebraiske udtryk. Eleven skal kunne reducere simple brøker med variable, finde fællesnævnere og forstå forskellen mellem faktorer og led, så eleven ikke forkorter udtryk forkert.",
  definitions: [
      "en faktor er noget man ganger med; kun fælles faktorer i hele tæller og hele nævner kan forkortes, ikke enkelte led i en sum",
    ],
  conceptsIntroduced: [
      "forskellen mellem en faktor (et led i et produkt) og et led (et led i en sum) — kun faktorer kan forkortes",
      "en betingelse som x ≠ 0 forbliver gyldig selv efter en variabel er forkortet væk fra udtrykket",
      "man kan indsætte en konkret værdi for x som kontrol af en omskrivning",
    ],
  formulasTaught: [],
  notationTaught: [
      "bogstaver (variable) i en brøk, fx 6x/9",
    ],
  calculationMethodsTaught: [
      "faktorisere tæller og nævner for at finde en fælles faktor at forkorte med",
      "forkorte en algebraisk brøk ved at dividere tæller og nævner med en fælles faktor (tal og/eller variabel)",
      "finde fællesnævner for algebraiske brøker (med talnævnere) og lægge dem sammen",
      "indsætte en værdi for x som kontrol af en forkortelse eller omskrivning",
    ],
  workedExamples: [
      "6x/9 = 2x/3 (tjekket med x=6: 36/9=4, 12/3=4)",
      "6x/3x = 2 (gyldigt for x ≠ 0)",
      "(x+2)/x kan IKKE forkortes til 2 — tælleren er en sum, ikke et produkt (modbevist med x=2: 4/2=2, ikke 2/2=1)",
      "x/2 + x/3 = 3x/6 + 2x/6 = 5x/6",
      "2x/6 forkortes til x/3; (x+2)/3 kan deles led for led til x/3 + 2/3, men kan ikke forkortes på ledniveau",
    ],
  prerequisiteConcepts: [
      "addition af brøker (HF-MAT-C-02-03)",
      "forkortelse af brøker (HF-MAT-C-02-02)",
      "grundlæggende algebra (variable som tal)",
    ],
  excludedConcepts: [
      "potenser og rødder i algebraiske udtryk — senere kapitel (HF-MAT-C-03)",
      "faktorisering af andengradsudtryk — ikke behandlet her",
    ],
  expectedAbilities: [
      "forkorte en algebraisk brøk ved at identificere fælles faktorer",
      "skelne mellem en faktor og et led i en sum, og undgå at forkorte led forkert",
      "lægge algebraiske brøker med talnævnere sammen",
    ],
  compatibleFamilyIds: [
      "fraction-algebra.simplify.v1",
      "fraction-algebra.simplify-with-cancellation.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_02_07);

export default context_hf_mat_c_02_07;
