import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-17-11 ("Valg mellem sinus,
 * cosinus og tangens") — `triangle-trig.choose-function.v1` reuses
 * `correctRelationship` from `src/lib/validation/triangle-task.ts`
 * directly: given which two side-roles (hypotenuse/opposite/adjacent)
 * are the known and the sought one, the correct function follows
 * mechanically from that same lookup every other family in this
 * chapter already trusts.
 */
const hfMatC1711Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-17-11",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne vælge den korrekte trigonometriske funktion ud fra de kendte og ukendte sider. Eleven skal kunne markere hypotenusen, den hosliggende og den modstående katete og derefter vælge den formel, der forbinder de relevante størrelser.",
  definitions: [],
  conceptsIntroduced: [
    "modstående katete + hypotenuse → sinus",
    "hosliggende katete + hypotenuse → cosinus",
    "modstående katete + hosliggende katete → tangens",
    "valget afhænger ALENE af, hvilke to sider opgaven handler om — ikke af, hvilken formel der 'ser nemmest ud'",
    "kender man begge kateter og søger hypotenusen (eller omvendt), bruger man Pythagoras, ikke en trigonometrisk funktion",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: ["identificere, hvilke to sideroller (hypotenuse/hosliggende/modstående) en opgave involverer, og derved vælge sinus, cosinus eller tangens"],
  workedExamples: [
    "vinkel + hypotenuse kendt, modstående søges → sinus",
    "vinkel + hypotenuse kendt, hosliggende søges → cosinus",
    "vinkel + hosliggende kendt, modstående søges → tangens",
  ],
  prerequisiteConcepts: ["HF-MAT-C-17-07/08/09 (sinus, cosinus, tangens hver for sig)"],
  excludedConcepts: ["selve beregningen af sidelængden — HF-MAT-C-17-12/13/14"],
  expectedAbilities: ["vælge den korrekte trigonometriske funktion (sinus, cosinus eller tangens) ud fra, hvilke to sideroller en opgave involverer"],
  compatibleFamilyIds: ["triangle-trig.choose-function.v1"],
};

lessonContextSchema.parse(hfMatC1711Context);

export default hfMatC1711Context;
