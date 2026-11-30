import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-05-02 ("Hvad er en førstegradsligning?",
 * chapter "Lineære ligninger") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_05_02: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-05-02",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, hvad der karakteriserer en førstegradsligning, og kunne genkende ligninger, hvor den ubekendte optræder i første potens. Eleven skal forstå den generelle form ax+b=c, hvor a≠0, og forskellen mellem en førstegradsligning og en potensligning.",
  definitions: [
      "en førstegradsligning er en ligning hvor den ubekendte, efter omskrivning, kun optræder i første potens — generel form ax+b=c, hvor a, b og c er faste tal og a≠0",
    ],
  conceptsIntroduced: [
      "om en ligning er en førstegradsligning afgøres af hvordan den ser ud EFTER en gyldig omskrivning, ikke nødvendigvis af dens oprindelige udseende (x kan stå på begge sider undervejs)",
      "en ligning hvor x helt forsvinder efter omskrivning (fx 5=9, aldrig sand) har ingen løsning, mens en ligning der bliver sand for alle x (fx 2x+5=2x+5) har uendeligt mange løsninger — begge tilfælde kræver a≠0",
      "en potensligning (fx x²=16) er ikke en førstegradsligning og kan have et andet antal løsninger",
    ],
  formulasTaught: [
      "ax+b=c (a≠0)",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "omskrive en ligning til standardformen ax+b=c ved at samle x-led og konstante led",
      "afgøre om en given ligning er en førstegradsligning efter omskrivning",
      "løse en førstegradsligning ved at isolere x",
    ],
  workedExamples: [
      "3x+2=14 → x=4",
      "2x+3=x+8 → x+3=8 → x=5",
      "2x+5=2x+9 → 5=9, ingen løsning",
      "sammenligning med x²=16 (en potensligning, to løsninger: 4 og −4)",
    ],
  prerequisiteConcepts: [
      "hvad er en ligning (HF-MAT-C-05-01)",
      "reduktion af algebraiske udtryk (HF-MAT-C-04-03)",
    ],
  excludedConcepts: [
      "ligningsregler (addition/subtraktion/multiplikation/division) i detaljer — næste lektion (HF-MAT-C-05-03)",
      "potensligninger — kapitel 03",
    ],
  expectedAbilities: [
      "genkende om en ligning er en førstegradsligning",
      "omskrive en ligning til standardformen ax+b=c",
      "forklare hvorfor a ikke må være nul i standardformen",
    ],
  compatibleFamilyIds: [
      "linear-equation.recognize-form.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_05_02);

export default context_hf_mat_c_05_02;
