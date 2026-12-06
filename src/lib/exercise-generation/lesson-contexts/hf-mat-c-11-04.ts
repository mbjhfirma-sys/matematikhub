import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-11-04 ("Voksende og aftagende
 * eksponentielle funktioner", chapter "Eksponentielle funktioner") —
 * extracted from its real manuscript (tools/data/hf-matematik-c-287.json,
 * videoId === catalogueCode). reviewStatus "ai_extracted": no independent
 * human educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names a family that is not yet built — directly
 * parallel to `linear-function.classify-monotonicity.v1` (HF-MAT-C-10-04,
 * same `CategoricalField` pattern), but for a>1/0<a<1/a=1 instead of the
 * sign of a linear a.
 */
const context_hf_mat_c_11_04: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-11-04",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne afgøre, om en eksponentiel funktion med positiv begyndelsesværdi er voksende eller aftagende. Eleven skal forstå betydningen af a>1, 0<a<1 og grænsetilfældet a=1. Eleven skal kunne genkende de forskellige grafiske forløb.",
  definitions: [
    "en eksponentiel funktion med positiv b er voksende, hvis a>1 — funktionsværdien stiger, når x stiger",
    "en eksponentiel funktion med positiv b er aftagende, hvis 0<a<1 — funktionsværdien falder, når x stiger",
    "en eksponentiel funktion er konstant, hvis a=1 — a opløftet i et hvilket som helst x er altid 1, så funktionsværdien er altid lig med b",
  ],
  conceptsIntroduced: [
    "det er STØRRELSEN af a i forhold til 1, der afgør, om funktionen vokser eller aftager — ikke størrelsen af b",
    "a=1 er grænsetilfældet: hverken vækst eller fald, en konstant funktion",
    "ændrer man kun b (fx fra 100 til 300), ændres startniveauet, men ikke om funktionen er voksende, aftagende eller konstant — det er stadig a, der bestemmer retningen",
    "a=0,97 er aftagende (et fald på 3 % pr. enhed), selvom a er tæt på 1 og større end 0",
  ],
  formulasTaught: ["f(x) = b·a^x"],
  notationTaught: ["voksende", "aftagende", "konstant"],
  calculationMethodsTaught: ["aflæse størrelsen af a i forhold til 1 og afgøre, om en eksponentiel funktion (med positiv b) er voksende (a>1), aftagende (0<a<1) eller konstant (a=1)"],
  workedExamples: [
    "f(x)=100·1,25^x: a=1,25>1, funktionen er voksende (100, 125, 156,25 for x=0,1,2)",
    "g(x)=100·0,8^x: a=0,8 (mellem 0 og 1), funktionen er aftagende (100, 80, 64 for x=0,1,2)",
    "h(x)=100·1^x=100 (konstant uanset x) — grænsetilfældet a=1",
    "500·0,97^x er aftagende: a=0,97 er mindre end 1, selvom det er tæt på 1 (et fald på 3 % pr. x-enhed)",
  ],
  prerequisiteConcepts: ["fremskrivningsfaktoren a (HF-MAT-C-11-02)"],
  excludedConcepts: ["beregning af selve værdien af a eller b — HF-MAT-C-11-02/11-03/11-09/11-10"],
  expectedAbilities: ["afgøre, om en given eksponentiel forskrift f(x)=b·a^x (med positiv b) er voksende, aftagende eller konstant, ud fra størrelsen af a i forhold til 1"],
  compatibleFamilyIds: ["exponential-function.classify-monotonicity.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_11_04);

export default context_hf_mat_c_11_04;
