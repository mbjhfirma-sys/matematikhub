/**
 * Ninth representative lesson for the "PLATFORM-WIDE EDUCATIONAL
 * EXPERIENCE AND CONTENT QUALITY OVERHAUL" directive's "fix the generic
 * structured_task architecture" priority — geometry and trigonometry
 * (HF-MAT-C-17-07, "Sinus i en retvinklet trekant").
 *
 * A third kind of starting point, distinct from every earlier
 * representative lesson: this one was never imported through the
 * generic package pipeline at all — it is HAND-AUTHORED, using the
 * dedicated `triangle_task` content kind (a real, bespoke content-block
 * type with its own real `TriangleBoard` diagram and its own validation/
 * explanation logic in `src/lib/validation/triangle-task.ts`), not the
 * generic `structured_task` this whole effort has been fixing elsewhere.
 * Confirmed directly: 2 published `triangle_task` blocks ("Udforsk: find
 * siden a med sinus", "Prøv selv: en større hypotenuse" — both already
 * meaningfully, specifically titled, not generic) plus 4 DRAFT
 * "Genereret øvelse (seed: N)" blocks (unpublished, not visible to any
 * student — left untouched here; their origin and purpose are unclear
 * and unrelated to this fix, so deleting them is out of scope).
 *
 * This lesson had zero worked-example and zero reasoning steps, so —
 * like HF-MAT-C-08-02 — the fix here is purely ADDITIVE. The worked
 * example and reasoning check both target the lesson's own central
 * concept: "ensvinklede trekanter bevarer samme forholdstal, uanset
 * trekantens størrelse" — the manuscript's own two matching examples
 * (A=30°, c=10→a=5 vs. A=30°, c=16→a=8: same angle, different size,
 * same sin(A) ratio).
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/migrate-hf-17-07-representative-lesson.ts [--dry-run]
 */
import { eq } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks } from "../../src/lib/db/schema";

const CATALOGUE_CODE = "HF-MAT-C-17-07";

async function main() {
  const dryRun = process.argv.includes("--dry-run");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, CATALOGUE_CODE)).limit(1);
  if (!lesson) throw new Error(`${CATALOGUE_CODE} not found`);

  const blocks = await db.select().from(lessonContentBlocks).where(eq(lessonContentBlocks.lessonId, lesson.id));
  const alreadyExists = blocks.some((b) => b.titleDa === "Løst eksempel" || b.titleDa === "Forstå hvorfor");
  if (alreadyExists) {
    throw new Error(`${CATALOGUE_CODE} already has a "Løst eksempel" or "Forstå hvorfor" block — refusing to assume this is still the pre-fix shape`);
  }
  const videoBlock = blocks.find((b) => b.blockType === "video");
  if (!videoBlock) throw new Error(`${CATALOGUE_CODE} has no video block — unexpected shape, refusing to proceed on an assumption`);
  const maxSortOrder = blocks.reduce((max, b) => Math.max(max, b.sortOrder), 0);

  console.log(`${CATALOGUE_CODE}: adding 1 worked_example and 1 reasoning knowledge_check (purely additive — nothing deleted or converted).`);

  if (dryRun) {
    console.log("[dry-run] no rows written.");
    return;
  }

  await db.insert(lessonContentBlocks).values([
    {
      lessonId: lesson.id,
      blockType: "worked_example",
      titleDa: "Løst eksempel",
      content: {
        type: "worked_example",
        problemDa: "I en retvinklet trekant er vinkel A = 30°, og hypotenusen c = 10 cm. Find den modstående katete a.",
        bodyDa:
          "sin(A) = modstående katete / hypotenuse, så sin(30°) = a / 10.\n\n" +
          "Isolér a ved at gange begge sider med 10: a = sin(30°) · 10 = 0,5 · 10 = 5 cm.\n\n" +
          "Hvis hypotenusen i stedet var 16 cm (samme vinkel A = 30°, men en større trekant), ville man få a = sin(30°) · 16 = 0,5 · 16 = 8 cm. Forholdet a/c = sin(30°) = 0,5 er det SAMME i begge trekanter — det er netop pointen med ensvinklede trekanter: forholdstallet (sinusværdien) afhænger kun af vinklen, ikke af trekantens størrelse.\n\n" +
          "Et tjek med en anden vinkel: A = 60°, c = 10 cm giver a = sin(60°) · 10 ≈ 0,866 · 10 ≈ 8,66 cm.",
      },
      sortOrder: maxSortOrder + 1,
      publicationStatus: "published",
    },
    {
      lessonId: lesson.id,
      blockType: "knowledge_check",
      titleDa: "Forstå hvorfor",
      content: {
        type: "knowledge_check",
        promptDa: "To retvinklede trekanter har begge vinklen A = 30°, men den ene er dobbelt så stor som den anden. Er sin(30°) forskellig i de to trekanter?",
        options: [
          { id: "same-ratio", textDa: "Nej — sinusværdien afhænger kun af vinklen, ikke af trekantens størrelse", isCorrect: true },
          { id: "bigger-is-more", textDa: "Ja — den større trekant har en større sinusværdi", isCorrect: false },
          { id: "depends-on-size", textDa: "Ja, men kun hvis hypotenusen er over 10 cm", isCorrect: false },
        ],
        explanationDa:
          "Ensvinklede trekanter (samme vinkler) bevarer samme forholdstal mellem siderne, uanset størrelse. sin(30°) = modstående katete / hypotenuse er altid 0,5, uanset om trekanten er lille eller stor — begge sider (katete og hypotenuse) skaleres med samme faktor, så forholdet mellem dem forbliver uændret.",
      },
      sortOrder: maxSortOrder + 2,
      publicationStatus: "published",
    },
  ]);

  console.log("Done.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
