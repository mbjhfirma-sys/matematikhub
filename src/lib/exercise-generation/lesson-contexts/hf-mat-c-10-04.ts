import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-10-04 ("Voksende, aftagende og
 * konstante funktioner", chapter "Lineære funktioner") — extracted from
 * its real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names a family that is not yet built (expected and
 * fine per check-lesson-contexts.ts).
 */
const context_hf_mat_c_10_04: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-10-04",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne afgøre, om en lineær funktion er voksende, aftagende eller konstant ud fra fortegnet på a. Eleven skal forstå, at funktionen er voksende ved a>0, aftagende ved negativ a og konstant ved a=0.",
  definitions: [
    "en lineær funktion er voksende, hvis a>0 — funktionsværdien stiger, når x stiger",
    "en lineær funktion er aftagende, hvis a<0 — funktionsværdien falder, når x stiger",
    "en lineær funktion er konstant, hvis a=0 — funktionsværdien er den samme for alle x (grafen er vandret)",
  ],
  conceptsIntroduced: [
    "det er fortegnet på a, der afgør om funktionen vokser, aftager eller er konstant — IKKE fortegnet på b",
    "en forskrift som 3x-10 har negativ begyndelsesværdi, men er stadig voksende, fordi a=3>0",
    "a=0 er grænsetilfældet mellem voksende og aftagende: f(x)=0·x+b=b for alle x",
  ],
  formulasTaught: ["f(x) = ax+b"],
  notationTaught: ["voksende", "aftagende", "konstant"],
  calculationMethodsTaught: ["aflæse fortegnet på a i forskriften f(x)=ax+b og afgøre, om funktionen er voksende (a>0), aftagende (a<0) eller konstant (a=0)"],
  workedExamples: [
    "f(x)=2x+4: a=2>0, funktionen er voksende (f(0)=4, f(1)=6, f(2)=8)",
    "f(x)=-2x+4: a=-2<0, funktionen er aftagende (f(0)=4, f(1)=2, f(2)=0)",
    "f(x)=0·x+4=4: a=0, funktionen er konstant",
    "f(x)=3x-10: begyndelsesværdien er negativ, men a=3>0, så funktionen er stadig voksende",
    "f(x)=-½x+20: a=-½<0, funktionen er aftagende",
  ],
  prerequisiteConcepts: ["HF-MAT-C-10-02 (hældningskoefficienten a)"],
  excludedConcepts: ["beregning af selve værdien af a eller b — HF-MAT-C-10-02, HF-MAT-C-10-03"],
  expectedAbilities: ["afgøre, om en given lineær forskrift f(x)=ax+b er voksende, aftagende eller konstant, ud fra fortegnet på a"],
  compatibleFamilyIds: ["linear-function.classify-monotonicity.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_10_04);

export default context_hf_mat_c_10_04;
