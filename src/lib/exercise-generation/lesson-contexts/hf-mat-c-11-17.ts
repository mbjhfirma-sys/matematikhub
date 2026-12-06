import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-11-17 ("Grafisk bestemmelse af
 * halveringskonstanten", chapter "Eksponentielle funktioner") —
 * extracted from its real manuscript (tools/data/hf-matematik-c-287.json,
 * videoId === catalogueCode). reviewStatus "ai_extracted": no independent
 * human educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring. Mirror of
 * HF-MAT-C-11-14's own graphical-reading device (state two already-read
 * (x,y) pairs in the prompt text, ask for the x-difference) — see that
 * lesson's own doc comment for why no new graph-reading widget is built.
 */
const context_hf_mat_c_11_17: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-11-17",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne bestemme halveringskonstanten ved at vælge en funktionsværdi på grafen, finde den halve funktionsværdi og beregne afstanden mellem de tilhørende x-værdier.",
  definitions: ["T½ = x2 - x1, når funktionsværdien ved x2 er netop halvdelen af funktionsværdien ved x1"],
  conceptsIntroduced: [
    "man skal først sikre sig, at den anden funktionsværdi reelt er HALVDELEN af den første, før man bruger de to tilhørende x-værdier",
    "en typisk fejl er at trække de to y-værdier fra hinanden (det giver en mængde, ikke en tid/afstand) i stedet for x-værdierne",
    "halveringskonstanten afhænger ikke af, hvilke to niveauer (så længe det ene er halvdelen af det andet) man vælger at bruge — kun at begge er synlige i det viste grafvindue",
  ],
  formulasTaught: ["T½ = x2 - x1 (når y2 = 0,5·y1)"],
  notationTaught: ["T₁ᵤ₂"],
  calculationMethodsTaught: ["aflæse x-koordinaten ved en valgt funktionsværdi, aflæse x-koordinaten ved den halve funktionsværdi, og beregne forskellen mellem de to x-koordinater"],
  workedExamples: [
    "160 g aflæst ved x=3 døgn; 80 g (halvdelen) aflæst ved x=6 døgn: T½=6-3=3 døgn",
    "kontrol fra begyndelsesværdien: 320 g ved x=0, 160 g ved x=3: forskellen er igen 3 døgn",
    "hvis grafen kun vises fra døgn 4 til 10, kan man bruge 80 og 40 g (ved 6 og 9 døgn) i stedet — stadig 3 døgn",
  ],
  prerequisiteConcepts: ["hvad en halveringskonstant er (HF-MAT-C-11-16)"],
  excludedConcepts: ["beregning af T½ via logaritmeformlen uden en graf — HF-MAT-C-11-18"],
  expectedAbilities: ["bestemme halveringskonstanten ved at finde x-koordinaterne for en funktionsværdi og dens halve, og beregne forskellen mellem dem"],
  compatibleFamilyIds: ["exponential-function.halving-constant.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_11_17);

export default context_hf_mat_c_11_17;
