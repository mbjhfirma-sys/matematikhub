import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-10-06 ("Beregning af
 * hældningskoefficient ud fra to punkter", chapter "Lineære funktioner")
 * — extracted from its real manuscript (tools/data/hf-matematik-c-287.json,
 * videoId === catalogueCode). reviewStatus "ai_extracted": no independent
 * human educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 *
 * compatibleFamilyIds names "linear-function.slope-from-points.v1"
 * (already built and approved for HF-MAT-C-10-02): its own buildPromptDa
 * already presents exactly this lesson's skill — two coordinate points,
 * find a via a=(y2-y1)/(x2-x1) — and its buildExplanationDa already uses
 * the y1/y2/x1/x2 index notation this lesson introduces by name
 * ("topunktsformlen"). Its supportedLessonCodes array was extended (not
 * replaced) to include this lesson — see
 * src/lib/exercise-generation/families/linear-function-slope.ts.
 * Appending at the end leaves supportedLessonCodes[0] ("HF-MAT-C-10-02")
 * unchanged, so computeFamilyContentHash (which only hashes
 * supportedLessonCodes[0]'s own lesson context) is unaffected — the
 * existing approval for HF-MAT-C-10-02 stays valid and is reused here
 * rather than duplicated.
 */
const context_hf_mat_c_10_06: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-10-06",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne bestemme a ud fra to punkter med forskellige x-koordinater ved hjælp af topunktsformlen a=(y2-y1)/(x2-x1). Eleven skal forstå sammenhængen mellem ændringen på x-aksen og ændringen på y-aksen.",
  definitions: [
    "topunktsformlen: a=(y2-y1)/(x2-x1), hvor (x1,y1) og (x2,y2) er to punkter på linjen med x1≠x2",
    "de små tal 1 og 2 i x1,y1,x2,y2 er indeks — de navngiver, hvilket punkt tallet hører til, og betyder ikke en potens",
  ],
  conceptsIntroduced: [
    "man skal bruge de to y-værdier og de to x-værdier i samme rækkefølge — bytter man rækkefølgen i tælleren men ikke i nævneren, får man et forkert fortegn",
    "bytter man punkternes rækkefølge konsekvent (begge tæller og nævner), giver formlen stadig samme a",
    "topunktsformlen kræver x1≠x2 — er x-koordinaterne ens, er nævneren 0, og linjen er lodret (ikke grafen for en funktion ax+b)",
  ],
  formulasTaught: ["a = (y2-y1)/(x2-x1)"],
  notationTaught: ["topunktsformlen", "x1", "y1", "x2", "y2", "indeks"],
  calculationMethodsTaught: [
    "trække de to y-koordinater fra hinanden (y2-y1) og de to x-koordinater fra hinanden i samme rækkefølge (x2-x1), og dividere for at finde a",
  ],
  workedExamples: [
    "P1=(2,7), P2=(5,19): a=(19-7)/(5-2)=12/3=4",
    "samme punkter i omvendt rækkefølge: a=(7-19)/(2-5)=(-12)/(-3)=4 — samme resultat",
    "P1=(1,10), P2=(4,4): a=(4-10)/(4-1)=(-6)/3=-2 (faldende linje)",
  ],
  prerequisiteConcepts: ["HF-MAT-C-10-02 (hældningskoefficienten a)"],
  excludedConcepts: [
    "beviset for, hvorfor topunktsformlen gælder generelt — HF-MAT-C-10-07",
    "bestemmelse af begyndelsesværdien b eller den fulde forskrift — HF-MAT-C-10-08, HF-MAT-C-10-09",
  ],
  expectedAbilities: ["bestemme hældningskoefficienten a ud fra to givne koordinatpunkter (x1,y1) og (x2,y2) med x1≠x2, ved hjælp af topunktsformlen"],
  compatibleFamilyIds: ["linear-function.slope-from-points.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_10_06);

export default context_hf_mat_c_10_06;
