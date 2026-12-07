import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-23-16 ("Matematikkens anvendelse i andre fag og professioner",
 * chapter "Matematiske metoder og eksamensforberedelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_23_16: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-23-16",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, hvordan matematiske metoder anvendes til at undersøge og beskrive problemstillinger inden for blandt andet økonomi, sundhed, naturvidenskab, samfundsfag og byggeri. Eleven skal kunne identificere, hvilken matematisk model eller metode der er relevant i en konkret sammenhæng.",
  definitions: [],
  conceptsIntroduced: [
      "en engangs procentvis ændring (f.eks. en lønstigning) beskrives med procentregning: S = B·(1+r)",
      "en gentaget procentvis ændring over tid (f.eks. bakterievækst) beskrives med en eksponentiel model: f(x) = B·a^x",
      "en afstand/længde i en praktisk konstruktion (f.eks. en plantegning) kan findes med Pythagoras, hvis der er en retvinklet trekant",
      "beskrivende statistik (median, middelværdi) opsummerer en lille mængde data, men kan ikke alene generalisere til en større population",
      "valget af metode afhænger af, HVAD situationen faktisk beskriver — ikke af faget, opgaven er sat i",
    ],
  formulasTaught: [
      "S = B·(1+r)",
      "f(x) = B·a^x",
      "a² + b² = c²",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "identificere hvilken matematisk metode (procentregning, eksponentiel model, Pythagoras eller statistik) der passer til en tværfaglig problemstilling, og udføre beregningen",
    ],
  workedExamples: [
      "løn 25.000 kr. stiger 4%: 25.000·1,04 = 26.000 kr.",
      "bakteriekultur: 100 bakterier, 20% vækst/time: f(x)=100·1,2^x, f(2)=100·1,2²=144",
      "plantegning: væg 3 m, vandret stykke 4 m: skrå afstand = √(3²+4²) = 5 m",
      "ventetider 5,7,9,11,18 min: median 9, middelværdi (5+7+9+11+18)/5=10",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-07/08 (procentregning)",
      "HF-MAT-C-11 (eksponentielle funktioner)",
      "HF-MAT-C-16 (Pythagoras)",
      "HF-MAT-C-19 (ugrupperet statistik)",
    ],
  excludedConcepts: [],
  expectedAbilities: [
      "identificere og anvende den matematiske metode (procent, eksponentiel model, Pythagoras eller statistik), der passer til en tværfaglig problemstilling",
    ],
  compatibleFamilyIds: [
      "percentage-change.apply-factor.v1",
      "exponential-function.evaluate.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_23_16);

export default context_hf_mat_c_23_16;
