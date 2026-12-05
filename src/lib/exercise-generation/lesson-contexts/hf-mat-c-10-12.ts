import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-10-12 ("Lineær vækst og
 * tilvækster", chapter "Lineære funktioner") — extracted from its real
 * manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names a family that is not yet built.
 */
const context_hf_mat_c_10_12: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-10-12",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå, at lineær vækst er kendetegnet ved en konstant absolut tilvækst pr. x-enhed. Eleven skal kunne anvende Δy=a·Δx og beregne ændringen i funktionsværdien over et vilkårligt interval.",
  definitions: [
    "Δx (delta x) er ændringen i input mellem to tidspunkter/værdier; Δy (delta y) er den tilsvarende ændring i funktionsværdien",
    "Δy = a·Δx for en lineær funktion — ændringen i y er hældningen gange ændringen i x",
  ],
  conceptsIntroduced: [
    "man kan finde Δy direkte som a·Δx, UDEN at beregne begge funktionsværdier først og trække dem fra hinanden",
    "begyndelsesværdien b indgår ikke i beregningen af Δy — den er med i begge funktionsværdier og forsvinder derfor, når man trækker dem fra hinanden",
    "er a negativ, er Δy også negativ for en positiv Δx — funktionsværdien er blevet mindre",
  ],
  formulasTaught: ["Δy = a·Δx", "a = Δy/Δx"],
  notationTaught: ["Δ (delta)", "Δx", "Δy"],
  calculationMethodsTaught: [
    "gange hældningskoefficienten a med den givne ændring Δx for at finde ændringen Δy i funktionsværdien, uden at beregne de to fulde funktionsværdier",
  ],
  workedExamples: [
    "V(t)=3t+10 (liter vand): fra t=2 til t=7 er Δt=5, så ΔV=3·5=15 liter (V(2)=16, V(7)=31, 31-16=15 ✓)",
    "en tank med a=-4: over 6 minutter er ΔV=-4·6=-24 liter (vandmængden er faldet 24 liter)",
    "a=2,5: stiger x med 8, stiger y med 2,5·8=20",
  ],
  prerequisiteConcepts: ["HF-MAT-C-10-02 (hældningskoefficienten a)"],
  excludedConcepts: ["beregning af selve hældningen a ud fra to punkter (topunktsformlen) — HF-MAT-C-10-06"],
  expectedAbilities: ["beregne ændringen Δy i en lineær funktions værdi over et givet interval Δx, ved at bruge Δy=a·Δx"],
  compatibleFamilyIds: ["linear-function.rate-of-change.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_10_12);

export default context_hf_mat_c_10_12;
