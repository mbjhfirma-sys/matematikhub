import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-07-04 ("Beregning af den oprindelige størrelse",
 * chapter "Procentregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_07_04: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-07-04",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne bestemme helheden, når en procentdel og den tilhørende værdi er kendt. Eleven skal eksempelvis kunne beregne en oprindelig pris ud fra oplysninger om en rabat og den betalte pris.",
  definitions: [
      "Den oprindelige helhed findes ved at dividere den kendte værdi med den brøkdel (eller faktor) af helheden, den udgør.",
    ],
  conceptsIntroduced: [
      "Reverse-procentregning: finde helheden B, når en kendt værdi V svarer til en kendt andel af B",
      "Ved rabat: den betalte andel er (1 - rabatprocent), ikke rabatprocenten selv",
      "Ved stigning: den nye værdi er (1 + stigningsprocent) af den oprindelige, så man dividerer med denne faktor, aldrig trækker en procentdel af den NYE værdi fra",
      "Den klassiske fejl: ved en stigning på 20 % til 360 kr, give efter at trække 20 % af 360 (72 kr) fra for at finde den oprindelige pris (forkert, giver 288 kr) i stedet for at dividere 360 med 1,20 (rigtigt, giver 300 kr)",
    ],
  formulasTaught: [
      "B = V / andel, hvor andel er den brøkdel af B, som V udgør (f.eks. (1 - rabat%) eller (1 + stigning%))",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "Bjælkemodel: opdel helheden i lige store dele svarende til den resterende andel (f.eks. 4 dele = helheden, når 3 dele = 75 % = betalt beløb)",
      "Ligningsmetode: opstil B · andel = V og isoler B ved division",
    ],
  workedExamples: [
      "Sko til 450 kr efter 25 % rabat -> oprindelig pris 600 kr, vist både via bjælkemodel (3 dele = 450, 4 dele = 600) og ligning (0,75 · B = 450)",
      "40 % af eleverne er 12 elever -> det samlede elevtal er 30",
      "En pris stiger med 20 % til 360 kr -> oprindelig pris 300 kr ved division med 1,20, med en eksplicit advarsel mod den forkerte metode at trække 20 % af 360 kr fra (giver forkert 288 kr)",
    ],
  prerequisiteConcepts: [
      "Beregning af en procentdel af en størrelse (HF-MAT-C-07-02)",
      "Beregning af procentandelen mellem del og helhed (HF-MAT-C-07-03)",
    ],
  excludedConcepts: [
      "Vækstrate r og fremskrivningsfaktor F som selvstændige begreber/notation (hører til HF-MAT-C-07-05/07-06)",
      "Gentagne procentvise ændringer (hører til HF-MAT-C-07-09)",
    ],
  expectedAbilities: [
      "Kan finde den oprindelige helhed ud fra en kendt andel og dens værdi, både ved rabat og ved stigning",
      "Kan forklare hvorfor man dividerer med den rigtige faktor i stedet for at trække en procentdel af den NYE værdi fra",
      "Kan opstille og løse den tilhørende ligning B · andel = V",
    ],
  compatibleFamilyIds: [
      "percentage-calculate.find-original.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_07_04);

export default context_hf_mat_c_07_04;
