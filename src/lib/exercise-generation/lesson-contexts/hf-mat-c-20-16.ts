import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-20-16 ("Undersøgelse af
 * statistiske påstande"). Phase 2 §4 correction: this capstone lesson
 * previously had no family of its own, only ever serving the
 * neighboring sumkurve-interpolate family. `statistics-claim-evaluate.v1`
 * closes that gap: one shared dataset rendered as both a histogram and a
 * sumkurve, with a true/false claim (interval-frequency, cumulative-
 * percent, or the manuscript's own mean-vs-median misconception) to
 * evaluate against it.
 */
const hfMatC2016Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-20-16",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne undersøge en statistisk påstand om en grupperet fordeling ved at anvende histogram og sumkurve sammen, og begrunde — ikke blot konkludere — om påstanden er korrekt.",
  definitions: [],
  conceptsIntroduced: [
    "et histogram er velegnet til påstande om INTERVALFREKVENSER ('den største andel ligger i interval X')",
    "en sumkurve er velegnet til påstande om KUMULEREDE andele ('halvdelen ligger frem til værdi X', 'X procent ligger mellem to værdier')",
    "en påstand om, at GENNEMSNITTET (middelværdien) er lig med medianen, kan IKKE begrundes alene ud fra, at medianen har en bestemt værdi — median og middelværdi er forskellige mål, og middelværdien for grupperede data kræver sin egen beregning (via intervalmidtpunkter)",
    "en god besvarelse viser de relevante aflæsninger og beregninger og BEGRUNDER, hvorfor resultatet understøtter eller afkræfter påstanden — ikke kun et 'sandt' eller 'falsk'",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: ["brug histogrammet til påstande om intervalfrekvenser, og sumkurven til påstande om kumulerede andele eller fraktiler"],
  workedExamples: [
    "påstand 'den største andel ligger i [10;20[' bekræftes ved at sammenligne histogrammets fire blokke (10%,40%,30%,20%)",
    "påstand 'gennemsnittet er præcis 20 minutter, fordi medianen er 20' afkræftes: det anslåede gennemsnit via intervalmidtpunkter giver i stedet 21 minutter",
  ],
  prerequisiteConcepts: ["HF-MAT-C-20-08 (histogram)", "HF-MAT-C-20-15 (procentandel mellem to værdier)", "HF-MAT-C-19-10 (forskellen mellem median og middelværdi)"],
  excludedConcepts: [],
  expectedAbilities: ["vurdere en statistisk påstand ved at kombinere histogram- og sumkurve-aflæsninger, med en begrundet konklusion"],
  compatibleFamilyIds: ["statistics-claim-evaluate.v1", "grouped-stats.sumkurve-interpolate.v1"],
};

lessonContextSchema.parse(hfMatC2016Context);

export default hfMatC2016Context;
