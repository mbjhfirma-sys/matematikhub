import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-11-21 ("Sammenligning af lineær og
 * eksponentiel vækst", chapter "Eksponentielle funktioner") — extracted
 * from its real manuscript (tools/data/hf-matematik-c-287.json, videoId
 * === catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring. A conceptual
 * comparison lesson (constant absolute vs. constant relative change) —
 * compatibleFamilyIds names a family that is not yet built; may end up
 * content-only (worked example + reasoning check, no dynamic family,
 * same honest treatment as HF-MAT-C-09-01/11-01/11-13/11-16), since its
 * own distinguishing ability is EXPLAINING the qualitative difference
 * between two already-separately-tested function types, not computing a
 * genuinely new quantity.
 */
const context_hf_mat_c_11_21: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-11-21",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne forklare forskellen mellem konstant absolut vækst og konstant procentvis vækst. Eleven skal kunne sammenligne funktionstypernes forskrifter, grafer og værditabeller og forstå, hvordan deres udvikling kan adskille sig markant over tid.",
  definitions: [
    "konstant absolut vækst (lineær) betyder, at funktionsværdien ændres med det SAMME TAL for hver x-enhed",
    "konstant relativ vækst (eksponentiel) betyder, at funktionsværdien ændres med den SAMME PROCENT for hver x-enhed",
  ],
  conceptsIntroduced: [
    "fra samme startværdi kan en lineær og en eksponentiel model være ens i starten, men den eksponentielle model vokser hurtigere og hurtigere, mens den lineære vokser med samme trin hele tiden",
    "i en værditabel: er FORSKELLENE mellem funktionsværdierne (for lige store x-intervaller) konstante, passer data til lineær vækst; er FORHOLDENE mellem dem konstante, passer data til eksponentiel vækst",
    "det betyder ikke, at en eksponentiel model altid giver et større resultat end en lineær model på et givet tidspunkt — det afhænger af begyndelsesværdier, vækst og det konkrete tidspunkt man sammenligner ved",
  ],
  formulasTaught: ["f(x) = a·x + b (lineær)", "g(x) = b·a^x (eksponentiel)"],
  notationTaught: [],
  calculationMethodsTaught: [
    "opstille en lineær og en eksponentiel model fra samme startværdi og sammenligne deres udvikling i en værditabel",
    "undersøge, om differencerne eller forholdene mellem funktionsværdierne er konstante, for at afgøre hvilken vækstmodel data passer til",
  ],
  workedExamples: [
    "to opsparinger på 1.000 kr.: f(x)=100x+1.000 (lineær, +100 kr./år) og g(x)=1.000·1,1^x (eksponentiel, +10 %/år)",
    "efter 1 år: begge giver 1.100 kr. Efter 2 år: 1.200 kr. (lineær) mod 1.210 kr. (eksponentiel). Efter 10 år: 2.000 kr. mod ≈2.593,74 kr.",
    "tilvæksterne for den lineære model er altid 100 kr.; for den eksponentielle model er de 100, så 110, så 121 kr. — stigende, selvom procenten (10 %) er konstant",
  ],
  prerequisiteConcepts: ["lineære funktioner (kapitel 10)", "hvad en eksponentiel funktion er (HF-MAT-C-11-01)"],
  excludedConcepts: [],
  expectedAbilities: [
    "forklare forskellen mellem konstant absolut vækst og konstant relativ vækst",
    "afgøre, ud fra en værditabel, om data bedst beskrives med en lineær eller en eksponentiel model, ved at undersøge differencer og forhold",
  ],
  compatibleFamilyIds: ["exponential-function.model-from-context.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_11_21);

export default context_hf_mat_c_11_21;
