import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-17-19 ("Løsning af en retvinklet
 * trekant") — `triangle-trig.solve-triangle.v1`. Reuses `solveTriangleTask`
 * directly: given ANY one known side plus the angle, it already derives
 * all three sides — this family just lets the ASKED-FOR quantity be any
 * of the three sides OR the other acute angle (180°−90°−A), matching
 * the manuscript's own "combine Pythagoras, trig and vinkelsum, in
 * whichever order the givens allow" framing.
 */
const hfMatC1719Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-17-19",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne bestemme flere ukendte sidelængder og vinkler i en retvinklet trekant ved at kombinere Pythagoras, trigonometriske funktioner og trekantens vinkelsum. Eleven skal kunne planlægge beregningernes rækkefølge ud fra de givne oplysninger.",
  definitions: ["at 'løse' en trekant betyder at bestemme alle dens ukendte sider og vinkler"],
  conceptsIntroduced: [
    "kender man én spids vinkel og én side, kan man finde ALLE øvrige sider (med trig og/eller Pythagoras) og den sidste vinkel (180° minus de to andre)",
    "der er ofte flere gyldige metoder til samme ukendte (fx Pythagoras ELLER cosinus for den sidste katete) — de skal give samme svar, bortset fra afrunding",
    "behold uafrundede mellemresultater gennem beregningen, så afrundinger ikke ophobes hen over flere trin",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: ["finde den sidste spidse vinkel (180°−90°−kendt vinkel)", "finde en ukendt side med sinus/cosinus/tangens eller Pythagoras, afhængig af hvad der allerede er kendt"],
  workedExamples: ["C=90°, A=30°, c=12 cm → B=60°, a=6 cm (sinus), b≈10,39 cm (Pythagoras ELLER cosinus, samme svar)", "kateter 3,4 → hypotenuse 5 (Pythagoras); vinkel over for 3'eren: tan⁻¹(3/4)≈36,9°, anden vinkel≈53,1°"],
  prerequisiteConcepts: ["HF-MAT-C-16 (Pythagoras)", "HF-MAT-C-17-07/08/09/15/16/17 (trig og invers trig)"],
  excludedConcepts: [],
  expectedAbilities: ["bestemme en navngivet ukendt side eller vinkel i en retvinklet trekant, ud fra en kendt spids vinkel og én kendt side, ved at vælge en metode med tilstrækkelige oplysninger"],
  compatibleFamilyIds: ["triangle-trig.solve-triangle.v1"],
};

lessonContextSchema.parse(hfMatC1719Context);

export default hfMatC1719Context;
