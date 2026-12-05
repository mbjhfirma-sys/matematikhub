import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-10-01 ("Hvad er en lineær funktion?",
 * chapter "Lineære funktioner") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet — do not change this to "human_reviewed" without that
 * review actually occurring. compatibleFamilyIds points at
 * `formula-model.from-text.v1` (HF-MAT-C-06-06), extended this session
 * with a "taxa" template to cover this lesson's own ability directly
 * (its existing "tank" template already matches this lesson's own
 * second worked example) rather than building a near-duplicate family —
 * see that family's own doc comment. The original placeholder name
 * ("linear-function.define-from-context.v1") was never built and is not
 * used anywhere.
 */
const context_hf_mat_c_10_01: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-10-01",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå, at en lineær funktion har forskriften f(x)=ax+b. Eleven skal forstå, hvorfor grafen er en ret linje, og hvorfor funktionen ændrer sig med det samme beløb, hver gang x øges med én.",
  definitions: [
    "en lineær funktion har forskriften f(x)=ax+b, hvor a og b er konstante tal",
    "a kaldes hældningskoefficienten — ændringen i funktionsværdien, når x øges med én",
    "b kaldes begyndelsesværdien — funktionsværdien ved x=0",
  ],
  conceptsIntroduced: [
    "funktionsværdien ændrer sig med det SAMME beløb, hver gang x øges med én — det er netop det, der gør grafen til en ret linje",
    "en lineær funktion kan beskrive en praktisk situation med en startværdi (b) og en fast ændring pr. enhed (a), fx en taxapris med startpris og kilometerpris",
    "a kan være negativ — funktionen falder i stedet for at stige, men grafen er stadig en ret linje",
  ],
  formulasTaught: ["f(x) = ax+b"],
  notationTaught: ["f(x)", "a", "b", "lineær funktion"],
  calculationMethodsTaught: [
    "opstille en værditabel for en given forskrift og bekræfte, at ændringen mellem på hinanden følgende funktionsværdier altid er den samme (lig med a)",
    "indsætte en konkret x-værdi i forskriften f(x)=ax+b for at finde den tilhørende funktionsværdi",
  ],
  workedExamples: [
    "taxapris: f(x)=12x+40 (startpris 40 kr., 12 kr./km) — f(0)=40, f(1)=52, f(2)=64, f(3)=76; forskellen er 12 hver gang",
    "en faldende model: en tank med 40 liter vand, der tappes med 3 liter/minut, giver f(x)=40-3x indtil tanken er tom",
    "taxaprisen ved 5 km: f(5)=12·5+40=100 kr.",
  ],
  prerequisiteConcepts: [],
  excludedConcepts: [
    "aflæsning/beregning af hældningskoefficienten a isoleret — HF-MAT-C-10-02",
    "aflæsning/beregning af begyndelsesværdien b isoleret — HF-MAT-C-10-03",
    "klassificering som voksende/aftagende/konstant ud fra fortegnet på a — HF-MAT-C-10-04",
  ],
  expectedAbilities: [
    "ud fra en tekstbeskrivelse med en startværdi og en fast ændring pr. enhed opstille den lineære forskrift f(x)=ax+b og beregne en konkret funktionsværdi",
  ],
  compatibleFamilyIds: ["formula-model.from-text.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_10_01);

export default context_hf_mat_c_10_01;
