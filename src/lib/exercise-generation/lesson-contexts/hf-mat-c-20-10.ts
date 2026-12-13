import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-20-10 ("Hvad er en sumkurve?") —
 * the conceptual introduction to what a sumkurve IS and how it's built
 * (plotting cumulative-frequency points and connecting them with
 * straight lines). The concrete AFLÆSNING skills (median, kvartiler,
 * fraktiler, procentandele) stay each their own later lesson, sharing
 * `grouped-stats.sumkurve-interpolate.v1` — this lesson's own skill is
 * the OPBYGNING itself, now assessed for real by
 * `grouped-stats.sumkurve-construct.v1` (Phase 2 §3): placing the
 * curve's own breakpoints as draggable points
 * (`GeneratedSumkurveConstructionExercise.tsx`), graded server-side as
 * an `ordered_list` of their flattened coordinates — not a free-form
 * drawing a text/number field genuinely couldn't grade.
 */
const hfMatC2010Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-20-10",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, hvad en sumkurve er, og kunne konstruere den ved at plotte kumulerede frekvenser ved intervalgrænserne og forbinde punkterne med rette linjestykker.",
  definitions: ["en sumkurve viser den kumulerede frekvens (i procent) som funktion af observationsværdien, for grupperede data"],
  conceptsIntroduced: [
    "sumkurven starter altid ved (laveste intervalgrænse, 0%) og ender altid ved (højeste intervalgrænse, 100%)",
    "mellem to kendte punkter (ved intervalgrænserne) tegnes et RET linjestykke — det svarer til en antagelse om, at observationerne fordeler sig JÆVNT inden for det enkelte interval",
    "sumkurven kan ALDRIG gå nedad — den er ikke-aftagende, fordi hvert nyt interval kun kan lægge en ikke-negativ frekvens til",
    "et interval med frekvens 0% giver et VANDRET linjestykke på kurven; et interval med stor frekvens giver en STEJL stigning",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: ["plot punkterne (intervalgrænse, kumuleret frekvens) og forbind dem med rette linjestykker"],
  workedExamples: [
    "intervalfrekvenser 10%,40%,30%,20% ved grænserne 0,10,20,30,40 → sumkurvens punkter (0,0),(10,10),(20,50),(30,80),(40,100)",
  ],
  prerequisiteConcepts: ["HF-MAT-C-20-05 (kumuleret frekvens for grupperede observationer)"],
  excludedConcepts: ["aflæsning af median/kvartiler/fraktiler på kurven — det er de følgende lektioner"],
  expectedAbilities: ["konstruere en sumkurve ud fra en grupperet frekvenstabel, og forklare hvorfor den aldrig kan være aftagende"],
  compatibleFamilyIds: ["grouped-stats.sumkurve-construct.v1", "grouped-stats.sumkurve-interpolate.v1"],
};

lessonContextSchema.parse(hfMatC2010Context);

export default hfMatC2010Context;
