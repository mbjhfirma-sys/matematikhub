import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-10-05 ("Aflæsning af a og b på grafen",
 * chapter "Lineære funktioner") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_10_05: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-10-05",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne bestemme begyndelsesværdien ved grafens skæring med y-aksen og bestemme hældningskoefficienten ved at aflæse den lodrette og vandrette ændring mellem to punkter.",
  definitions: [
      "at bestemme en lineær funktions forskrift ved aflæsning betyder at finde a og b direkte fra grafen, uden at forskriften er givet på forhånd",
    ],
  conceptsIntroduced: [
      "b findes ved at aflæse grafens skæringspunkt med y-aksen (x=0)",
      "a findes ved at vælge to tydelige punkter på grafen og dividere den lodrette ændring (Δy) med den vandrette ændring (Δx) mellem dem",
      "valget af punktpar er ligegyldigt — ethvert par giver samme a, så længe akserne aflæses korrekt",
      "aksernes inddeling skal tjekkes (et tern svarer ikke altid til én enhed)",
    ],
  formulasTaught: [
      "f(x) = ax+b",
      "a = Δy/Δx",
    ],
  notationTaught: [
      "Δy",
      "Δx",
      "hældningstrekant",
    ],
  calculationMethodsTaught: [
      "aflæse b ved grafens skæring med y-aksen",
      "aflæse a ved at danne en hældningstrekant mellem to tydelige punkter og dividere lodret ændring med vandret ændring",
      "kontrollere den fundne forskrift ved at indsætte et af de aflæste punkter",
    ],
  workedExamples: [
      "linje gennem (0,2) og (4,8): b=2, a=(8-2)/(4-0)=6/4=1,5, forskrift f(x)=1,5x+2",
      "kontrol: f(4)=1,5·4+2=6+2=8 (matcher det aflæste punkt)",
      "samme linje fra (2,4) til (4,7)... faktisk fra manuskriptets eget delstykke: Δx=2, Δy=3, a=3/2=1,5 (samme a igen)",
      "linje, der skærer y-aksen ved 6, og falder 4 for hver 3 til højre: a=-4/3, b=6",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-10-02 (hældningskoefficienten a)",
      "HF-MAT-C-10-03 (begyndelsesværdien b)",
    ],
  excludedConcepts: [
      "ikke-heltallige/tilnærmede aflæsninger, hvor linjen ikke går gennem tydelige akse-skæringer — kræver en visuel estimeringsopgave, der ikke er bygget endnu",
    ],
  expectedAbilities: [
      "bestemme b ved aflæsning af grafens skæring med y-aksen",
      "bestemme a ved aflæsning af den lodrette og vandrette ændring mellem to punkter på grafen",
    ],
  compatibleFamilyIds: [
      "linear-function.read-graph.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_10_05);

export default context_hf_mat_c_10_05;
