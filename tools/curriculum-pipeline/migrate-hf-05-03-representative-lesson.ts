/**
 * Fifth representative lesson for the "PLATFORM-WIDE EDUCATIONAL
 * EXPERIENCE AND CONTENT QUALITY OVERHAUL" directive's "fix the generic
 * structured_task architecture" priority — equations (HF-MAT-C-05-03,
 * "Ligningsregler og balanceprincippet").
 *
 * Asymmetric scope, confirmed by direct inspection before writing
 * anything: `equation-balance.preserve-equality.v1` (the teaching
 * activity) is registered and wired — safe to delete "Udforsk" for, since
 * `teaching_explore` synthesis is NEVER gated on any family's approval
 * (content-blocks.ts's own comment: "no answer key to protect, nothing
 * persisted"). But the lesson context's own named family,
 * `linear-equation.balance-principle.v1`, is NOT REGISTERED at all —
 * there is no dynamic family to replace the 6 "Selvstændig opgave"
 * blocks with, so they are LEFT UNCHANGED here. Deleting them without a
 * real replacement would be a pure loss, not a fix.
 *
 * "Guidet øvelse" was checked directly and found genuinely well-designed
 * (a real forward-then-backward walk through the balance principle,
 * matching the lesson's own "verify a solution by chaining inverse
 * operations" ability) — left unchanged, same discipline as every
 * representative lesson so far.
 *
 * The worked example adds the manuscript's own two points no
 * structured_task block stated explicitly: WHY both sides must change
 * (the "2x+6=14, only subtract from the left, wrongly get x=7" counter-
 * example — the exact scenario `EquationBalanceExplorer`'s own "what if
 * we forget the other side" demonstration already shows interactively),
 * and why multiplying/dividing by zero is never allowed.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/migrate-hf-05-03-representative-lesson.ts [--dry-run]
 */
import { eq, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, lessonContentBlockCompletions } from "../../src/lib/db/schema";

const CATALOGUE_CODE = "HF-MAT-C-05-03";

async function main() {
  const dryRun = process.argv.includes("--dry-run");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, CATALOGUE_CODE)).limit(1);
  if (!lesson) throw new Error(`${CATALOGUE_CODE} not found`);

  const blocks = await db.select().from(lessonContentBlocks).where(eq(lessonContentBlocks.lessonId, lesson.id));

  const workedExample = blocks.find((b) => b.titleDa === "Løst eksempel");
  const toDelete = blocks.filter((b) => b.titleDa === "Udforsk");

  if (!workedExample || toDelete.length !== 1) {
    throw new Error(`unexpected block shape for ${CATALOGUE_CODE}: workedExample=${!!workedExample} toDelete=${toDelete.length} (expected 1) — refusing to proceed on an assumption`);
  }

  const touchedIds = [workedExample.id, ...toDelete.map((b) => b.id)];
  const existingCompletions = await db.select().from(lessonContentBlockCompletions).where(inArray(lessonContentBlockCompletions.blockId, touchedIds));
  if (existingCompletions.length > 0) {
    throw new Error(`${existingCompletions.length} completion row(s) exist on blocks this script would delete/retype — refusing to touch real student history`);
  }

  console.log(`${CATALOGUE_CODE}: worked example -> real worked_example; deleting the redundant "Udforsk" block; adding 1 reasoning block. "Guidet øvelse" and the 6 "Selvstændig opgave" blocks left unchanged (no dynamic family registered yet).`);

  if (dryRun) {
    console.log("[dry-run] no rows written.");
    return;
  }

  await db
    .update(lessonContentBlocks)
    .set({
      blockType: "worked_example",
      content: {
        type: "worked_example",
        problemDa: "Løs 3x + 2 = 14 ved balanceprincippet, og forklar hvorfor man skal udføre den samme operation på BEGGE sider.",
        bodyDa:
          "Balanceprincippet: man må lægge til, trække fra, gange med eller dividere med samme tal på begge sider af en ligning, uden at ændre løsningen.\n\n" +
          "3x + 2 = 14 → træk 2 fra begge sider: 3x = 12 → dividér begge sider med 3: x = 4.\n\n" +
          "Hvorfor skal det være BEGGE sider? Hvis man kun ændrer én side, ændrer man ligningens løsning. Et modeksempel: i 2x + 6 = 14 giver det at trække 6 fra KUN venstre side fejlagtigt x = 7 i stedet for det korrekte x = 4 — tjek selv: 2 · 7 + 6 = 20, ikke 14.\n\n" +
          "Man må aldrig gange eller dividere med 0: ganger man begge sider med 0, bliver ligningen til 0 = 0, og al information om løsningen går tabt.",
      },
    })
    .where(eq(lessonContentBlocks.id, workedExample.id));

  await db.insert(lessonContentBlocks).values({
    lessonId: lesson.id,
    blockType: "knowledge_check",
    titleDa: "Forstå hvorfor",
    content: {
      type: "knowledge_check",
      promptDa: "Du løser 2x + 6 = 14 ved kun at trække 6 fra venstre side. Du får x = 7. Hvad er problemet?",
      options: [
        { id: "both-sides", textDa: "x = 7 er forkert — højre side skal også have 6 trukket fra, ellers ændres ligningens løsning", isCorrect: true },
        { id: "no-problem", textDa: "Der er intet problem, x = 7 er rigtig", isCorrect: false },
        { id: "wrong-operation", textDa: "Problemet er, at man skal lægge til i stedet for at trække fra", isCorrect: false },
      ],
      explanationDa:
        "Balanceprincippet kræver, at man udfører den SAMME operation på BEGGE sider. Her er kun venstre side ændret, så ligningen er ikke længere i balance. Tjek: sæt x = 7 ind i den oprindelige ligning: 2 · 7 + 6 = 20, ikke 14 — x = 7 er forkert. Den korrekte løsning er x = 4: 2 · 4 + 6 = 14.",
    },
    sortOrder: workedExample.sortOrder + 1,
    publicationStatus: "published",
  });

  await db.delete(lessonContentBlocks).where(inArray(lessonContentBlocks.id, toDelete.map((b) => b.id)));

  console.log("Done.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
