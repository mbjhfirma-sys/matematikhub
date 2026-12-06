import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-14-09 ("Trekantens højde", chapter
 * "Grundlæggende geometri") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet. Shares `triangle-basics.area-and-height.v1` with
 * HF-MAT-C-14-08 (reuse decision, checked concretely, not assumed): this
 * lesson's own worked example ("BC=8, højden AH=3 → areal 12 cm²") is
 * the SAME T=½gh relationship HF-MAT-C-14-08 already teaches, used the
 * SAME direction (forward, solve for T) — the one genuinely NEW idea
 * here (a height can land outside the triangle on the base's own
 * extension, and which of the 3 sides is chosen as base changes which
 * height is "the" height) is a conceptual/visual distinction, not a
 * different calculation a dedicated family's own params would capture
 * any more faithfully than the worked example + reasoning check already
 * do. A second, separate family here would duplicate 14-08's own
 * arithmetic under a different name.
 */
const context_hf_mat_c_14_09: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-14-09",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå, at en højde i en trekant er et vinkelret linjestykke fra et hjørne til den modstående side eller dens forlængelse. Eleven skal kunne konstruere, identificere og anvende højder ved arealberegninger.",
  definitions: [
    "en højde fra et hjørne går VINKELRET (90°) ned til den rette linje, der indeholder den modstående side",
    "højdefoden H er det punkt, hvor højden møder grundlinjen (eller dens forlængelse)",
    "højden fra A til side a betegnes hₐ (indekset viser, hvilken side/grundlinje højden hører til)",
  ],
  conceptsIntroduced: [
    "en trekant har tre højder — én for hvert valg af grundlinje — og de er normalt forskellige fra hinanden",
    "hvis hjørnet (og dermed højdefoden) flyttes uden for grundlinjens eget linjestykke, skal man forlænge grundlinjen for at finde foden — højden er ikke forsvundet, og formlen gælder stadig",
    "i en retvinklet trekant kan en af de to kateter selv fungere som højde, når den anden kateten vælges som grundlinje — der er intet nyt linjestykke at tegne",
    "en median (forbinder et hjørne med sidens MIDTPUNKT) er noget andet end en højde (står vinkelret på siden) — de falder kun sammen i særlige tilfælde (fx en ligebenet trekant, fra toppunktet mellem de lige lange sider)",
  ],
  formulasTaught: ["T = ½ · g · h (samme formel som HF-MAT-C-14-08, her med h₍a₎-notationen for en navngivet højde)"],
  notationTaught: ["hₐ, h_b, h_c for højden til hver af de tre sider"],
  calculationMethodsTaught: ["beregne arealet, når en navngivet grundlinje og dens tilhørende højde er kendt"],
  workedExamples: [
    "BC=8 cm (=side a), højden fra A er hₐ=AH=3 cm → T = ½·8·3 = 12 cm²",
    "hjørnet A flyttes, så højdefoden H ligger uden for BC — grundlinjen forlænges, hₐ er stadig 3 cm, og arealet er stadig 12 cm²",
  ],
  prerequisiteConcepts: ["HF-MAT-C-14-08 (arealformlen T=½gh)"],
  excludedConcepts: ["medianen som selvstændigt begreb — HF-MAT-C-14-10"],
  expectedAbilities: ["afgøre, om et tegnet linjestykke fra et hjørne faktisk er en højde (starter i hjørnet, møder grundlinjen eller dens forlængelse i 90°)", "bruge en navngivet højde til at beregne arealet"],
  compatibleFamilyIds: ["triangle-basics.area-and-height.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_14_09);

export default context_hf_mat_c_14_09;
