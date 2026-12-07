import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-22-02 ("Tilfældige eksperimenter").
 */
const hfMatC2202Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-22-02",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå, hvad der karakteriserer et tilfældigt eller stokastisk eksperiment. Eleven skal kunne identificere tilfældige eksperimenter som terningekast, møntkast, korttrækning og drejning af et lykkehjul.",
  definitions: [
    "et tilfældigt (stokastisk) eksperiment er en handling, hvor resultatet ikke er sikkert på forhånd, selvom de mulige resultater kan beskrives før forsøget udføres",
    "forsøget er handlingen (fx at kaste en mønt én gang); udfaldet er resultatet af handlingen (fx krone)",
  ],
  conceptsIntroduced: [
    "man kan opstille de mulige udfald FØR forsøget udføres, selvom man ikke kender resultatet på forhånd",
    "det, man vælger at REGISTRERE (fx kortets farve vs. det præcise kort; summen af to terninger vs. hver terning for sig), ændrer forsøget og dets udfald",
    "ikke alle handlinger er tilfældige eksperimenter — et regnestykke som 2+3 har altid samme, sikre svar",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [],
  workedExamples: [
    "møntkast: forsøg = ét kast, udfald = krone eller plat",
    "terningekast med to terninger, kun summen registreret: mindste sum er 2, største er 12, men summerne er ikke lige sandsynlige (syv kan fås på flere måder end to)",
    "korttrækning: udfaldet kan være farven (rød/sort) eller det præcise kort, afhængigt af hvad man registrerer",
  ],
  prerequisiteConcepts: ["HF-MAT-C-22-01 (sandsynlighed som begreb)"],
  excludedConcepts: ["formel notation for udfaldsrum (U) — det er HF-MAT-C-22-03"],
  expectedAbilities: ["beskrive et tilfældigt eksperiment ved at angive, hvad man gør, og hvad man registrerer"],
  compatibleFamilyIds: ["probability.outcome-space.v1"],
};

lessonContextSchema.parse(hfMatC2202Context);

export default hfMatC2202Context;
