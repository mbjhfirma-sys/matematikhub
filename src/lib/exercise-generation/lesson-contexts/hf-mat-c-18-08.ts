import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-18-08 ("Måling af sider og
 * vinkler").
 */
const hfMatC1808Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-18-08",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne bestemme de ukendte sidelængder og vinkler i en allerede konstrueret trekant, uden at ændre selve konstruktionen, og kunne dokumentere målingerne med passende præcision.",
  definitions: [],
  conceptsIntroduced: [
    "en ukendt side eller vinkel i en konstrueret trekant bestemmes ved at måle — ikke ved at justere konstruktionen, til et afrundet tal 'ser rigtigt ud'",
    "ved måling af en vinkel med et program skal man vælge punkterne i den rigtige rækkefølge, så det er den INDVENDIGE trekantsvinkel, der vises, ikke en ydre eller orienteret vinkel",
    "resultatet skal angives med den præcision, opgaven beder om (fx én decimal), selvom programmet selv viser flere decimaler",
    "en ret vinkel ved ét hjørne og to målte spidse vinkler skal tilsammen give 180°, som kontrol",
  ],
  formulasTaught: ["Pythagoras' sætning (til kontrol af en målt hypotenuse)", "tan(vinkel) = modstående katete / hosliggende katete (til at finde en spids vinkel)"],
  notationTaught: [],
  calculationMethodsTaught: ["kontroller en målt sidelængde eller vinkel med en uafhængig beregning (Pythagoras eller invers tangens)"],
  workedExamples: [
    "AB=6, AC=8, ret vinkel ved A — BC måles til 10 (kontrolleret: 6²+8²=100=10²); vinkel B≈53,13°, vinkel C≈36,87° (de to spidse vinkler giver tilsammen 90°)",
  ],
  prerequisiteConcepts: ["HF-MAT-C-16-04 (beregning af hypotenusen)", "HF-MAT-C-17-17 (invers tangens)"],
  excludedConcepts: [],
  expectedAbilities: ["måle og kontrollere en ukendt sidelængde (via Pythagoras) eller en ukendt vinkel (via invers tangens) i en konstrueret retvinklet trekant"],
  compatibleFamilyIds: ["triangle-construction.right-triangle-remaining-parts.v1"],
};

lessonContextSchema.parse(hfMatC1808Context);

export default hfMatC1808Context;
