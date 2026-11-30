import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-04-01 ("Hvad er en variabel?",
 * chapter "Algebra og bogstavregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_04_01: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-04-01",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, hvordan bogstaver anvendes til at repræsentere tal og størrelser i matematik. Eleven skal kunne skelne mellem variable, konstanter og ubekendte og forstå, at bogstaver kan repræsentere eksempelvis tid, pris, afstand eller antal.",
  definitions: [
      "en variabel er en størrelse der kan have forskellige værdier",
      "en konstant er et tal der ikke ændrer sig i den givne sammenhæng",
      "en ubekendt er en værdi vi forsøger at finde ved at løse en ligning",
    ],
  conceptsIntroduced: [
      "et bogstav kan repræsentere en virkelig størrelse (pris, tid, afstand, antal) og man skal angive hvad bogstavet betyder og i hvilken enhed",
      "samme bogstav kan være en variabel i en generel sammenhæng, men den ubekendte i en bestemt ligning",
      "et udtryk som 12x+20 beskriver en sammenhæng for alle mulige værdier af x på én gang",
    ],
  formulasTaught: [],
  notationTaught: [
      "bogstaver som x, t, p, l, A for at repræsentere størrelser",
    ],
  calculationMethodsTaught: [
      "indsætte en konkret værdi for en variabel i et udtryk og beregne resultatet",
      "opstille et udtryk der beskriver en pris/areal-sammenhæng med et fast grundbeløb og en variabel del",
    ],
  workedExamples: [
      "pris for x buskort-ture: 12x, fx 12·4=48 kr",
      "12x+20 med oprettelsesgebyr på 20 kr, fx x=4 giver 68 kr",
      "12x+20=80 som en ligning, hvor x er den ubekendte",
      "A=3·l: l=4 giver A=12, l=6 giver A=18; A=15 giver l=5 (l er her den ubekendte)",
    ],
  prerequisiteConcepts: [
      "de fire regningsarter (HF-MAT-C-01-03)",
    ],
  excludedConcepts: [
      "algebraiske udtryk med led, faktor og koefficient som formelle begreber — næste lektion (HF-MAT-C-04-02)",
      "løsning af ligninger — kapitel 05",
    ],
  expectedAbilities: [
      "forklare forskellen mellem en variabel, en konstant og en ubekendt",
      "opstille et simpelt algebraisk udtryk for en praktisk situation",
      "indsætte en given værdi for en variabel og beregne resultatet",
    ],
  compatibleFamilyIds: [
      "algebra-basics.variable-meaning.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_04_01);

export default context_hf_mat_c_04_01;
