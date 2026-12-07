import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-22-08 ("Symmetrisk sandsynlighedsfelt").
 */
const hfMatC2208Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-22-08",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå, at alle udfald i et symmetrisk sandsynlighedsfelt har samme sandsynlighed. Eleven skal kunne bestemme sandsynligheden for et enkelt udfald ved hjælp af p=1/n, hvor n er antallet af mulige udfald.",
  definitions: ["et symmetrisk sandsynlighedsfelt er et felt, hvor alle udfaldene har samme sandsynlighed p"],
  conceptsIntroduced: [
    "fordi alle n sandsynligheder er ens og summerer til 1, gælder n·p=1, altså p=1/n",
    "det samme fysiske forsøg kan være symmetrisk ved én registrering (fx feltnummer) og IKKE-symmetrisk ved en anden (fx farve, hvis farverne ikke er lige repræsenterede)",
    "formlen p=1/n forudsætter, at udfaldene FAKTISK er lige sandsynlige — den kan ikke bruges uden videre, hvis det ikke er oplyst",
  ],
  formulasTaught: ["p = 1/n, hvor n er antallet af lige sandsynlige udfald"],
  notationTaught: ["n for antallet af mulige udfald i et symmetrisk felt"],
  calculationMethodsTaught: ["dividere 1 med antallet af lige sandsynlige udfald"],
  workedExamples: [
    "fair terning, 6 udfald: p=1/6≈0,1667≈16,7%",
    "lykkehjul med 8 lige store, nummererede felter: p=1/8=0,125=12,5%",
    "samme hjul, men farve registreret (4 røde, 3 blå, 1 grøn ud af 8): IKKE symmetrisk, P(rød)=4/8, P(blå)=3/8, P(grøn)=1/8",
    "20 forskellige, lige sandsynlige kort: p=1/20=0,05=5%",
  ],
  prerequisiteConcepts: ["HF-MAT-C-22-05 (sandsynlighedsfelt)"],
  excludedConcepts: ["den generelle gunstige/mulige-formel for hændelser med flere udfald — det er HF-MAT-C-22-09"],
  expectedAbilities: ["afgøre om et felt er symmetrisk, og beregne p=1/n for det enkelte udfald"],
  compatibleFamilyIds: ["probability.symmetric-field.v1"],
};

lessonContextSchema.parse(hfMatC2208Context);

export default hfMatC2208Context;
