import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-19-14 ("Variationsbredde").
 */
const hfMatC1914Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-19-14",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne beregne variationsbredden (VB = max − min) for et datasæt, og forstå, at den kun bruger yderpunkterne og derfor kan ændre sig meget ved blot én usædvanlig observation.",
  definitions: ["variationsbredden, VB, er den største observation minus den mindste: VB = max − min"],
  conceptsIntroduced: [
    "variationsbredden bruger KUN de to yderpunkter — ingen af de midterste observationer indgår",
    "det gør variationsbredden simpel at beregne, men også meget følsom: ÉN usædvanlig stor eller lille observation kan ændre den markant",
    "to datasæt kan have samme variationsbredde, selvom de midterste observationer ligger helt forskelligt — variationsbredden fortæller ikke hele historien",
    "ved negative observationer (fx temperaturer) svarer 'træk den mindste fra' til at lægge et positivt tal til, når den mindste er negativ",
  ],
  formulasTaught: ["VB = max − min"],
  notationTaught: ["VB for variationsbredde"],
  calculationMethodsTaught: ["sortér, find min og max, og træk min fra max"],
  workedExamples: ["18,12,21,16,15 → sorteret 12,15,16,18,21 → VB=21−12=9", "temperaturer −4,−1,2,5 → VB=5−(−4)=9"],
  prerequisiteConcepts: ["HF-MAT-C-19-02 (min og max)"],
  excludedConcepts: ["kvartilbredde — det er en senere lektion, der i stedet bruger de midterste observationer"],
  expectedAbilities: ["beregne variationsbredden af et datasæt, inklusive datasæt med negative observationer"],
  compatibleFamilyIds: ["statistics-basics.describe-dataset.v1"],
};

lessonContextSchema.parse(hfMatC1914Context);

export default hfMatC1914Context;
