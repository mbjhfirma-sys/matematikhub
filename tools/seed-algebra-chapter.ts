/**
 * Pilot chapter for the Algebra category — currently A01 and A03, the two
 * lessons actually built on the content-block/step-path engine. See
 * src/lib/lessons/chapters.ts and the Courses page for how this surfaces.
 * Re-running this is idempotent: it upserts the chapter by title within the
 * category, and CHAPTER_LESSON_CODES is the full membership each time (so
 * adding a code here and re-running is how a new Afsnit joins the chapter).
 */
import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons, chapters } from "../src/lib/db/schema";

const CATEGORY = "Algebra";
const CHAPTER_TITLE = "Kapitel 1: Tal og regneregler";
const CHAPTER_DESCRIPTION =
  "De grundlæggende regneregler, der resten af algebraen bygger på. Flere afsnit kommer løbende til.";
const CHAPTER_LESSON_CODES = ["A01", "A03"];

async function main() {
  const [existing] = await db
    .select()
    .from(chapters)
    .where(and(eq(chapters.category, CATEGORY), eq(chapters.titleDa, CHAPTER_TITLE)))
    .limit(1);

  const chapter =
    existing ??
    (
      await db
        .insert(chapters)
        .values({ category: CATEGORY, titleDa: CHAPTER_TITLE, descriptionDa: CHAPTER_DESCRIPTION, sortOrder: 0 })
        .returning()
    )[0];

  for (const code of CHAPTER_LESSON_CODES) {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, code)).limit(1);
    if (!lesson) throw new Error(`${code} not found — run \`npm run db:seed:catalogue\` first.`);
    await db.update(lessons).set({ chapterId: chapter.id }).where(eq(lessons.id, lesson.id));
  }

  console.log(
    `Chapter "${CHAPTER_TITLE}" ready (${chapter.id}); ${CHAPTER_LESSON_CODES.join(", ")} assigned to it.`,
  );
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
