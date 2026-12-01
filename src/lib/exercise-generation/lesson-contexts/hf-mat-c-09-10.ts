import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-09-10 ("Repræsentationsformer",
 * chapter "Funktionsforståelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_09_10: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-09-10",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne skifte mellem en sproglig beskrivelse, en funktionsforskrift, en værditabel og en graf. Eleven skal forstå, at disse repræsentationer kan beskrive den samme matematiske sammenhæng.",
  definitions: [
      "de fire repræsentationsformer for en funktion er: sproglig beskrivelse, funktionsforskrift, værditabel og graf",
    ],
  conceptsIntroduced: [
      "alle fire repræsentationer beskriver den samme sammenhæng og kan omsættes til hinanden",
      "man kan genskabe en sproglig beskrivelse (fx startpris og pris pr. time) fra en graf, ved at aflæse startværdien og stigningen mellem to punkter",
      "valget af repræsentation bør afhænge af, hvad spørgsmålet faktisk kræver",
    ],
  formulasTaught: [
      "f(x) = 15x+20 (cykeludlejning: startpris 20 kr., 15 kr./time)",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "omsætte en sproglig beskrivelse (fast startbeløb + beløb pr. enhed) til en funktionsforskrift",
      "opstille en værditabel og en graf fra forskriften, og omvendt genskabe en sproglig beskrivelse fra en graf",
    ],
  workedExamples: [
      "'20 kr. i startpris og 15 kr. pr. time' → f(x)=15x+20",
      "værditabel for f(x)=15x+20: x=0,1,2,3 giver f(x)=20,35,50,65",
      "graf: punkterne (0,20),(1,35),(2,50),(3,65) ligger på en ret linje",
      "fra grafen alene: startpris 20 kr. (ved x=0) og stigning 15 kr. pr. time (fra 35 til 50 kr. mellem 1 og 2 timer)",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-09-05 (beregning af funktionsværdier)",
      "HF-MAT-C-09-06 (værditabeller)",
      "HF-MAT-C-09-07 (fra forskrift til graf)",
    ],
  excludedConcepts: [],
  expectedAbilities: [
      "omsætte en sproglig beskrivelse af en praktisk situation (fast startbeløb + beløb pr. enhed) til en funktionsforskrift",
      "skifte mellem forskrift, værditabel og graf for den samme sammenhæng",
    ],
  compatibleFamilyIds: [
      "function-values.evaluate.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_09_10);

export default context_hf_mat_c_09_10;
