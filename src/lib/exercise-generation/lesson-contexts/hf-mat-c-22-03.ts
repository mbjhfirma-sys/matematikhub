import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-22-03 ("Udfald og udfaldsrum").
 */
const hfMatC2203Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-22-03",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå forskellen mellem et enkelt muligt udfald og udfaldsrummet, som indeholder alle mulige udfald. Eleven skal kunne opstille udfaldsrummet for simple tilfældige eksperimenter.",
  definitions: [
    "et udfald er ét muligt resultat af et tilfældigt eksperiment",
    "udfaldsrummet U er mængden af ALLE de mulige udfald af det definerede forsøg, skrevet med krøllet parentes",
  ],
  conceptsIntroduced: [
    "et udfald skal ikke gentages i U, bare fordi det kunne forekomme flere gange ved gentagelse af forsøget",
    "samme fysiske forsøg kan give FORSKELLIGE udfaldsrum, afhængigt af hvad man registrerer (fx to møntkast: rækkefølge giver U med 4 udfald, antal kroner giver U med 3 udfald)",
    "udfald i et udfaldsrum er ikke nødvendigvis lige sandsynlige, selvom de alle er med i U",
  ],
  formulasTaught: [],
  notationTaught: ["U = {udfald1, udfald2, ...} (mængdeskrivemåde med krøllet parentes)"],
  calculationMethodsTaught: ["opskrive alle mulige udfald systematisk, fx ved et lille træ eller en liste"],
  workedExamples: [
    "ét terningekast: U = {1,2,3,4,5,6}",
    "to møntkast, rækkefølge registreret: U = {krone-krone, krone-plat, plat-krone, plat-plat}, 4 udfald",
    "to møntkast, kun antal kroner registreret: U = {0,1,2}, 3 udfald (men ikke lige sandsynlige: 1 krone kan opstå på 2 måder, 0 og 2 kun på 1 måde hver)",
    "træk én kugle fra en pose med røde, blå og grønne kugler, kun farve registreret: U = {rød, blå, grøn}",
  ],
  prerequisiteConcepts: ["HF-MAT-C-22-02 (tilfældige eksperimenter)"],
  excludedConcepts: ["hændelser som delmængder af U — det er HF-MAT-C-22-04"],
  expectedAbilities: ["opstille udfaldsrummet U for et beskrevet eksperiment, og afgøre dets størrelse"],
  compatibleFamilyIds: ["probability.outcome-space.v1"],
};

lessonContextSchema.parse(hfMatC2203Context);

export default hfMatC2203Context;
