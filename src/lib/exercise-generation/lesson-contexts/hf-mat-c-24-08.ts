import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-24-08 ("Matematik i
 * naturvidenskaben", chapter "Supplerende stof") — extracted from its
 * real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode) by the curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_24_08: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-24-08",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne anvende matematiske modeller til at beskrive eksempelvis bakterievækst, temperaturudvikling eller nedbrydning af et stof. Eleven skal kunne fortolke modellens parametre, foretage beregninger og vurdere modellens begrænsninger.",
  definitions: [],
  conceptsIntroduced: [
    "når en størrelse ændres med en FAST FAKTOR over LIGE LANGE tidsperioder (ikke pr. tidsenhed), passer modellen f(x)=b·faktor^(x/p), hvor p er periodelængden",
    "eksponenten x/p fortæller, hvor mange hele fordoblings- eller halveringsperioder der er gået",
    "man kan genkende et måltal som faktoren opløftet i et helt tal (f.eks. 16=2⁴) for at løse for x uden at bruge logaritmer",
    "modellen skal sammenholdes med observationer — bakterier kan løbe tør for næring, og nedbrydning kan ændre hastighed",
  ],
  formulasTaught: ["f(x) = b · faktor^(x/p)"],
  notationTaught: ["b (startmængde)", "p (periodelængde)", "x (tid)"],
  calculationMethodsTaught: ["evaluere modellen ved en given tid x", "løse modellen for x, når målmængden er kendt, ved at genkende målmængden/b som en potens af faktoren"],
  workedExamples: [
    "Bakterier: start 200, fordobles hver 3. time. f(x)=200·2^(x/3). f(6)=200·2²=800. Find x hvor f(x)=3.200: 3.200/200=16=2⁴, så x/3=4, x=12 timer.",
    "Nedbrydning: start 80 g, halveres hver 2. time. f(x)=80·(1/2)^(x/2). f(4)=80·(1/2)²=20 g.",
  ],
  prerequisiteConcepts: ["HF-MAT-C-11 (eksponentielle funktioner)"],
  excludedConcepts: ["logaritmisk løsning for et ikke-helt antal perioder"],
  expectedAbilities: ["evaluere en periode-baseret eksponentiel vækst-/henfaldsmodel ved en given tid", "løse modellen for tiden, når målmængden er en eksakt potens af faktoren"],
  compatibleFamilyIds: ["science-model.period-growth-decay.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_24_08);

export default context_hf_mat_c_24_08;
