import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-16-05 ("Beregning af en katete",
 * chapter "Retvinklede trekanter og Pythagoras") — extracted from its
 * real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet. Deliberately includes the
 * manuscript's own named "swapped sides" error check (a negative number
 * under the root signals the hypotenuse/katete roles were mixed up) as
 * a `validateParams` safeguard, not just a worked-example aside.
 */
const context_hf_mat_c_16_05: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-16-05",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne omskrive Pythagoras' sætning for at bestemme en ukendt katete, når hypotenusen og den anden katete er kendt. Eleven skal kunne anvende eksempelvis a=√(c²−b²).",
  definitions: ["a = √(c²−b²) — en ukendt katete, når hypotenusen c og den anden katete b er kendt (isoleret fra a²+b²=c² ved at trække b² fra på begge sider)"],
  conceptsIntroduced: [
    "man skal vide, HVILKEN side der er hypotenusen, før man vælger formel — her trækkes et kendt kvadrat FRA (minus), i modsætning til beregning af hypotenusen, hvor man LÆGGER TIL (plus)",
    "det er ligegyldigt, om det er a eller b, man søger — metoden er den samme, blot med den anden katetes kvadrat trukket fra",
    "hvis udtrykket under rodtegnet bliver NEGATIVT (fx fordi man ved en fejl har trukket hypotenusens kvadrat fra en katetes kvadrat i stedet for omvendt), er det et tegn på, at siderne er byttet om, eller at oplysningerne ikke kan beskrive en gyldig retvinklet trekant — hypotenusen skal altid være den LÆNGSTE side",
  ],
  formulasTaught: ["a = √(c²−b²)", "b = √(c²−a²)"],
  notationTaught: [],
  calculationMethodsTaught: ["beregne en ukendt katete fra hypotenusen og den anden katete: kvadrer begge, træk katetens kvadrat fra hypotenusens kvadrat, tag kvadratroden af resultatet"],
  workedExamples: [
    "c=10,b=6: a=√(100−36)=√64=8 (kontrol: 8²+6²=64+36=100=10²)",
    "c=13,a=5: b=√(169−25)=√144=12",
  ],
  prerequisiteConcepts: ["HF-MAT-C-16-04 (c=√(a²+b²), den omvendte retning)"],
  excludedConcepts: ["sammensatte figurer med flere trekanter — HF-MAT-C-16-06"],
  expectedAbilities: ["beregne en ukendt katete fra hypotenusen og den anden katete", "genkende, at et negativt tal under rodtegnet betyder, at siderne er forvekslet eller oplysningerne er ugyldige"],
  compatibleFamilyIds: ["right-triangle.compute-leg.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_16_05);

export default context_hf_mat_c_16_05;
