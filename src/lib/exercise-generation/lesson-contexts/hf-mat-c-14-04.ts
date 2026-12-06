import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-14-04 ("Forskellige typer
 * trekanter", chapter "Grundlæggende geometri") — extracted from its real
 * manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet. `triangle-types.classify.v1` has two
 * templates, directly mirroring the manuscript's own explicit split
 * ("Lad os samle figurerne i én plantegning... du kan undersøge dens
 * vinkler og dens sidelængder hver for sig") and its own worked example
 * that two classifications can combine (45-45-90 is both retvinklet AND
 * ligebenet) — each template only asks about ONE axis at a time, so that
 * combination never has to be graded as a compound answer.
 */
const context_hf_mat_c_14_04: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-14-04",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne genkende og beskrive retvinklede, spidsvinklede, stumpvinklede, ligebenede og ligesidede trekanter. Eleven skal forstå de geometriske egenskaber, der adskiller trekantstyperne.",
  definitions: [
    "retvinklet trekant: har præcis én vinkel på 90° (siden over for den hedder hypotenusen, de to andre kateter)",
    "spidsvinklet trekant: alle tre vinkler er spidse (under 90°)",
    "stumpvinklet trekant: én vinkel er stump (over 90°) — der kan højst være én, da to stumpe vinkler ville overstige 180° tilsammen",
    "ligebenet trekant: to af de tre sider har samme længde (vinklerne over for dem er også lige store)",
    "ligesidet trekant: alle tre sider har samme længde (alle vinkler er 60°, og trekanten er derfor altid også spidsvinklet)",
  ],
  conceptsIntroduced: [
    "vinkel-typerne (spids/ret/stump) og side-typerne (ligebenet/ligesidet) beskriver to UAFHÆNGIGE egenskaber — en trekant klassificeres efter begge, og betegnelserne kan kombineres (en 45-45-90 trekant er retvinklet OG ligebenet)",
    "en ligesidet trekant er altid også spidsvinklet, men en ligebenet trekant kan være retvinklet, spidsvinklet eller stumpvinklet",
  ],
  formulasTaught: [],
  notationTaught: ["ens små streger på to sider markerer, at de har samme længde (ligebenet/ligesidet)"],
  calculationMethodsTaught: [
    "klassificere en trekant efter vinkler, givet alle tre vinkler (spidsvinklet/retvinklet/stumpvinklet)",
    "klassificere en trekant efter sidelængder (ligesidet/ligebenet/ingen af disse)",
  ],
  workedExamples: [
    "90°, 60°, 30° → retvinklet (hypotenuse over for de 90°)",
    "50°, 60°, 70° → spidsvinklet (alle under 90°)",
    "110°, 40°, 30° → stumpvinklet (110° er stump)",
    "sider 5, 5, 6 cm → ligebenet (to lige lange sider)",
    "sider 4, 4, 4 cm → ligesidet (og dermed alle vinkler 60°, altså også spidsvinklet)",
    "100°, 40°, 40° → stumpvinklet OG ligebenet (de to lige store vinkler hører til de to lige lange sider)",
  ],
  prerequisiteConcepts: ["HF-MAT-C-14-02 (vinkeltyper)", "HF-MAT-C-14-03 (trekantens notation)"],
  excludedConcepts: ["vinkelsummen som regel — HF-MAT-C-14-05"],
  expectedAbilities: ["klassificere en trekant efter dens tre vinkler", "klassificere en trekant efter dens tre sidelængder"],
  compatibleFamilyIds: ["triangle-types.classify.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_14_04);

export default context_hf_mat_c_14_04;
