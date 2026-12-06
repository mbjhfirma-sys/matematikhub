import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-13-13 ("Modellens anvendelighed og
 * rækkevidde", chapter "Regression og matematisk modellering") —
 * extracted from its real manuscript (tools/data/hf-matematik-c-287.json,
 * videoId === catalogueCode). reviewStatus "ai_extracted": no
 * independent human educator review has happened yet — do not change
 * this to "human_reviewed" without that review actually occurring. A
 * critical-thinking lesson about a model's own limits and assumptions —
 * its concrete computable sub-skill (evaluate f(x)=10.000·1,02^x at
 * x=10/x=100) is already exercised many times over by this chapter's
 * own `regression.forecast.v1` and chapter 11's exponential-function
 * families, so no NEW dynamic family is warranted here; this is a
 * content-only lesson (worked example + reasoning check), the same
 * honest treatment already established for HF-MAT-C-09-01/09-02/11-01/
 * 11-13/11-16/11-21. `compatibleFamilyIds` names the closest existing
 * TEACHING ACTIVITY (not an exercise family — `interest-timeline.
 * compound-growth.v1` already visualizes exactly this "same model,
 * wildly different long-run outcome from a small rate difference"
 * phenomenon for compound interest) for conceptual reinforcement, not a
 * dynamic practice mechanism.
 */
const context_hf_mat_c_13_13: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-13-13",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne forholde sig kritisk til en matematisk models antagelser, begrænsninger og resultater. Eleven skal eksempelvis kunne forklare, hvorfor en model for befolkningsvækst ikke nødvendigvis kan anvendes ubegrænset langt ud i fremtiden.",
  definitions: ["en models rækkevidde er det område af situationer og tidspunkter, hvor dens antagelser og data giver rimelig støtte for at bruge den"],
  conceptsIntroduced: [
    "et korrekt regnestykke (fx 10.000·1,02^100) er ikke i sig selv et bevis på, at resultatet er en realistisk prognose — modellen antager, at samme procentvise vækst fortsætter UÆNDRET hvert år, uanset plads til nye boliger, til- og fraflytning, fødsler, dødsfald mv.",
    "en meget lille forskel i den årlige vækstrate (fx 1 % mod 2 %) kan føre til meget store forskelle i en langtidsprognose, selvom begge modeller passer nogenlunde lige godt til de samme få års data",
    "en model kan være god til ÉT formål (fx planlægning for det kommende år, inden for det dataområde man har målt på) og samtidig dårligt underbygget til et andet (fx en prognose et århundrede ud i fremtiden)",
    "når man vurderer en models rækkevidde, spørger man: hvilke data bygger den på, hvilke antagelser bruger den, og hvor langt fra de observerede værdier ønsker man at beregne?",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: ["sammenligne langtidsprognoser fra to modeller med lidt forskellige vækstrater, for at vise hvor meget en lille forskel kan betyde over tid"],
  workedExamples: [
    "by med 10.000 indbyggere, 2 %/år: f(x)=10.000·1,02^x; efter 10 år ≈12.190, efter 100 år ≈72.446",
    "samme by med kun 1 %/år i stedet: efter 10 år ≈11.046, efter 100 år ≈27.048 — en markant mindre langtidsprognose fra en forholdsvis lille ændring i den årlige rate",
  ],
  prerequisiteConcepts: ["prognoser og fremskrivninger (HF-MAT-C-13-12)"],
  excludedConcepts: [],
  expectedAbilities: ["forklare, hvilke antagelser en eksponentiel model bygger på, og hvorfor disse antagelser bliver mere tvivlsomme langt uden for det observerede dataområde", "sammenligne, hvordan små forskelle i vækstraten påvirker en langtidsprognose markant"],
  compatibleFamilyIds: ["interest-timeline.compound-growth.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_13_13);

export default context_hf_mat_c_13_13;
