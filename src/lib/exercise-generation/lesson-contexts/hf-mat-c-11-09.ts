import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-11-09 ("Beregning af
 * fremskrivningsfaktor ud fra to punkter", chapter "Eksponentielle
 * funktioner") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet — do not change this to "human_reviewed" without that
 * review actually occurring. compatibleFamilyIds names a family that is
 * not yet built — the formula a=(y2/y1)^(1/(x2-x1)) is mathematically the
 * SAME n-th-root method `interest-formula.find-rate.v1` (HF-MAT-C-08-06)
 * already implements for r=(K/K0)^(1/n)-1 (since a=1+r), but that
 * family's prompt text is hardwired to a banking/rente framing
 * (`formatKr`, "en kapital på...rente") — this lesson's own manuscript
 * uses a generic two-point framing with no money involved. A new family
 * reusing the proven n-th-root COMPUTATION, with this chapter's own
 * generic framing, is the right call — not a duplicate of the math
 * itself, which stays genuinely shared understanding, just not shared
 * code across a prompt-text mismatch.
 */
const context_hf_mat_c_11_09: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-11-09",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne beregne fremskrivningsfaktoren for en eksponentiel funktion ud fra to punkter med forskellige x-koordinater og positive y-værdier ved hjælp af a=(y2/y1)^(1/(x2-x1)). Eleven skal forstå, at forholdet mellem y-værdierne beskriver den samlede vækst over intervallet.",
  definitions: ["fremskrivningsfaktoren for én x-enhed kan findes ud fra to kendte punkter ved a = (y2/y1)^(1/(x2-x1)), når begge y-værdier er positive og x1≠x2"],
  conceptsIntroduced: [
    "forholdet y2/y1 er den SAMLEDE vækstfaktor over hele intervallet fra x1 til x2 — ikke faktoren for én enkelt x-enhed",
    "for at finde faktoren for én x-enhed skal man tage den (x2-x1)-te rod af dette forhold, fordi faktoren er blevet multipliceret på (x2-x1) gange undervejs",
    "metoden kræver, at begge y-værdier er positive og at x1≠x2 — ellers giver divisionen eller roden ikke mening",
    "er forholdet mindre end 1, er faktoren også mindre end 1 (et fald), fx forholdet 81/100=0,81 giver kvadratroden 0,9",
  ],
  formulasTaught: ["a = (y2/y1)^(1/(x2-x1))"],
  notationTaught: ["x1, y1, x2, y2"],
  calculationMethodsTaught: [
    "beregne forholdet mellem de to y-værdier, og tage den rod, der svarer til afstanden mellem x-værdierne, for at finde fremskrivningsfaktoren for én x-enhed",
  ],
  workedExamples: [
    "punkterne (2,200) og (5,345,6): forhold 345,6/200=1,728, afstand 5-2=3, a=kubikrod(1,728)=1,2 (vækst på 20 % pr. enhed)",
    "kontrol: 200→240→288→345,6 — passer med det andet punkt",
    "to positive y-værdier 100 og 81 med 2 x-enheder imellem: forhold 81/100=0,81, a=kvadratrod(0,81)=0,9 (fald på 10 % pr. enhed)",
  ],
  prerequisiteConcepts: ["fremskrivningsfaktoren a (HF-MAT-C-11-02)"],
  excludedConcepts: ["beregning af begyndelsesværdien b ud fra a og ét punkt — HF-MAT-C-11-10", "bestemmelse af hele forskriften ud fra to punkter — HF-MAT-C-11-11"],
  expectedAbilities: ["beregne fremskrivningsfaktoren a for en eksponentiel funktion ud fra to kendte punkter med positive y-værdier"],
  compatibleFamilyIds: ["exponential-function.factor-from-two-points.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_11_09);

export default context_hf_mat_c_11_09;
