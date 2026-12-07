import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-22-10 ("Teoretisk og frekventiel sandsynlighed").
 */
const hfMatC2210Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-22-10",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå forskellen mellem en teoretisk sandsynlighed, som fastlægges ud fra en matematisk model, og en frekventiel sandsynlighed, som estimeres ud fra gentagne observationer. Eleven skal kunne sammenligne eksempelvis en teoretisk sandsynlighed for plat med den observerede frekvens efter mange møntkast.",
  definitions: [
    "teoretisk (a priori) sandsynlighed følger af en model, fastlagt FØR forsøget udføres (fx P(plat)=0,5 for en fair mønt)",
    "frekventiel sandsynlighed er den observerede hyppighed = (antal gange hændelsen forekom) / (antal forsøg)",
  ],
  conceptsIntroduced: [
    "en lille forsøgsrække afviger ofte fra den teoretiske sandsynlighed (fx 6 ud af 10 plat, ikke præcis 5 ud af 10) — det er ikke en fejl i modellen",
    "når antallet af forsøg bliver stort, nærmer den observerede frekvens sig typisk den teoretiske sandsynlighed, men behøver ikke komme tættere på efter hvert enkelt forsøg",
    "hvis den observerede frekvens afviger meget og vedvarende fra den antagne teoretiske sandsynlighed (fx 800 ud af 1000), kan det give anledning til at undersøge modellen eller forsøgsmetoden",
  ],
  formulasTaught: ["frekvens = antal gange hændelsen forekom / antal forsøg"],
  notationTaught: [],
  calculationMethodsTaught: ["dividere observeret antal med samlet antal forsøg"],
  workedExamples: [
    "10 møntkast, 6 gange plat: frekvens = 6/10 = 0,6 = 60% (teoretisk: 50%)",
    "100 kast, 53 gange plat: frekvens = 53/100 = 53%",
    "1000 kast, 506 gange plat: frekvens = 506/1000 = 50,6% (tættere på den teoretiske 50%)",
    "en hændelse forekommer 24 gange i 80 forsøg: frekvens = 24/80 = 0,3 = 30%",
  ],
  prerequisiteConcepts: ["HF-MAT-C-22-01 (hvad er sandsynlighed)"],
  excludedConcepts: [],
  expectedAbilities: ["beregne en observeret frekvens fra tælledata, og forklare forskellen mellem teoretisk og frekventiel sandsynlighed"],
  compatibleFamilyIds: ["probability.favorable-outcomes.v1"],
};

lessonContextSchema.parse(hfMatC2210Context);

export default hfMatC2210Context;
