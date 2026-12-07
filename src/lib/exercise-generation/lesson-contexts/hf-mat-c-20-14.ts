import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-20-14 ("Bestemmelse af
 * procentandele fra en sumkurve").
 */
const hfMatC2014Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-20-14",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne finde den kumulerede frekvens (procentandel) ved en given observationsværdi på en sumkurve — den OMVENDTE retning af fraktilaflæsning.",
  definitions: [],
  conceptsIntroduced: [
    "denne gang starter man ved den KENDTE observationsværdi på den VANDRETTE akse — modsat fraktilaflæsning, hvor man starter på den LODRETTE akse",
    "man går lodret op til sumkurven, derefter vandret ind til den lodrette akse, og aflæser (eller interpolerer) procenten",
    "den resterende andel (dem på den anden side af grænsen) findes ved at trække den aflæste procent fra 100%",
    "kendes det samlede antal observationer, kan en aflæst procentandel omregnes til et omtrentligt ANTAL personer — men tallet er stadig et skøn, fordi det er aflæst/interpoleret grafisk",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: ["start ved den kendte x-værdi, gå lodret op til sumkurven, og aflæs (eller interpolér) den tilsvarende procent på y-aksen"],
  workedExamples: [
    "ved 170 cm aflæses 60% — den resterende andel (over 170 cm) er 100−60=40%; med 200 personer svarer det til cirka 0,4·200=80 personer",
  ],
  prerequisiteConcepts: ["HF-MAT-C-20-13 (fraktiler)"],
  excludedConcepts: [],
  expectedAbilities: ["finde den kumulerede frekvens ved en given observationsværdi på en sumkurve, og den resterende andel"],
  compatibleFamilyIds: ["grouped-stats.sumkurve-interpolate.v1"],
};

lessonContextSchema.parse(hfMatC2014Context);

export default hfMatC2014Context;
