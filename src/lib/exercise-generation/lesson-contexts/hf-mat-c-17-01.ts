import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-17-01 ("Hvad er trigonometri?",
 * chapter "Trigonometri") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet — do not change this to "human_reviewed" without that
 * review actually occurring. compatibleFamilyIds names a family that is
 * not yet built (expected and fine per check-lesson-contexts.ts) —
 * distinct from HF-MAT-C-17-07's already-built
 * triangle-task.sin.right-triangle.v1, which computes a side given an
 * angle, not this lesson's own conceptual "why is the ratio constant"
 * ask.
 */
const context_hf_mat_c_17_01: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-17-01",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå, at trigonometri beskriver sammenhængen mellem vinkler og sidelængder i trekanter. Eleven skal forstå, hvordan trigonometriske funktioner kan anvendes til at bestemme ukendte vinkler og afstande i retvinklede trekanter.",
  definitions: [
    "sinus til en spids vinkel er forholdet mellem den modstående katete og hypotenusen",
    "cosinus til en spids vinkel er forholdet mellem den hosliggende katete og hypotenusen",
    "tangens til en spids vinkel er forholdet mellem den modstående og den hosliggende katete",
  ],
  conceptsIntroduced: [
    "i ensvinklede retvinklede trekanter (samme spidse vinkel, forskellig størrelse) er forholdet mellem to givne sider ALTID det samme, selv om de faktiske sidelængder ændrer sig",
    "det er netop denne konstans, der gør det muligt at bruge en vinkel til at finde en ukendt længde — man behøver ikke kende trekantens størrelse, kun vinklen og én sidelængde",
    "man vælger sinus, cosinus eller tangens afhængigt af, hvilke sidelængder man kender, og hvilken man søger",
  ],
  formulasTaught: ["sin(v) = modstående/hypotenuse", "cos(v) = hosliggende/hypotenuse", "tan(v) = modstående/hosliggende"],
  notationTaught: ["sinus", "cosinus", "tangens", "forhold"],
  calculationMethodsTaught: [
    "sammenligne forholdet mellem to tilsvarende sider i to ensvinklede trekanter af forskellig størrelse og bekræfte, at forholdet er det samme",
    "vælge den rigtige trigonometriske funktion (sin/cos/tan) ud fra hvilke to sidelængder (kendt/søgt) en opgave involverer, og opstille/løse den tilhørende ligning",
  ],
  workedExamples: [
    "lille trekant: kateter 3 og 4, hypotenuse 5 — forholdet modstående/hosliggende = 3/4 = 0,75",
    "stor trekant (samme vinkel, forstørret): kateter 6 og 8, hypotenuse 10 — samme forhold 6/8 = 0,75",
    "tårn: vinkel 45°, vandret afstand 20 m, søger højden (modstående katete) → tan(45°)=1 → højde=20·1=20 m",
  ],
  prerequisiteConcepts: ["retvinklede trekanter", "ensvinklede trekanter"],
  excludedConcepts: [
    "navngivning af hosliggende/modstående katete for en konkret trekant med bogstavbetegnelser — HF-MAT-C-17-02",
    "beregning af en konkret sidelængde eller vinkel med en bestemt trigonometrisk funktion — HF-MAT-C-17-12 til 17-17",
  ],
  expectedAbilities: [
    "forklare, hvorfor forholdet mellem to sider i en retvinklet trekant er konstant for en given vinkel, uanset trekantens størrelse",
    "afgøre, hvilken af sinus, cosinus og tangens der er relevant, givet hvilke sidelængder man kender og søger",
  ],
  compatibleFamilyIds: ["trigonometry.similar-triangles-ratio.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_17_01);

export default context_hf_mat_c_17_01;
