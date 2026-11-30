import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-07-02 ("Beregning af en procentdel",
 * chapter "Procentregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_07_02: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-07-02",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne beregne en bestemt procentdel af en kendt størrelse. Eleven skal forstå, hvorfor man omregner procenten til decimaltal og multiplicerer med den samlede størrelse, eksempelvis ved beregning af 20 % af 500 kr.",
  definitions: [
      "En procentdel af en størrelse findes ved at omregne procenten til decimaltal og multiplicere med størrelsen.",
    ],
  conceptsIntroduced: [
      "Beregning af p % af en størrelse B som (p/100)·B",
      "Bjælke-/delemodellen: opdeling af helheden i lige store dele for at finde en \"pæn\" procentdel (f.eks. 20 % = 1/5)",
      "1 %-metoden (find værdien af 1 % og multiplicer op) til ikke-\"pæne\" procentdele",
      "Decomponering af en procentdel i mindre, lettere dele (f.eks. 15 % = 10 % + 5 %)",
      "Forskellen mellem selve rabatbeløbet (procentdelen) og den nye pris (helhed minus rabat)",
    ],
  formulasTaught: [
      "p % af B = (p/100) · B",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "Bjælkemodel: opdel helheden i lige store dele, når procentdelen går op (f.eks. dele i 5 lige store dele for 20 %)",
      "Generel metode: omregn procent til decimaltal, multiplicer med helheden",
      "10 %-/1 %-dekomponering: byg en svær procentdel op af lettere kendte dele (10 %, 5 %, 1 %)",
    ],
  workedExamples: [
      "20 % af 500 kr via bjælkemodel (del i 5 lige store dele) og via generel metode (0,20 · 500 = 100 kr)",
      "15 % af 240 elever via 10 % (24) + 5 % (12) = 36 elever",
      "12 % af 350 kr via 1 %-enheden (3,50 kr): 12 · 3,50 kr = 42 kr rabat, hvorefter den nye pris (350 - 42 = 308 kr) adskilles fra selve rabatbeløbet (42 kr)",
    ],
  prerequisiteConcepts: [
      "Procent som hundrededele og omregning til decimaltal (HF-MAT-C-07-01)",
    ],
  excludedConcepts: [
      "Beregning af hvilken procentdel en del udgør af en helhed (hører til HF-MAT-C-07-03)",
      "Beregning af den oprindelige størrelse ud fra en rabat (hører til HF-MAT-C-07-04)",
      "Vækstrate/fremskrivningsfaktor-notation (hører til HF-MAT-C-07-05/07-06)",
    ],
  expectedAbilities: [
      "Kan beregne p % af en given størrelse B",
      "Kan skelne mellem procentdelens værdi (f.eks. rabatbeløbet) og den resulterende nye størrelse (f.eks. ny pris)",
      "Kan anvende 10 %-/1 %-dekomponering til at finde en procentdel uden digitalt værktøj",
    ],
  compatibleFamilyIds: [
      "percentage-calculate.of-quantity.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_07_02);

export default context_hf_mat_c_07_02;
