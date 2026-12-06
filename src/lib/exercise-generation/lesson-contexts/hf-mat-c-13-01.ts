import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-13-01 ("Hvad er en matematisk
 * model?", chapter "Regression og matematisk modellering") — extracted
 * from its real manuscript (tools/data/hf-matematik-c-287.json, videoId
 * === catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring. This
 * lesson's own worked ability (evaluate f(x)=rate·x+startFee at a given
 * x, identify which of the two is the "parameter" to change) is
 * mathematically identical to `linear-function.model-from-context.v1`'s
 * own established forward/inverse ask (HF-MAT-C-10-17's taxatur
 * example) — reused by extension (appended to that family's own
 * `supportedLessonCodes`), not duplicated, the same "a different
 * manuscript STORY, same gradable shape" pattern `exponential-function.
 * model-from-context.v1` already established across its own 4 lesson
 * codes.
 */
const context_hf_mat_c_13_01: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-13-01",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå, at en matematisk model er en forenklet matematisk beskrivelse af en sammenhæng i virkeligheden. Eleven skal kunne identificere modellens variable, parametre og antagelser og forstå forskellen mellem en model og den virkelighed, den beskriver.",
  definitions: [
    "en matematisk model er en forenklet matematisk beskrivelse af en sammenhæng i virkeligheden",
    "en variabel er en størrelse, der kan ændre sig (her x, antal timer)",
    "en parameter er en størrelse, modellen holder fast, mens variablen varierer (her startprisen og timeprisen)",
  ],
  conceptsIntroduced: [
    "en cykeludlejning med startpris 40 kr. og 15 kr./time giver modellen f(x)=15x+40, hvor x er antal timer og f(x) den samlede pris",
    "at ÆNDRE x (fx fra 3 til 4 timer) er en ny BEREGNING med samme model; at ændre 15 eller 40 er at ændre modellen SELV (en ny parameter)",
    "modellen er IKKE virkeligheden — den bygger på antagelser (fx at timeprisen er konstant, og at der ikke kommer ekstra gebyrer), som kan holde op med at gælde (fx ved en rabat efter 6 timer)",
    "man kan matematisk indsætte et negativt tal for x, selvom en negativ udlejningstid ikke giver mening i virkeligheden — modellens gyldighedsområde er snævrere end dens rene matematik",
  ],
  formulasTaught: ["f(x) = rate·x + startpris"],
  notationTaught: ["variabel", "parameter"],
  calculationMethodsTaught: ["indsætte en given x-værdi i en lineær model og beregne resultatet", "skelne mellem at ændre variablen x og at ændre en af modellens parametre"],
  workedExamples: [
    "cykeludlejning: f(x)=15x+40; f(1)=55, f(2)=70, f(4)=100",
    "en leje på 3 timer: f(3)=15·3+40=85 kr. — det er x, der ændres til 3, ikke de to parametre",
    "hæver udlejeren startprisen, ændres parameteren 40 — hele grafens placering flytter sig",
  ],
  prerequisiteConcepts: ["lineære funktioner (kapitel 10)"],
  excludedConcepts: ["dataindsamling og punktplot — HF-MAT-C-13-02", "regression (at FINDE en models parametre fra data) — HF-MAT-C-13-03/04"],
  expectedAbilities: ["beregne en funktionsværdi for en lineær model opstillet fra en tekst", "identificere, hvilken parameter der skal ændres for at ændre modellen selv, modsat at indsætte en ny x-værdi"],
  compatibleFamilyIds: ["linear-function.model-from-context.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_13_01);

export default context_hf_mat_c_13_01;
