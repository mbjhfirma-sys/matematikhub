import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-11-01 ("Hvad er en eksponentiel
 * funktion?", chapter "Eksponentielle funktioner") — extracted from its
 * real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names a family that is not yet built — intended to
 * be satisfied by extending `exponential-function.model-from-context.v1`
 * (built for HF-MAT-C-11-20), the same reuse-via-extension pattern
 * `formula-model.from-text.v1` already uses for HF-MAT-C-10-01, if this
 * lesson's own comparison framing (lineær vs. eksponentiel, not just
 * "construct the model") turns out to fit; otherwise this stays a
 * content-only lesson (worked example + reasoning check, no dynamic
 * family), the same honest treatment HF-MAT-C-09-01 already gets for the
 * same structural reason (a concept-introduction lesson, not a
 * numeric-drill one) — confirm which when that family is actually built.
 */
const context_hf_mat_c_11_01: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-11-01",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå, at en eksponentiel funktion beskriver en sammenhæng med en konstant procentvis ændring pr. x-enhed. Eleven skal kende den generelle forskrift f(x)=b·a^x og forstå forskellen mellem eksponentiel vækst og almindelig lineær vækst.",
  definitions: [
    "en eksponentiel funktion har forskriften f(x)=b·a^x, hvor b og a er positive konstanter",
    "b kaldes begyndelsesværdien, a kaldes fremskrivningsfaktoren",
  ],
  conceptsIntroduced: [
    "ved lineær vækst lægges det SAMME BELØB til for hver x-enhed; ved eksponentiel vækst ganges med den SAMME FAKTOR for hver x-enhed",
    "eksponentiel vækst giver voksende absolutte tilvækster (i kroner/enheder), selvom procentsatsen pr. enhed er konstant — fordi faktoren hver gang virker på et allerede større beløb",
    "en eksponentiel funktion kan også være aftagende (fremskrivningsfaktor mellem 0 og 1, fx 0,8 for et fald på 20 %)",
  ],
  formulasTaught: ["f(x) = b·a^x"],
  notationTaught: ["b (begyndelsesværdi)", "a (fremskrivningsfaktor)", "eksponentiel funktion"],
  calculationMethodsTaught: [
    "sammenligne udviklingen af en lineær model og en eksponentiel model fra samme startværdi for at se forskellen i vækstmønster",
    "omregne en procentvis ændring til en fremskrivningsfaktor (100 % + ændringen, som decimaltal)",
  ],
  workedExamples: [
    "100 kr. med lineær vækst (+20 kr./år): 100, 120, 140, 160 — konstant tilvækst på 20 kr. hvert år",
    "100 kr. med eksponentiel vækst (+20 %/år): 100, 120, 144, 172,8 — tilvæksten vokser (20, 24, 28,8 kr.), men PROCENTEN (20 %) er konstant hele tiden",
    "f(x)=100·1,2^x for den voksende model; et fald ville i stedet bruge faktoren 0,8",
  ],
  prerequisiteConcepts: ["procentregning og fremskrivningsfaktoren F=1+r (kapitel 7)", "lineære funktioner (kapitel 10)"],
  excludedConcepts: [
    "aflæsning/beregning/fortolkning af a eller b isoleret — HF-MAT-C-11-02/11-03",
    "klassificering som voksende/aftagende/konstant ud fra a — HF-MAT-C-11-04",
  ],
  expectedAbilities: [
    "forklare forskellen mellem lineær og eksponentiel vækst ud fra en konkret sammenligning af to modeller med samme startværdi",
    "genkende den generelle forskrift f(x)=b·a^x og identificere, hvilket tal er begyndelsesværdien og hvilket er fremskrivningsfaktoren",
  ],
  compatibleFamilyIds: ["exponential-function.model-from-context.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_11_01);

export default context_hf_mat_c_11_01;
