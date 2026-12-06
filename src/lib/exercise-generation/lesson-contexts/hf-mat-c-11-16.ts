import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-11-16 ("Hvad er en
 * halveringskonstant?", chapter "Eksponentielle funktioner") —
 * extracted from its real manuscript (tools/data/hf-matematik-c-287.json,
 * videoId === catalogueCode). reviewStatus "ai_extracted": no independent
 * human educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring. The mirror
 * image of HF-MAT-C-11-13 (doubling), for a decaying (0<a<1) function —
 * compatibleFamilyIds names a family that is not yet built; may end up
 * content-only, same reasoning as HF-MAT-C-11-13's own doc comment.
 */
const context_hf_mat_c_11_16: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-11-16",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, at halveringskonstanten angiver den x-tilvækst, der skal til, før funktionsværdien halveres. Eleven skal kunne genkende gentagne halveringer i en graf eller en tabel.",
  definitions: ["halveringskonstanten T½ er den faste afstand på x-aksen, der gør en aftagende eksponentiel funktionsværdi halvt så stor"],
  conceptsIntroduced: [
    "halveringskonstanten er den samme, uanset hvor på grafen man starter — ligesom fordoblingskonstanten for en voksende funktion",
    "grafen falder stejlt i starten (store mængder) og fladere senere (mindre mængder), men den VANDRETTE afstand mellem halveringerne er uændret",
    "efter to halveringer er en FJERDEDEL tilbage (ikke nul) — ved eksponentielt fald når mængden aldrig helt ned på nul efter et endeligt antal halveringer",
    "for at komme ned på en OTTENDEDEL skal man halvere tre gange, altså bruge 3·T½",
  ],
  formulasTaught: ["f(x+T½) = 0,5·f(x)"],
  notationTaught: ["T₁ᵤ₂ (halveringskonstant)"],
  calculationMethodsTaught: ["genkende, at den tid/afstand det tager en aftagende eksponentiel funktion at halveres, er den samme overalt på grafen"],
  workedExamples: [
    "160 mg halveres hver 4. time: 160→80→40→20 mg ved t=0,4,8,12 — afstanden mellem hver halvering er altid 4 timer",
    "starter man i stedet ved 60 mg, tager det stadig 4 timer at komme ned på 30 mg",
    "for at komme ned på en ottendedel (fra 160 til 20 mg) skal man halvere tre gange: 3·4=12 timer",
  ],
  prerequisiteConcepts: ["aftagende eksponentielle funktioner (HF-MAT-C-11-04)"],
  excludedConcepts: ["grafisk aflæsning af T½ — HF-MAT-C-11-17", "beregning af T½ via logaritmeformlen — HF-MAT-C-11-18"],
  expectedAbilities: ["forklare, hvad halveringskonstanten betyder, og hvorfor den er konstant uanset startpunktet på en aftagende eksponentiel graf"],
  compatibleFamilyIds: ["exponential-function.halving-constant.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_11_16);

export default context_hf_mat_c_11_16;
