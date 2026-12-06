import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-11-15 ("Beregning af
 * fordoblingskonstanten", chapter "Eksponentielle funktioner") —
 * extracted from its real manuscript (tools/data/hf-matematik-c-287.json,
 * videoId === catalogueCode). reviewStatus "ai_extracted": no independent
 * human educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names the SAME family as HF-MAT-C-11-13/11-14
 * (`exponential-function.doubling-constant.v1`) — this is the third,
 * computational facet of the same constant (concept, graphical reading,
 * formula), grouped into one family with multiple templates rather than
 * three separate ones, the same way `linear-function.read-graph.v1`
 * already groups reading a's and b's facets of one concept together.
 */
const context_hf_mat_c_11_15: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-11-15",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne beregne fordoblingskonstanten for en voksende eksponentiel funktion ved hjælp af T2=log(2)/log(a). Eleven skal kunne fortolke resultatet med korrekt enhed, eksempelvis år eller timer.",
  definitions: ["fordoblingskonstanten for en voksende eksponentiel funktion (a>1) kan beregnes med formlen T2 = log(2)/log(a)"],
  conceptsIntroduced: [
    "formlen udledes ved at sætte a^T2=2 og tage titalslogaritmen på begge sider for at isolere den ukendte eksponent T2",
    "begyndelsesværdien b optræder IKKE i selve fordoblingsformlen — fordoblingstiden afhænger kun af fremskrivningsfaktoren a, ikke af hvor man starter",
    "en typisk fejl: hvis en opgave siger 'vokser med 10 %', skal man indsætte fremskrivningsfaktoren a=1,10 i formlen — ALDRIG tallet 10 eller 0,10 direkte",
    "formlen gælder kun for en voksende funktion (a>1); findes ingen vækst, findes der heller ingen positiv, endelig fordoblingstid",
  ],
  formulasTaught: ["T2 = log(2)/log(a)"],
  notationTaught: ["log (titalslogaritme)"],
  calculationMethodsTaught: ["finde fremskrivningsfaktoren a, og beregne T2 = log(2)/log(a) med et digitalt værktøj"],
  workedExamples: [
    "en mængde vokser 10 %/time (a=1,1): T2=log(2)/log(1,1)≈7,27 timer",
    "kontrol: efter 7 timer ≈389,74 g (startende fra 200 g), efter 8 timer ≈428,72 g — fordoblingen (til 400 g) sker mellem 7 og 8 timer, hvilket passer med 7,27",
    "startværdien (200 g eller 500 g) påvirker ikke selve T2 — kun a gør",
  ],
  prerequisiteConcepts: ["hvad en fordoblingskonstant er (HF-MAT-C-11-13)", "aflæsning af fordoblingskonstanten (HF-MAT-C-11-14)"],
  excludedConcepts: ["halveringskonstanten — HF-MAT-C-11-16/17/18"],
  expectedAbilities: ["beregne fordoblingskonstanten T2 for en voksende eksponentiel funktion ved hjælp af formlen T2=log(2)/log(a), og angive resultatet med korrekt enhed"],
  compatibleFamilyIds: ["exponential-function.doubling-constant.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_11_15);

export default context_hf_mat_c_11_15;
