import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-19-13 ("Udvidet kvartilsæt").
 */
const hfMatC1913Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-19-13",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne finde og angive det udvidede kvartilsæt (min, Q1, m, Q3, max) for et datasæt — de fem værdier, der tilsammen danner grundlaget for et boksplot.",
  definitions: ["det udvidede kvartilsæt består af fem værdier i rækkefølgen: mindsteværdi (min), nedre kvartil (Q1), median (m), øvre kvartil (Q3), størsteværdi (max)"],
  conceptsIntroduced: [
    "det udvidede kvartilsæt tilføjer min og max til det almindelige kvartilsæt, så man også kan beskrive hele spændet, ikke kun midten",
    "de fem værdier er netop det, der senere tegnes som et boksplot",
    "variationsbredden (max−min) og kvartilbredden (Q3−Q1) kan begge findes direkte fra det udvidede kvartilsæt",
  ],
  formulasTaught: [],
  notationTaught: ["udvidet kvartilsæt skrevet som (min, Q1, m, Q3, max)"],
  calculationMethodsTaught: ["find min, Q1, median, Q3 og max, og angiv dem i den rigtige rækkefølge"],
  workedExamples: ["2,4,5,6,8,10,12,14,20 (9 observationer) → min=2, Q1=4,5, m=8, Q3=13, max=20 → udvidet kvartilsæt (2; 4,5; 8; 13; 20)"],
  prerequisiteConcepts: ["HF-MAT-C-19-12 (kvartilsæt)", "HF-MAT-C-19-02 (min/max)"],
  excludedConcepts: [],
  expectedAbilities: ["finde og angive det udvidede kvartilsæt for et datasæt i den rigtige rækkefølge"],
  compatibleFamilyIds: ["statistics-quartiles.quartile-set.v1"],
};

lessonContextSchema.parse(hfMatC1913Context);

export default hfMatC1913Context;
