import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-15-05 ("Ensvinklede trekanter i
 * virkeligheden", chapter "Ensvinklede trekanter") — extracted from its
 * real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet. `similar-triangles.shadow-height.v1`
 * reproduces the manuscript's own worked example exactly (person
 * 1,8 m / shadow 1,2 m / building shadow 6 m -> building height 9 m).
 */
const context_hf_mat_c_15_05: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-15-05",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne anvende ensvinklede trekanter til at bestemme ukendte højder og afstande. Eleven skal eksempelvis kunne modellere måling af en bygnings højde ved hjælp af skygger og forstå, hvilke geometriske antagelser metoden bygger på.",
  definitions: [],
  conceptsIntroduced: [
    "en person/genstand og dens skygge danner en retvinklet trekant (lodret højde, vandret skygge, skrå solstråle); det samme gælder bygningen",
    "når solstrålerne regnes som PARALLELLE (samme tidspunkt, vandret jord, lodrette genstande), danner begge trekanter samme vinkel med jorden — derfor er de ensvinklede",
    "skyggernes forhold er skalafaktoren: man ganger den kendte højde med (stor skygge / lille skygge) for at finde den ukendte højde",
    "modellen kræver, at man måler skyggen fra det punkt, der ligger lodret under toppen af genstanden, og at solens vinkel ikke har ændret sig siden referencemålingen — et beregnet resultat er kun så godt som målingerne og antagelserne",
  ],
  formulasTaught: ["h_bygning = h_person · (skygge_bygning / skygge_person)"],
  notationTaught: [],
  calculationMethodsTaught: ["beregne en ukendt højde ved at gange en kendt højde med forholdet mellem de to skyggers længder"],
  workedExamples: [
    "person 1,8 m, skygge 1,2 m; bygningens skygge 6 m: skalafaktor 6/1,2=5; bygningens højde=1,8·5=9 m (kontrol: 1,8/1,2=1,5=9/6)",
    "samme forhold (1,5) på en anden dag, anden bygnings skygge 8 m: højde=8·1,5=12 m — men KUN gyldigt ved samme solvinkel; ændrer solen sig, skal referencemålingen gentages",
  ],
  prerequisiteConcepts: ["HF-MAT-C-15-04 (beregning af ukendt side via skalafaktor)"],
  excludedConcepts: ["skalafaktorens effekt på omkreds/areal — HF-MAT-C-15-06"],
  expectedAbilities: ["beregne en bygnings (eller anden genstands) højde fra en kendt højde og de to tilsvarende skyggelængder", "forklare, hvorfor de to skygge-trekanter er ensvinklede (parallelle solstråler, vandret jord, lodrette genstande)"],
  compatibleFamilyIds: ["similar-triangles.shadow-height.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_15_05);

export default context_hf_mat_c_15_05;
