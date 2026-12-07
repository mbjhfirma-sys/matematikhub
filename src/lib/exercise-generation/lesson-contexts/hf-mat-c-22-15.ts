import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-22-15 ("Udfaldstabeller og sandsynlighedstræer").
 */
const hfMatC2215Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-22-15",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne organisere mulige udfald ved hjælp af en tabel eller et simpelt trædiagram. Eleven skal kunne identificere gunstige udfald, beregne sandsynligheder langs relevante grene og forstå, hvordan grafiske repræsentationer letter problemløsningen.",
  definitions: [
    "en udfaldstabel organiserer to trins udfald i rækker og kolonner",
    "et sandsynlighedstræ viser hvert trins mulige udfald som grene, mærket med deres sandsynlighed",
  ],
  conceptsIntroduced: [
    "sandsynligheden langs én bestemt vej i træet findes ved at gange grenenes sandsynligheder sammen",
    "et sandsynlighedstræ er særligt nyttigt, når sandsynlighederne IKKE er ens (fx 0,7/0,3) — man kan da ikke bare tælle 'to ud af fire' udfald, fordi vejene ikke alle er lige sandsynlige",
    "for at finde sandsynligheden for 'én af flere mulige veje' lægger man de relevante vejes sandsynligheder sammen (efter at have ganget langs hver vej for sig)",
  ],
  formulasTaught: [],
  notationTaught: ["udfaldstabel (rækker/kolonner); sandsynlighedstræ (grene mærket med sandsynligheder)"],
  calculationMethodsTaught: ["udfylde en tabel med alle kombinationer af to trins udfald; gange langs en gren-vej i et træ, og lægge flere vejes resultater sammen"],
  workedExamples: [
    "to fair mønter: 4 celler i tabellen, hver med sandsynlighed 1/4; P(præcis én krone) = 2/4 = 1/2",
    "sandsynlighedstræ for samme forsøg: krone-plat og plat-krone giver hver 1/4, sammenlagt 1/2",
    "lykkehjul med P(rød)=0,7, to uafhængige drejninger: P(én af hver) = 0,7·0,3 + 0,3·0,7 = 0,42",
    "P(to røde) = 0,7·0,7 = 0,49",
  ],
  prerequisiteConcepts: ["HF-MAT-C-22-14 (gentagne tilfældige forsøg)"],
  excludedConcepts: ["kombinatorisk optælling af antallet af veje med en formel (K(n,r)) — det er HF-MAT-C-22-16"],
  expectedAbilities: ["bruge en tabel eller et træ til at organisere et to-trins forsøg, og beregne sandsynligheder langs grene korrekt, især når sandsynlighederne er ulige"],
  compatibleFamilyIds: ["probability.tree-diagram.v1"],
};

lessonContextSchema.parse(hfMatC2215Context);

export default hfMatC2215Context;
