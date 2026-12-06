import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-13-03 ("Hvad er regression?",
 * chapter "Regression og matematisk modellering") — extracted from its
 * real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names a family that is not yet built
 * (`regression.sum-squared-deviations.v1`) — this lesson's own concrete,
 * gradable ability (compute Σ(y−f(x))² for a GIVEN candidate line, the
 * exact quantity ordinary least-squares minimizes) is distinct from
 * HF-MAT-C-13-04's own ability (actually PERFORMING the regression to
 * find a and b) — this lesson is about understanding the fitting
 * CRITERION, not running the fit itself.
 */
const context_hf_mat_c_13_03: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-13-03",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå, at regression anvendes til at finde en funktion, som bedst muligt beskriver observerede data inden for en valgt modeltype. Eleven skal forstå, at en regressionsgraf ikke nødvendigvis går gennem alle datapunkterne.",
  definitions: [
    "regression er en matematisk metode til at tilpasse en model af en bestemt type til et sæt observationer",
    "almindelig lineær regression vælger den linje, der gør summen af de KVADREREDE lodrette afvigelser mellem data og linje så lille som muligt",
  ],
  conceptsIntroduced: [
    "en regressionslinje behøver ikke gå gennem noget af datapunkterne — den er den linje, der samlet set passer bedst efter tilpasningskriteriet",
    "afvigelsen for hvert punkt kvadreres (ganges med sig selv) og lægges sammen; en linje med en MINDRE sum af kvadrerede afvigelser er en bedre tilpasning efter dette kriterium",
    "en linje gennem blot to af punkterne (fx det første og det sidste) giver typisk en større sum af kvadrerede afvigelser end den rigtige regressionslinje — selvom den rammer netop disse to punkter præcist",
    "hvis punkterne følger en buet udvikling i stedet for en lige, kan en eksponentiel regression være en mere relevant modeltype at tilpasse",
  ],
  formulasTaught: ["sum af kvadrerede afvigelser = Σ(y_obs − f(x))²"],
  notationTaught: [],
  calculationMethodsTaught: ["beregne den afvigelse (y_obs−f(x)) hvert datapunkt har fra en given kandidatlinje, kvadrere hver afvigelse, og lægge dem sammen"],
  workedExamples: [
    "planteplanter, uger 0,1,2: 11,13,21 cm; regressionslinjen f(x)=5x+10 giver afvigelser 1,−2,1, så summen af kvadrater er 1²+(−2)²+1²=1+4+1=6",
    "linjen gennem yderpunkterne (11 til 21 over 2 uger, hældning 5, men gennem (0,11) direkte giver f(x)=5x+11) giver i stedet afvigelser 0,−3,0, sum af kvadrater 0+9+0=9 — større end regressionslinjens 6",
  ],
  prerequisiteConcepts: ["punktplot (HF-MAT-C-13-02)", "lineære funktioner (kapitel 10)"],
  excludedConcepts: ["at UDFØRE selve regressionen for at finde a og b — HF-MAT-C-13-04"],
  expectedAbilities: ["beregne summen af kvadrerede afvigelser mellem et datasæt og en given kandidatlinje", "forklare, hvorfor en mindre sum betyder en bedre tilpasning efter dette kriterium"],
  compatibleFamilyIds: ["regression.sum-squared-deviations.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_13_03);

export default context_hf_mat_c_13_03;
