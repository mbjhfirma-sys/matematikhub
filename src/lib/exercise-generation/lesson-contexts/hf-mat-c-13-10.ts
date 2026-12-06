import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-13-10 ("Vurdering af modellens
 * kvalitet", chapter "Regression og matematisk modellering") —
 * extracted from its real manuscript (tools/data/hf-matematik-c-287.json,
 * videoId === catalogueCode). reviewStatus "ai_extracted": no
 * independent human educator review has happened yet — do not change
 * this to "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names a family that is not yet built
 * (`regression.assess-fit.v1`). The manuscript's own central idea
 * (recognizing a SYSTEMATIC pattern across several residuals, e.g.
 * negative in the middle, positive at the ends) is inherently a
 * multi-point, qualitative judgment that this single-text-answer
 * architecture cannot grade directly — the family instead asks for a
 * concrete, deterministic sub-skill built on the SAME deviations
 * calculation (HF-MAT-C-13-08's own Δy): which x-value has the
 * LARGEST-magnitude deviation across a given small dataset. Computing
 * that correctly requires computing every deviation first, the same
 * practical step actually assessing fit quality by hand requires.
 */
const context_hf_mat_c_13_10: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-13-10",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne undersøge, hvor godt en model beskriver observerede data. Eleven skal kunne anvende punktplot, modelgraf og afvigelser til at vurdere, om data ligger tæt på modellen, eller om der er et systematisk mønster i afvigelserne.",
  definitions: ["en systematisk variation i afvigelserne (fx: negative i midten, positive i yderpunkterne) tyder på, at den valgte modeltype måske ikke beskriver udviklingens FORM særlig godt, selv hvis afvigelsernes gennemsnit er nul"],
  conceptsIntroduced: [
    "man vurderer en models kvalitet ved at beregne afvigelsen VED HVERT datapunkt, ikke kun ved ét enkelt punkt",
    "spredte afvigelser uden et tydeligt mønster er normalt et bedre tegn end et systematisk mønster, selv hvis de samlede (signerede) afvigelser i begge tilfælde summer til omtrent nul",
    "man skal også vurdere afvigelserne i forhold til STØRRELSEN på observationerne og modellens eget formål — en stor afvigelse kan være uvæsentlig for en model med store tal, og væsentlig for en med små",
    "finder man et systematisk mønster, kan man afprøve en ANDEN, mere relevant modeltype (fx eksponentiel i stedet for lineær) og undersøge, om dens afvigelser bliver mindre og mere jævnt fordelt",
  ],
  formulasTaught: ["Δy = y_obs − y_model (anvendt ved hvert datapunkt)"],
  notationTaught: [],
  calculationMethodsTaught: ["beregne afvigelsen ved hvert punkt i et datasæt, og sammenligne deres størrelser for at finde den største (numerisk)"],
  workedExamples: [
    "produktion, uger 0-4: 100,110,130,160,200; model f(x)=25x+90 giver afvigelser +10,−5,−10,−5,+10 — et systematisk mønster (negative i midten, positive i yderpunkterne), selvom summen er 0",
    "den største numeriske afvigelse (±10) forekommer ved BÅDE uge 0 og uge 4 i dette eksempel",
  ],
  prerequisiteConcepts: ["absolut afvigelse (HF-MAT-C-13-08)"],
  excludedConcepts: [],
  expectedAbilities: ["beregne afvigelsen ved hvert punkt i et lille datasæt", "identificere, ved hvilken x-værdi den numerisk største afvigelse forekommer"],
  compatibleFamilyIds: ["regression.assess-fit.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_13_10);

export default context_hf_mat_c_13_10;
