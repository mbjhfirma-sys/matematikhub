import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-14-15 ("Rumfang og overfladeareal",
 * chapter "Grundlæggende geometri") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet. The manuscript itself frames this as "anvende
 * FORELAGTE formler" (apply PROVIDED formulas, from the formelsamling) —
 * `solid-basics.volume-and-surface-area.v1`'s templates each plug given
 * r/h (and, for the cone's curved surface, a directly-given slant height
 * s — not derived via Pythagoras, which the manuscript shows but which
 * this "understøttende stof, ikke et særskilt kernestofkrav" lesson
 * does not require as a prerequisite step).
 */
const context_hf_mat_c_14_15: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-14-15",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå forskellen mellem længde, areal og rumfang. Eleven skal kunne anvende forelagte formler for blandt andet cylinder, kegle og kugle samt angive korrekte kvadrat- og kubikenheder.",
  definitions: [
    "rumfang måles i kubikenheder (fx cm³ — små terninger på 1 cm i hver retning); areal i kvadratenheder (cm²); længde i enheder uden potens (cm)",
    "cylinder: V = π·r²·h (rumfang); krum overflade = 2π·r·h",
    "kegle: V = ⅓·π·r²·h (rumfang); krum overflade = π·r·s, hvor s er sidelinjen",
    "kugle: V = (4/3)·π·r³ (rumfang); overflade = 4π·r²",
  ],
  conceptsIntroduced: [
    "en kegle med samme radius og højde som en cylinder har netop en TREDJEDEL af cylinderens rumfang",
    "keglens sidelinje s, radius r og højde h danner en retvinklet trekant (s²=r²+h², Pythagoras) — men s kan også opgives direkte",
    "hvis en opgave oplyser diameteren, skal den først halveres til radius, ligesom ved cirklen",
    "man skal undersøge, om en formel kun beskriver den KRUMME overflade, eller om en eller flere flade endeflader (cirkler) også skal lægges til",
  ],
  formulasTaught: ["V_cylinder = π·r²·h", "krum overflade_cylinder = 2π·r·h", "V_kegle = ⅓·π·r²·h", "krum overflade_kegle = π·r·s", "V_kugle = (4/3)·π·r³", "overflade_kugle = 4π·r²"],
  notationTaught: ["r for radius, h for højde, s for keglens sidelinje"],
  calculationMethodsTaught: ["beregne rumfang og krum overflade for en cylinder, en kegle og en kugle ved at indsætte de opgivne mål i de forelagte formler"],
  workedExamples: [
    "cylinder r=3, h=4: grundflade 9π; V=9π·4=36π ≈113,1 cm³; krum overflade=2π·3·4=24π ≈75,4 cm²",
    "kegle, samme r=3, h=4 (så s=5, fra 3-4-5): V=⅓·36π=12π ≈37,7 cm³; krum overflade=π·3·5=15π ≈47,1 cm²",
    "kugle r=2: V=(4/3)·π·8=32π/3 ≈33,5 cm³; overflade=4π·4=16π ≈50,3 cm²",
  ],
  prerequisiteConcepts: ["HF-MAT-C-14-13 (cirklens areal/omkreds, grundlaget for disse formler)"],
  excludedConcepts: [],
  expectedAbilities: ["beregne rumfanget af en cylinder, kegle eller kugle fra de opgivne mål", "beregne den krumme overflade af en cylinder, kegle eller kuglens fulde overflade, fra de opgivne mål", "bruge korrekte kvadrat- og kubikenheder"],
  compatibleFamilyIds: ["solid-basics.volume-and-surface-area.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_14_15);

export default context_hf_mat_c_14_15;
