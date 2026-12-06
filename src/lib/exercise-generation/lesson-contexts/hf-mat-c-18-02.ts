import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-18-02 ("Dynamiske geometriske
 * konstruktioner") — content-only, same honest pattern as
 * HF-MAT-C-09-02/13-13/14-06/16-03/17-10/18-01. Pure software-tool
 * procedure (how a dynamic geometry program's own tools work: fixed-
 * length segment, fixed-size angle, circle, intersection point) — not a
 * computable mathematics skill in itself. Names
 * `triangle-construction.svs-find-third-side.v1` as the closest related
 * family (the SVS construction this lesson introduces the tool-usage
 * for).
 */
const hfMatC1802Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-18-02",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne bruge et dynamisk geometriprograms værktøjer (linjestykke med given længde, vinkel med given størrelse, cirkel, skæringspunkt) til at konstruere en trekant, der opfylder bestemte betingelser, og forstå forskellen mellem en fri tegning og en afhængighedsbaseret konstruktion.",
  definitions: [
    "en konstruktion bygger på geometriske objekter, der er afhængige af hinanden (fx et skæringspunkt mellem en cirkel og en stråle) — modsat en fri tegning, hvor et punkt kan flyttes uden at bevare nogen bestemt egenskab",
  ],
  conceptsIntroduced: [
    "et linjestykke med given længde fastholder netop den afstand, uanset hvordan figuren flyttes eller roteres bagefter",
    "en cirkel med centrum i et punkt og en given radius indeholder PRÆCIS de punkter, der ligger den afstand fra centrum — det er sådan et ukendt hjørne fastlægges til en bestemt afstand fra et kendt punkt",
    "en stråle (ikke en uendelig linje) fastlægger en RETNING fra et punkt — kombineret med en cirkel findes det ukendte hjørne som skæringspunktet mellem stråle og cirkel",
    "et konstrueret punkt er AFHÆNGIGT af de objekter, det er bygget fra, og følger automatisk med, hvis de flyttes — i modsætning til et punkt placeret på øjemål",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [],
  workedExamples: [
    "konstruér AB=6, en stråle fra A der danner 60° med AB, og en cirkel med centrum A og radius 4 — skæringspunktet mellem strålen og cirklen er C; BC kan derefter måles",
  ],
  prerequisiteConcepts: ["HF-MAT-C-18-01 (skitsetegning)"],
  excludedConcepts: ["beregning af den ukendte sidelængde — det dækkes i de følgende lektioner (18-03 til 18-09)"],
  expectedAbilities: ["forklare, hvilket geometrisk værktøj (linjestykke, vinkel, cirkel, skæringspunkt) der bruges til at fastlægge et givet mål, og hvorfor en cirkel bruges i stedet for at placere et punkt på øjemål"],
  compatibleFamilyIds: ["triangle-construction.svs-find-third-side.v1"],
};

lessonContextSchema.parse(hfMatC1802Context);

export default hfMatC1802Context;
