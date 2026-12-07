import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-22-14 ("Gentagne tilfældige forsøg").
 */
const hfMatC2214Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-22-14",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne beregne sandsynligheden for en bestemt rækkefølge af udfald i flere uafhængige forsøg. Eleven skal kunne anvende multiplikation ved eksempelvis gentagne terningekast eller flere drejninger af et lykkehjul.",
  definitions: [],
  conceptsIntroduced: [
    "for ÉN bestemt, fastlagt rækkefølge af udfald over n uafhængige forsøg ganges sandsynlighederne for hvert trin sammen",
    "for 'præcis k succeser blandt n forsøg' (uden fastlagt rækkefølge) findes flere forskellige rækkefølger, der hver giver k succeser — deres sandsynligheder (som er ens, hvis per-forsøgs-sandsynligheden er den samme hver gang) skal lægges sammen",
    "tidligere resultater i en uafhængig forsøgsrække ændrer ikke sandsynlighederne for de næste forsøg, heller ikke selvom samme resultat er sket mange gange i træk",
  ],
  formulasTaught: ["P(bestemt rækkefølge) = produktet af hvert trins sandsynlighed", "P(præcis k succeser blandt n) = (antal rækkefølger med k succeser) · (sandsynligheden for én sådan rækkefølge)"],
  notationTaught: ["tælletræ: en grenet figur, hvor hver gren repræsenterer et muligt udfald af ét forsøg"],
  calculationMethodsTaught: ["gange sandsynligheder langs én bestemt rækkefølge; tælle og lægge flere rækkefølgers sandsynligheder sammen for 'præcis k' spørgsmål"],
  workedExamples: [
    "mønt kastes 3 gange: P(krone, plat, krone) = 1/2·1/2·1/2 = 1/8 = 12,5%",
    "mønt kastes 3 gange, præcis 2 kroner: 3 rækkefølger (KKP, KPK, PKK), hver 1/8 → 3/8 = 37,5%",
    "lykkehjul (0,4 rød / 0,6 blå), to uafhængige drejninger, rød efterfulgt af blå: 0,4·0,6=0,24",
  ],
  prerequisiteConcepts: ["HF-MAT-C-22-13 (uafhængig multiplikation)"],
  excludedConcepts: ["tabeller og træer som organiseringsværktøj i sig selv — det er HF-MAT-C-22-15", "den generelle kombinationsformel til at tælle rækkefølger — det er HF-MAT-C-22-16"],
  expectedAbilities: ["beregne sandsynligheden for én bestemt rækkefølge, og for 'præcis k succeser' ved at tælle og summere de relevante rækkefølger"],
  compatibleFamilyIds: ["probability.repeated-trials.v1"],
};

lessonContextSchema.parse(hfMatC2214Context);

export default hfMatC2214Context;
