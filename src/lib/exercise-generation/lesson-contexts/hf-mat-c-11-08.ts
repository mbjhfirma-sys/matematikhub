import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-11-08 ("Grafen for en eksponentiel
 * funktion", chapter "Eksponentielle funktioner") — extracted from its
 * real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names a family that is not yet built — reuses
 * `GeneratedPointPlacementExercise`'s own drag/nudge interaction (the
 * same widget `function-graph.construct.v1`, HF-MAT-C-09-07/10-11, and
 * `coordinate-system.plot-point.v1` already use), with a NEW family
 * computing an exponential (not linear) target point — the widget is
 * shared, the generation math is not, so this needs its own family
 * registration, not a `supportedLessonCodes` extension of either
 * existing family.
 */
const context_hf_mat_c_11_08: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-11-08",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne tegne og genkende grafen for en eksponentiel funktion. Eleven skal forstå, hvordan a og b påvirker grafens form, og hvorfor grafen ved positiv begyndelsesværdi nærmer sig x-aksen i den ene retning uden at ramme den.",
  definitions: ["grafen for en eksponentiel funktion med positiv b ligger altid over x-aksen og nærmer sig den asymptotisk i én retning, uden nogensinde at ramme den"],
  conceptsIntroduced: [
    "for en voksende funktion (a>1) nærmer grafen sig x-aksen mod venstre (negative x); for en aftagende funktion (0<a<1) nærmer den sig mod højre (positive x)",
    "grafen holder sig altid over x-aksen, fordi et positivt b ganget med en positiv potens a^x altid er positivt, uanset hvor stort eller lille x er",
    "punkter forbindes med en JÆVN KURVE, aldrig med rette linjestykker, fordi funktionen også har værdier mellem de hele x-værdier (fx x=0,5 giver en funktionsværdi, der ligger glat mellem de nærmeste hele punkter)",
    "b bestemmer, hvor grafen skærer y-aksen (startniveauet); a bestemmer, hvor hurtigt og i hvilken retning den udvikler sig derfra — ændrer man b, flyttes hele grafen lodret, men formen (væksten pr. x-enhed) er uændret",
  ],
  formulasTaught: ["f(x) = b·a^x"],
  notationTaught: [],
  calculationMethodsTaught: [
    "beregne f(x) for udvalgte x-værdier (inklusive negative) ved at gange eller dividere med a fra et kendt punkt, og placere punkterne som grundlag for grafen",
  ],
  workedExamples: [
    "f(x)=2·2^x: (0,2),(1,4),(2,8),(3,16) — hver værdi dobbelt så stor som den foregående",
    "samme funktion til venstre for y-aksen: f(-1)=2/2=1, f(-2)=1/2=0,5 — grafen nærmer sig x-aksen mod venstre uden at ramme den",
    "ændres fremskrivningsfaktoren fra 2 til 0,5 (samme b=2): grafen bliver aftagende i stedet, og nærmer sig x-aksen mod HØJRE",
  ],
  prerequisiteConcepts: ["beregning af funktionsværdier (HF-MAT-C-11-06)", "eksponentielle værditabeller (HF-MAT-C-11-07)"],
  excludedConcepts: ["aflæsning af funktionsværdier fra en allerede tegnet graf — fremtidig lektion"],
  expectedAbilities: ["beregne og placere et punkt på grafen for en given eksponentiel forskrift, inklusive for negative x-værdier, ved at gange/dividere med fremskrivningsfaktoren"],
  compatibleFamilyIds: ["exponential-function.graph-construct.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_11_08);

export default context_hf_mat_c_11_08;
