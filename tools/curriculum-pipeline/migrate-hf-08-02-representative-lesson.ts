/**
 * Seventh representative lesson for the "PLATFORM-WIDE EDUCATIONAL
 * EXPERIENCE AND CONTENT QUALITY OVERHAUL" directive's "fix the generic
 * structured_task architecture" priority — financial mathematics
 * (HF-MAT-C-08-02, "Rentes rente").
 *
 * A genuinely different starting point from every representative lesson
 * so far: this lesson was NEVER imported through the generic
 * structured_task package pipeline — confirmed directly, it has exactly
 * ONE stored content block (the video), with everything else (the real,
 * already-ANIMATED `interest-timeline.compound-growth.v1` teaching
 * activity, and the already-approved, already-misconception-hooked
 * `interest-compound.year-by-year.v1` dynamic family) synthesized
 * automatically. There is nothing generic to delete or convert here —
 * this script is purely ADDITIVE, filling in the "worked example" and
 * "reasoning" activity types this lesson had zero of.
 *
 * The reasoning check deliberately targets the manuscript's SECOND
 * worked example (comparing letting interest compound vs. withdrawing it
 * each year), not its first — the first ("rentebeløbet differs each year
 * even at a fixed rate") is already covered by both the family's own
 * existing misconception hook AND the teaching activity's own simple-
 * vs-compound comparison bars, so a new check on it would be redundant,
 * not a genuine addition.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/migrate-hf-08-02-representative-lesson.ts [--dry-run]
 */
import { eq } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks } from "../../src/lib/db/schema";

const CATALOGUE_CODE = "HF-MAT-C-08-02";

async function main() {
  const dryRun = process.argv.includes("--dry-run");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, CATALOGUE_CODE)).limit(1);
  if (!lesson) throw new Error(`${CATALOGUE_CODE} not found`);

  const blocks = await db.select().from(lessonContentBlocks).where(eq(lessonContentBlocks.lessonId, lesson.id));
  const existingNonVideo = blocks.filter((b) => b.blockType !== "video");
  if (existingNonVideo.length > 0) {
    throw new Error(`${CATALOGUE_CODE} already has ${existingNonVideo.length} non-video block(s) — refusing to assume this is still video-only`);
  }
  const videoBlock = blocks.find((b) => b.blockType === "video");
  if (!videoBlock) throw new Error(`${CATALOGUE_CODE} has no video block — unexpected shape, refusing to proceed on an assumption`);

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
        problemDa: "1000 kr. står til 10 % rente om året. Følg kapitalens udvikling år for år over 3 år.",
        bodyDa:
          "År 1: 1000 kr + 10 % af 1000 kr = 1000 + 100 = 1100 kr.\n" +
          "År 2: 1100 kr + 10 % af 1100 kr = 1100 + 110 = 1210 kr.\n" +
          "År 3: 1210 kr + 10 % af 1210 kr = 1210 + 121 = 1331 kr.\n\n" +
          "Bemærk, at rentebeløbet (100 kr, så 110 kr, så 121 kr) IKKE er det samme hvert år, selv om rentesatsen (10 %) er fast — det er fordi renten beregnes af den AKTUELLE kapital, som allerede indeholder tidligere års renter. Det er selve rentes-rente-effekten.\n\n" +
          "Sammenlign med at hæve renten hvert år i stedet for at lade den stå: af 200 kr @ 10 % ville man få 20 kr i rente hvert år i 3 år, altså 200 + 3 · 20 = 260 kr i alt. Men hvis man i stedet lader renten stå og blive en del af kapitalen, ender man på 200 → 220 → 242 → 266,20 kr — en forskel på 266,20 − 260 = 6,20 kr, som er selve rentes-rente-effekten.",
      },
      sortOrder: videoBlock.sortOrder + 1,
      publicationStatus: "published",
    },
    {
      lessonId: lesson.id,
      blockType: "knowledge_check",
      titleDa: "Forstå hvorfor",
      content: {
        type: "knowledge_check",
        promptDa:
          "200 kr. vokser til 266,20 kr. efter 3 år, når renten (10 %/år) bliver stående og lagt til kapitalen. Men hæver man i stedet renten hvert år, ender man kun på 260 kr. Hvorfor er der en forskel?",
        options: [
          { id: "compound-effect", textDa: "Fordi renten, når den bliver stående, selv begynder at give rente — det er selve rentes-rente-effekten", isCorrect: true },
          { id: "calculation-error", textDa: "Fordi der er sket en beregningsfejl et af stederne", isCorrect: false },
          { id: "no-difference", textDa: "Der er ingen reel forskel — begge metoder giver samme totale rentebeløb over tid", isCorrect: false },
        ],
        explanationDa:
          "Når renten bliver stående, lægges den til kapitalen og giver SELV rente i de følgende år — det er rentes-rente-effekten. Hæver man i stedet renten hvert år, beregnes hvert års rente kun af den oprindelige startkapital (200 kr), så kapitalen vokser lineært i stedet for eksponentielt. Forskellen, 266,20 − 260 = 6,20 kr, er værdien af selve rentes-rente-effekten over disse 3 år.",
      },
      sortOrder: videoBlock.sortOrder + 2,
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
