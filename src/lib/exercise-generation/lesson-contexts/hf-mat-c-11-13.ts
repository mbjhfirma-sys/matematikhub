import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-11-13 ("Hvad er en
 * fordoblingskonstant?", chapter "Eksponentielle funktioner") —
 * extracted from its real manuscript (tools/data/hf-matematik-c-287.json,
 * videoId === catalogueCode). reviewStatus "ai_extracted": no independent
 * human educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring. This is the
 * conceptual "what T2 means and why it's constant" lesson, distinct from
 * HF-MAT-C-11-14's graphical reading and HF-MAT-C-11-15's log-formula
 * computation — compatibleFamilyIds names a family that is not yet
 * built; may end up content-only (worked example + reasoning check, no
 * dynamic family), the same honest treatment HF-MAT-C-09-01/11-01/11-03
 * get, if HF-MAT-C-11-15's own family doesn't naturally extend to cover
 * this one's distinct conceptual ask.
 */
const context_hf_mat_c_11_13: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-11-13",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, at fordoblingskonstanten angiver den x-tilvækst, der skal til, før funktionsværdien fordobles. Eleven skal forstå, at fordoblingskonstanten er den samme uanset begyndelsespunktet på en voksende eksponentiel graf.",
  definitions: [
    "fordoblingskonstanten T2 er den faste afstand på x-aksen, der får en voksende eksponentiel funktionsværdi til at blive dobbelt så stor",
  ],
  conceptsIntroduced: [
    "T2 er en afstand på x-AKSEN (ikke et antal gram/kroner), selvom den findes ved at undersøge en ændring i funktionsværdien",
    "fordoblingskonstanten er den SAMME, uanset hvor på grafen man starter — det er det, der gør den til en KONSTANT, ikke kun tiden fra den allerførste værdi til det dobbelte",
    "ved en LINEÆR funktion er fordoblingstiden IKKE konstant (den bliver længere og længere) — det er en vigtig forskel fra eksponentiel vækst",
    "for at blive FIRE gange så stor skal man fordoble to gange, altså bruge 2·T2",
  ],
  formulasTaught: ["f(x+T2) = 2·f(x)"],
  notationTaught: ["T₂ (fordoblingskonstant)"],
  calculationMethodsTaught: ["genkende, at den tid/afstand det tager en voksende eksponentiel funktion at fordoble sig, er den samme overalt på grafen"],
  workedExamples: [
    "en mængde på 50 g fordobles hver 2. time: 50→100→200→400 g ved t=0,2,4,6 — afstanden mellem hver fordobling er altid 2 timer",
    "f(x)=50·(√2)^x: f(1)≈70,71 g, f(3)≈141,42 g — også her er mængden fordoblet (over 2 timer), selvom startpunktet ikke er et af de 'runde' tidspunkter",
    "for at blive 4 gange så stor skal man fordoble to gange, altså bruge 2·T2=4 timer",
  ],
  prerequisiteConcepts: ["voksende eksponentielle funktioner (HF-MAT-C-11-04)"],
  excludedConcepts: ["grafisk aflæsning af T2 — HF-MAT-C-11-14", "beregning af T2 via logaritmeformlen — HF-MAT-C-11-15"],
  expectedAbilities: ["forklare, hvad fordoblingskonstanten betyder, og hvorfor den er konstant uanset startpunktet på en voksende eksponentiel graf"],
  compatibleFamilyIds: ["exponential-function.doubling-constant.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_11_13);

export default context_hf_mat_c_11_13;
