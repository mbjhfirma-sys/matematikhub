import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-11-12 ("Eksponentiel vækst over
 * flere enheder", chapter "Eksponentielle funktioner") — extracted from
 * its real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names a family that is not yet built — the formula
 * R=a^Δx-1 is mathematically IDENTICAL to
 * `interest-rate.convert-periods.v1`'s own R=(1+r)^n-1 (since a=1+r),
 * but that family's prompt is hardwired to a "månedlig/årlig rente"
 * framing; this lesson generalizes the same idea to an arbitrary x-unit
 * interval with no money required. New family, same proven method.
 */
const context_hf_mat_c_11_12: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-11-12",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne beregne den procentvise ændring over et længere interval ved hjælp af R=a^Δx-1. Eleven skal forstå, at væksten over eksempelvis 10 enheder ikke nødvendigvis er 10 gange den enkelte vækstrate pr. enhed.",
  definitions: ["den samlede vækstrate R over Δx x-enheder med en konstant fremskrivningsfaktor a pr. enhed findes som R = a^Δx - 1"],
  conceptsIntroduced: [
    "en vækst på 5 % pr. enhed giver IKKE 50 % samlet vækst over 10 enheder — fordi hver enheds vækst også selv vokser videre i de følgende enheder (rentes-rente-effekten)",
    "den samlede faktor over Δx enheder er a opløftet i Δx; man trækker 1 fra for at få selve væksten (raten), fordi faktoren også indeholder den oprindelige værdi",
    "metoden virker uanset hvilket tidspunkt perioden starter ved, så længe Δx (antallet af enheder) er det samme",
    "ved fald (0<a<1) bliver R negativ, og den numeriske størrelse af det samlede fald er MINDRE end simpelt antal-gange-rate ville give (fx 10 % fald/år i 3 år giver 27,1 % samlet fald, ikke 30 %)",
  ],
  formulasTaught: ["R = a^Δx - 1"],
  notationTaught: ["Δx (delta x)", "R (samlet vækstrate)"],
  calculationMethodsTaught: ["opløfte fremskrivningsfaktoren a i antallet af x-enheder Δx, og trække 1 fra for at finde den samlede vækstrate R over hele perioden"],
  workedExamples: [
    "1.000 kr. med 5 %/år i 10 år: a=1,05, R=1,05^10-1≈0,6289≈62,89 % — ikke 50 %",
    "kontrol: 1.000·1,05^10≈1.628,89 kr., ændring≈628,89 kr., 628,89/1.000≈62,89 %",
    "et fald på 10 %/år i 3 år: a=0,9, R=0,9³-1=0,729-1=-0,271, altså et samlet fald på 27,1 %, ikke 30 %",
  ],
  prerequisiteConcepts: ["fremskrivningsfaktoren a (HF-MAT-C-11-02)", "beregning af funktionsværdier (HF-MAT-C-11-06)"],
  excludedConcepts: [],
  expectedAbilities: ["beregne den samlede procentvise ændring R over et givet antal x-enheder Δx, ved at bruge R=a^Δx-1"],
  compatibleFamilyIds: ["exponential-function.growth-over-interval.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_11_12);

export default context_hf_mat_c_11_12;
