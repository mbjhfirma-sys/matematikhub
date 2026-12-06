import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-16-01 ("Den retvinklede trekant",
 * chapter "Retvinklede trekanter og Pythagoras") — extracted from its
 * real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet. `right-triangle.identify-
 * hypotenuse.v1` targets the manuscript's own explicit test directly
 * ("Prøv selv at markere hypotenusen i en trekant, hvor den rette
 * vinkel ligger ved A i stedet for C") — the right angle is NOT always
 * at C, so the hypotenuse is not automatically "c".
 */
const context_hf_mat_c_16_01: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-16-01",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå, hvad der karakteriserer en retvinklet trekant. Eleven skal kunne identificere hypotenusen som siden over for den rette vinkel og de to øvrige sider som kateterne.",
  definitions: [
    "en retvinklet trekant har præcis én vinkel på 90°",
    "hypotenusen er siden, der ligger over for den rette vinkel — altid den LÆNGSTE side i trekanten",
    "kateterne er de to andre sider — dem, der mødes i den rette vinkel",
  ],
  conceptsIntroduced: [
    "hypotenusen er IKKE automatisk 'siden c' — det afhænger af, HVOR den rette vinkel ligger. Hvis den rette vinkel ligger ved A, er det siden a (over for A), der er hypotenusen",
    "de to spidse vinkler i en retvinklet trekant giver altid 90° tilsammen (180°−90°)",
    "at dreje trekanten, så hypotenusen ikke ser 'skrå' ud på skærmen, ændrer ikke, hvilken side der er hypotenusen — man finder den ved at se, hvilken side der ligger over for den markerede rette vinkel",
  ],
  formulasTaught: [],
  notationTaught: ["den rette vinkel markeres med en lille firkant i hjørnet"],
  calculationMethodsTaught: ["identificere hypotenusen (siden over for den rette vinkel) i en retvinklet trekant, uanset hvilket hjørne den rette vinkel ligger ved"],
  workedExamples: [
    "trekant ABC, ret vinkel ved C: hypotenusen er c (over for C); kateterne er a og b",
    "sider 3,4,5 cm: hypotenusen (5 cm) er den længste side, over for den rette vinkel",
    "ret vinkel ved A i stedet: nu er det siden a (over for A), der er hypotenusen — ikke c",
  ],
  prerequisiteConcepts: ["HF-MAT-C-14-03 (trekantens side-notation: a ligger over for A)", "HF-MAT-C-14-02 (ret vinkel = 90°)"],
  excludedConcepts: ["Pythagoras' sætning som talmæssig sammenhæng — HF-MAT-C-16-02"],
  expectedAbilities: ["identificere hypotenusen og kateterne i en retvinklet trekant, uanset hvilket hjørne den rette vinkel ligger ved, og uanset trekantens orientering på tegningen"],
  compatibleFamilyIds: ["right-triangle.identify-hypotenuse.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_16_01);

export default context_hf_mat_c_16_01;
