import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-13-12 ("Prognoser og
 * fremskrivninger", chapter "Regression og matematisk modellering") —
 * extracted from its real manuscript (tools/data/hf-matematik-c-287.json,
 * videoId === catalogueCode). reviewStatus "ai_extracted": no
 * independent human educator review has happened yet — do not change
 * this to "human_reviewed" without that review actually occurring.
 * Mathematically identical to `exponential-function.evaluate.v1`
 * (forward) and `logarithm.solve-exponential-equation.v1`'s own
 * "with-b" template (inverse) — but NOT reused by extension, because
 * both of those families' own prompt text is hardwired to a money
 * framing ("kr.", via `formatKr`), while this lesson's own manuscript
 * uses a unit-free "medlemmer" (members) framing throughout; the same
 * "same proven computation, different vocabulary — new family"
 * reasoning `exponential-function.evaluate.v1`'s OWN doc comment already
 * used to justify not reusing the chapter-8 interest families.
 * compatibleFamilyIds names a family that is not yet built
 * (`regression.forecast.v1`).
 */
const context_hf_mat_c_13_12: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-13-12",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne anvende en matematisk model til at forudsige fremtidige værdier. Eleven skal både kunne beregne en fremtidig funktionsværdi og bestemme, hvornår modellen når en bestemt grænse.",
  definitions: ["en prognose er et skøn over en fremtidig udvikling baseret på en model — IKKE et løfte om, at den fremtidige værdi faktisk bliver nøjagtig dette tal"],
  conceptsIntroduced: [
    "når tidspunktet er kendt, indsættes det direkte i modellen: f(x)=b·a^x",
    "når en MÅLVÆRDI er kendt i stedet, opstilles og løses en ligning: b·a^x=c, ved at isolere potensen (dividere med b) og derefter bruge logaritmer",
    "hvis en grænse kun kan opgøres ved hele tidsenheder (fx hele år), skal man finde det FØRSTE hele tidspunkt, hvor modellen når mindst målværdien — ikke blot afrunde det kontinuerte svar",
    "begge typer svar bygger på den samme antagelse: at den procentvise ændring fortsætter uændret fremover",
  ],
  formulasTaught: ["f(x) = b·a^x", "b·a^x = c ⇔ x = log(c/b)/log(a)"],
  notationTaught: ["prognose"],
  calculationMethodsTaught: ["indsætte en kendt x-værdi i en eksponentiel model for at forudsige en fremtidig værdi", "opstille og løse en eksponentialligning for at bestemme, hvornår modellen når en kendt målværdi"],
  workedExamples: [
    "forening med 200 medlemmer, vokser 5 %/år: f(x)=200·1,05^x; efter 5 år ≈255 medlemmer",
    "hvornår når antallet 300? 200·1,05^x=300 ⟺ 1,05^x=1,5 ⟺ x=log(1,5)/log(1,05)≈8,31 år",
    "ved kun hele års-opgørelser: efter 8 år ≈295,49 (ikke nok), efter 9 år ≈310,27 (nok) — det relevante svar er derfor 9 hele år",
  ],
  prerequisiteConcepts: ["eksponentielle funktioner (kapitel 11)", "logaritmer og eksponentialligninger (kapitel 12)"],
  excludedConcepts: ["kritisk vurdering af, HVOR LANGT modellen kan bruges med rimelighed — HF-MAT-C-13-13"],
  expectedAbilities: ["beregne en fremtidig funktionsværdi for en given eksponentiel model", "opstille og løse en ligning for at bestemme, hvornår modellen når en given målværdi, inklusive ved hele tidsenheder"],
  compatibleFamilyIds: ["regression.forecast.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_13_12);

export default context_hf_mat_c_13_12;
