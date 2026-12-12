import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-24-07 ("Befolkningsvækst og
 * samfundsudvikling", chapter "Supplerende stof") — extracted from its
 * real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode) by the curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_24_07: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-24-07",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne anvende lineære og eksponentielle modeller til at undersøge befolkningsudvikling. Eleven skal kunne sammenligne modeller, udarbejde prognoser og diskutere, hvorfor virkelige befolkningsudviklinger ikke nødvendigvis følger en matematisk model over længere tid.",
  definitions: [],
  conceptsIntroduced: [
    "en LINEÆR befolkningsmodel lægger det SAMME antal personer til hvert år: f(x)=P0+d·x",
    "en EKSPONENTIEL befolkningsmodel ganger med den SAMME fremskrivningsfaktor hvert år: g(x)=P0·(1+r)^x",
    "de to modeller giver samme resultat efter ét år, men forskellen VOKSER over tid, fordi den eksponentielle vækst beregnes af et stadig større tal",
    "virkelige befolkninger påvirkes af fødsler, dødsfald og flytninger, så en fremskrivning er ikke en garanti",
  ],
  formulasTaught: ["f(x) = P0 + d·x (lineær model)", "g(x) = P0·(1+r)^x (eksponentiel model)"],
  notationTaught: [],
  calculationMethodsTaught: ["evaluere begge modeltyper ved en given x-værdi", "beregne forskellen mellem de to modellers prognoser"],
  workedExamples: [
    "Start 10.000 personer. Lineær: +200/år. Eksponentiel: +2 %/år. Efter 1 år: begge 10.200. Efter 10 år: lineær 12.000, eksponentiel ≈12.190 (forskel ≈190). Efter 30 år: lineær 16.000, eksponentiel ≈18.114.",
  ],
  prerequisiteConcepts: ["HF-MAT-C-10 (lineære funktioner)", "HF-MAT-C-11 (eksponentielle funktioner)"],
  excludedConcepts: ["regression på virkelige befolkningsdata"],
  expectedAbilities: ["beregne en lineær eller eksponentiel befolkningsprognose ved en given tid x, og beregne forskellen mellem de to modeller"],
  compatibleFamilyIds: ["population-model.linear-vs-exponential-forecast.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_24_07);

export default context_hf_mat_c_24_07;
