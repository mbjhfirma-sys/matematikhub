import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-13-04 ("Lineær regression",
 * chapter "Regression og matematisk modellering") — extracted from its
 * real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names a family that is not yet built
 * (`regression.linear-fit.v1`) — the first family in this codebase to
 * need genuine least-squares regression (no existing family performs
 * curve-fitting from a dataset); `src/lib/math/regression.ts`'s own
 * `linearRegression` was built and verified against this exact lesson's
 * own manuscript numbers (a=6,b=30 for the library data) before this
 * context was written.
 */
const context_hf_mat_c_13_04: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-13-04",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne gennemføre lineær regression på et datasæt ved hjælp af et digitalt værktøj. Eleven skal kunne bestemme a og b i modellen f(x)=ax+b, tegne regressionslinjen sammen med data og fortolke modellens parametre.",
  definitions: ["lineær regression tilpasser en model f(x)=ax+b til et datasæt, ved at finde den linje der minimerer summen af kvadrerede afvigelser"],
  conceptsIntroduced: [
    "de to lister (x-værdier og y-værdier) skal have deres værdier i SAMME indbyrdes rækkefølge — bytter man om på kun én liste, ødelægger man de sammenhørende par og får en forkert model",
    "a er hældningskoefficienten: modellens KONSTANTE stigning pr. x-enhed — det er IKKE nødvendigvis den samme som nogen af de faktiske observerede ændringer",
    "b er begyndelsesværdien (modellens værdi ved x=0) — den behøver ikke være lig med den FØRSTE observerede værdi",
    "modellen kan bruges til at beregne en værdi for et x, der ligger uden for de observerede x-værdier (en fremskrivning) — det er et modelresultat, ikke en ny observation",
  ],
  formulasTaught: ["f(x) = a·x + b"],
  notationTaught: [],
  calculationMethodsTaught: ["gennemføre lineær regression på et datasæt (digitalt) for at finde a og b", "bruge den fundne forskrift til at beregne en funktionsværdi"],
  workedExamples: [
    "bibliotek, uger 0-3: 31,35,41,49 besøgende → regression giver a=6, b=30, altså f(x)=6x+30",
    "fortolkning: a=6 betyder 6 flere besøgende pr. uge IFØLGE MODELLEN (ikke nødvendigvis hver faktisk uges ændring); b=30 er modellens begyndelsesværdi (ikke den første måling, 31)",
    "f(2)=6·2+30=42 (observeret var 41 — tæt på, ikke identisk); f(4)=6·4+30=54 (en fremskrivning, ingen måling findes endnu for uge 4)",
  ],
  prerequisiteConcepts: ["hvad regression er (HF-MAT-C-13-03)", "lineære funktioner (kapitel 10)"],
  excludedConcepts: ["eksponentiel regression — HF-MAT-C-13-05", "vurdering af modellens kvalitet — HF-MAT-C-13-10"],
  expectedAbilities: ["bestemme a og b ved lineær regression på et givet datasæt", "bruge den fundne model til at beregne en funktionsværdi, herunder ved fremskrivning"],
  compatibleFamilyIds: ["regression.linear-fit.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_13_04);

export default context_hf_mat_c_13_04;
