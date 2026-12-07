import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-23-15 ("Typiske matematiske fejl",
 * chapter "Matematiske metoder og eksamensforberedelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_23_15: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-23-15",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne identificere og rette almindelige fejl ved blandt andet fortegnsregler, ligningsløsning, procentregning, funktionsnotation, formler og statistiske aflæsninger. Eleven skal kunne kontrollere, om et resultat er matematisk korrekt og realistisk i opgavens sammenhæng.",
  definitions: [],
  conceptsIntroduced: [
      "fortegnsfejl: at trække et negativt tal fra svarer til at lægge det positive tal til (a − (−b) = a + b)",
      "ligningsbalance-fejl: når man ændrer venstre side af en ligning, skal den samme ændring udføres på højre side",
      "procent-fejl: en stigning på r procent betyder at gange med (1 + r/100), ikke at lægge r direkte til beløbet",
      "funktionsnotations-fejl: f(k) betyder funktionsværdien ved k, ikke f ganget med k",
      "Pythagoras-fejl: man skal kontrollere, hvilken side der er hypotenusen — en ukendt katete findes ved at SUBTRAHERE kvadraterne, ikke lægge dem sammen",
    ],
  formulasTaught: [
      "a² + b² = c² (kun med c som hypotenuse)",
      "S = B·(1 + r)",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "genkende en typisk fejltype i en vist beregning, rette den, og kontrollere det rettede resultat",
    ],
  workedExamples: [
      "5 − (−3): fejlagtigt facit 2, korrekt 5 + 3 = 8",
      "3x + 4 = 19 med fejl (kun trukket 4 fra venstre side): korrekt 3x = 15 ⟺ x = 5; kontrol 3·5+4=19",
      "200 kr. stiger 10%: fejlagtigt 200+10=210, korrekt 200·1,10=220",
      "f(x)=2x+1, fejlagtig f(3) som f·3: korrekt f(3)=2·3+1=7",
      "hypotenuse 5, katete 3: fejlagtigt at lægge kvadraterne sammen; korrekt √(5²−3²)=√16=4",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-05 (lineære ligninger)",
      "HF-MAT-C-07/08 (procentregning)",
      "HF-MAT-C-16 (Pythagoras)",
    ],
  excludedConcepts: [],
  expectedAbilities: [
      "identificere en typisk fejltype i en vist beregning og angive det korrekte, rettede resultat",
    ],
  compatibleFamilyIds: [
      "methods.spot-the-error.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_23_15);

export default context_hf_mat_c_23_15;
