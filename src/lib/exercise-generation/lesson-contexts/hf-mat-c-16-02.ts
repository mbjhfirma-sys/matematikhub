import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-16-02 ("Pythagoras' sætning",
 * chapter "Retvinklede trekanter og Pythagoras") — extracted from its
 * real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet. `right-triangle.verify-
 * pythagoras.v1` targets this lesson's own distinct focus — VERIFYING
 * the a²+b²=c² relationship (ja/nej) — rather than solving for an
 * unknown side, which is HF-MAT-C-16-04/16-05's own job. Deliberately
 * includes the manuscript's own explicitly-named misconception (just
 * adding the legs, 6+8=14, instead of the squared sum) as one of the
 * "nej" generation paths.
 */
const context_hf_mat_c_16_02: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-16-02",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå sammenhængen a²+b²=c² i en retvinklet trekant. Eleven skal forstå den geometriske betydning af kvadraterne på trekantens sider, og at c i denne notation er hypotenusen.",
  definitions: ["Pythagoras' sætning: i en retvinklet trekant er a²+b²=c², hvor a og b er kateterne og c er hypotenusen"],
  conceptsIntroduced: [
    "sætningen beskriver, at AREALET af kvadratet på hypotenusen er netop summen af arealerne af kvadraterne på de to kateter",
    "a² betyder a ganget med sig selv (ikke a ganget med 2) — hver katete kvadreres FOR SIG, før man lægger tallene sammen",
    "en typisk fejl er bare at LÆGGE kateterne sammen (fx 6+8=14) — det er længden, hvis man går langs begge kateter, IKKE hypotenusens længde, som altid er kortere end den vej (fx er den rigtige hypotenuse her 10, ikke 14)",
    "sætningen gælder KUN direkte i en retvinklet trekant — er vinklen mellem kateterne ikke 90°, passer forholdet mellem kvadraternes arealer ikke nødvendigvis",
  ],
  formulasTaught: ["a² + b² = c²"],
  notationTaught: [],
  calculationMethodsTaught: ["kontrollere, om tre opgivne sidelængder faktisk opfylder a²+b²=c² for en retvinklet trekant"],
  workedExamples: [
    "kateter 3 og 4: 3²+4²=9+16=25=5² — stemmer, c=5 er den rigtige hypotenuse",
    "kateter 6 og 8: 6²+8²=36+64=100=10² — stemmer; men 6+8=14, IKKE det samme som hypotenusen 10",
    "kateter 5 og 12: 5²+12²=25+144=169=13² — stemmer",
  ],
  prerequisiteConcepts: ["HF-MAT-C-16-01 (hypotenuse og kateter)", "HF-MAT-C-03 (potenser/kvadrattal)"],
  excludedConcepts: ["beregning af en ukendt side — HF-MAT-C-16-04/16-05", "beviset for sætningen — HF-MAT-C-16-03"],
  expectedAbilities: ["afgøre, om tre opgivne sidelængder opfylder a²+b²=c², og dermed om de kan beskrive en retvinklet trekant med den opgivne side som hypotenuse"],
  compatibleFamilyIds: ["right-triangle.verify-pythagoras.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_16_02);

export default context_hf_mat_c_16_02;
