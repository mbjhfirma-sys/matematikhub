import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-18-09 ("Måling af areal, højde og
 * median").
 */
const hfMatC1809Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-18-09",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne konstruere og bestemme højden, medianen og arealet fra et givet hjørne i en trekant, placeret i et koordinatsystem, og forstå forskellen mellem en højde (vinkelret på den modstående side) og en median (rammer midtpunktet).",
  definitions: [
    "en højde fra et hjørne er den vinkelrette afstand fra hjørnet til den modstående side (eller dens forlængelse)",
    "en median fra et hjørne forbinder hjørnet med midtpunktet af den modstående side",
  ],
  conceptsIntroduced: [
    "ligger den modstående side langs x-aksen, er højden fra det tredje hjørne simpelthen den numeriske værdi af dette hjørnes y-koordinat",
    "arealet findes ved den sædvanlige formel T=½·grundlinje·højde, også når højden er fundet via koordinater",
    "medianens endepunkt (midtpunktet af grundlinjen) findes ved at gennemsnitte grundlinjens to endepunkters koordinater",
    "medianen findes derefter med afstandsformlen (Pythagoras) mellem hjørnet og midtpunktet",
    "højde og median er IKKE nødvendigvis den samme linje — kun når hjørnet ligger lodret over midtpunktet, falder de sammen",
  ],
  formulasTaught: ["T = ½ · grundlinje · højde", "afstandsformlen: √((Δx)² + (Δy)²)"],
  notationTaught: [],
  calculationMethodsTaught: ["find højden som et hjørnes y-koordinat, når den modstående side ligger langs x-aksen", "find en median via midtpunkt + afstandsformel"],
  workedExamples: [
    "A=(0,0), B=(8,0), C=(3,4) — højden fra C er 4 (C's y-koordinat); arealet er ½·8·4=16; medianen fra C til midtpunktet (4,0) af AB er √(1²+4²)=√17≈4,12",
    "flyttes C til (4,5) (lodret over midtpunktet) falder højde og median sammen og er begge 5; arealet bliver ½·8·5=20",
  ],
  prerequisiteConcepts: ["HF-MAT-C-14-08/14-09 (trekantens areal og højde)", "HF-MAT-C-14-10 (medianen i en trekant)"],
  excludedConcepts: [],
  expectedAbilities: ["bestemme højden, medianen og arealet fra et givet hjørne i en trekant ud fra koordinater"],
  compatibleFamilyIds: ["triangle-construction.measure-area-height-median.v1"],
};

lessonContextSchema.parse(hfMatC1809Context);

export default hfMatC1809Context;
