import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-11-02 ("Fremskrivningsfaktoren a",
 * chapter "Eksponentielle funktioner") — extracted from its real
 * manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names a family that is not yet built. Investigated
 * reuse first: `percentage-rate.growth-factor.v1` (HF-MAT-C-07-06)
 * computes the IDENTICAL formula (F=1+r / r=F-1) but its own prompt text
 * is hardwired to the letter "F" and a generic "en størrelse ændres
 * med..." framing — this chapter's own manuscript always calls the same
 * concept "a" and frames it via a concrete growing/shrinking quantity
 * (a liquid, not a bare "størrelse"), so reusing that family's prompt
 * verbatim would show students the wrong letter for what their own
 * lesson just taught. A new family reusing the SAME one-line formula
 * with "a" notation is therefore the right call, not a logic duplication
 * of anything nontrivial.
 */
const context_hf_mat_c_11_02: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-11-02",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå, at a angiver den faktor, som funktionsværdien multipliceres med, når x øges med én. Eleven skal kunne forklare, hvad eksempelvis a=1,08 og a=0,92 betyder for udviklingen.",
  definitions: [
    "fremskrivningsfaktoren a er det tal, man ganger den aktuelle funktionsværdi med, hver gang x øges med én",
  ],
  conceptsIntroduced: [
    "a>1 betyder vækst — funktionsværdien bliver større for hver x-enhed (fx a=1,08 er en vækst på 8 %)",
    "0<a<1 betyder fald — funktionsværdien bliver mindre for hver x-enhed (fx a=0,92 er et fald på 8 %)",
    "en typisk fejltolkning: a=1,3 betyder IKKE en vækst på 130 % — det er selve STIGNINGEN, der er 30 %, fordi den første hele enhed i faktoren repræsenterer det, man allerede havde",
    "på samme måde betyder a=0,7 et fald på 30 % (man beholder 70 %), ikke et fald på 70 % læst direkte",
  ],
  formulasTaught: ["a = 1 + r", "r = a - 1"],
  notationTaught: ["a (fremskrivningsfaktor)"],
  calculationMethodsTaught: [
    "omregne en procentvis ændring til fremskrivningsfaktoren a ved at lægge 1 til (positiv ændring) eller trække fra (negativ ændring)",
    "omregne en kendt fremskrivningsfaktor til den bagvedliggende procentvise ændring ved at trække 1 fra og gange med 100",
  ],
  workedExamples: [
    "en mængde vokser 8 %/time: a=1+0,08=1,08",
    "en mængde falder 8 %/time: a=1-0,08=0,92",
    "a=1,3 betyder en vækst på 30 % (ikke 130 %), fordi r=a-1=0,3",
    "a=0,7 betyder et fald på 30 % (man beholder 70 %)",
  ],
  prerequisiteConcepts: ["fremskrivningsfaktoren F=1+r (HF-MAT-C-07-06)", "hvad en eksponentiel funktion er (HF-MAT-C-11-01)"],
  excludedConcepts: [
    "beregning af a ud fra to punkter på en graf — HF-MAT-C-11-09",
    "klassificering som voksende/aftagende alene (uden at skulle omregne til/fra procent) — HF-MAT-C-11-04",
  ],
  expectedAbilities: [
    "omregne en procentvis vækst eller fald til den tilhørende fremskrivningsfaktor a",
    "omregne en given fremskrivningsfaktor til den procentvise ændring den repræsenterer, uden at fejllæse a direkte som procent",
  ],
  compatibleFamilyIds: ["exponential-function.growth-factor.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_11_02);

export default context_hf_mat_c_11_02;
