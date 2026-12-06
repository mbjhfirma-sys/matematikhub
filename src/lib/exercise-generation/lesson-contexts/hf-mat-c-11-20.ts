import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-11-20 ("Opstilling af
 * eksponentielle modeller", chapter "Eksponentielle funktioner") —
 * extracted from its real manuscript (tools/data/hf-matematik-c-287.json,
 * videoId === catalogueCode). reviewStatus "ai_extracted": no independent
 * human educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names a family that is not yet built — the
 * multiplicative-model analogue of `formula-model.from-text.v1`
 * (HF-MAT-C-06-06, extended to HF-MAT-C-10-01), but that family's own
 * templates are strictly ADDITIVE (start ± rate·x); this lesson's own
 * ability is MULTIPLICATIVE (start · factor^x), a genuinely different
 * answer shape, so it needs its own family rather than a third template
 * bolted onto an additive-only one.
 */
const context_hf_mat_c_11_20: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-11-20",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne opstille en eksponentiel model ud fra en begyndelsesværdi og en kendt procentvis ændring. Eleven skal kunne definere x og f(x), bestemme a og b og formulere en forskrift, der beskriver eksempelvis befolkningsvækst eller værditab.",
  definitions: [],
  conceptsIntroduced: [
    "man skal først definere, hvad x og f(x) betyder i den konkrete situation (med enheder), før man finder a og b",
    "begyndelsesværdien b er den oplyste værdi ved x=0 (fx indbyggertallet i udgangsåret)",
    "fremskrivningsfaktoren a findes ved at omregne den oplyste procentvise ændring: a=1+r for vækst, a=1-p for fald (p som decimaltal)",
    "modellen bygger på en antagelse om en FAST procentvis ændring — i virkeligheden kan udviklingen ændre sig, så man skal være opmærksom på, hvor længe modellen er rimelig at bruge",
  ],
  formulasTaught: ["f(x) = b·a^x"],
  notationTaught: [],
  calculationMethodsTaught: [
    "identificere begyndelsesværdien b og den procentvise ændring fra en tekstbeskrivelse, omregne ændringen til fremskrivningsfaktoren a, og opstille forskriften f(x)=b·a^x",
    "bruge modellen til at beregne en funktionsværdi for et givet x, efter at have omregnet fra en kalenderangivelse (fx et årstal) til den rigtige x-værdi",
  ],
  workedExamples: [
    "en by med 25.000 indbyggere i 2024, der vokser 3 %/år: x=antal år efter 2024, f(x)=25.000·1,03^x; indbyggertal i 2030 (x=6): f(6)=25.000·1,03⁶≈29.851",
    "en cykel til 6.000 kr., der mister 12 % af værdien pr. år: g(x)=6.000·0,88^x, hvor x er antal år efter købet",
  ],
  prerequisiteConcepts: ["hvad en eksponentiel funktion er (HF-MAT-C-11-01)", "fremskrivningsfaktoren a (HF-MAT-C-11-02)"],
  excludedConcepts: ["sammenligning af to konkurrerende modeller — HF-MAT-C-11-21"],
  expectedAbilities: ["opstille en eksponentiel model f(x)=b·a^x ud fra en tekstbeskrevet praktisk situation med en begyndelsesværdi og en procentvis ændring, og bruge modellen til at beregne en funktionsværdi"],
  compatibleFamilyIds: ["exponential-function.model-from-context.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_11_20);

export default context_hf_mat_c_11_20;
