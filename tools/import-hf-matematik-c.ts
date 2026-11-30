/**
 * Imports the complete HF Matematik C manuscript catalogue (287 underemner
 * across 24 hovedemner) from tools/data/hf-matematik-c-287.json — extracted
 * from the client-provided workbook
 * "HF_Matematik_C_manuskripter_287_faerdig.xlsx" (sheet "Underemner").
 *
 * Unlike seed-curriculum-catalogue.ts (a bare draft skeleton for later
 * authoring), this is real finished content — every row already has a full
 * narration manuscript — so lessons and their track mapping are published
 * directly, same as the one-off seed-a01/a03-lesson.ts tools.
 *
 * Each underemne becomes one lesson with a single `video` content block
 * (videoUrl: null) on the lesson_content_blocks step-path engine — the real
 * video (Remotion production, see sheet "Videoproduktion") isn't rendered
 * yet, so this renders the existing honest "coming soon" placeholder rather
 * than a fake player.
 *
 * The manuscript itself is NOT shown to students as a reading step — it's a
 * video narration script (written for someone pointing at a board: "her på
 * tavlen...", "jeg tegner..."), not prose meant to be read silently, and it
 * reads as confusing, unpolished text on its own. It stays in
 * tools/data/hf-matematik-c-287.json purely as source material for hand
 * -authoring each lesson's real exercises (see
 * tools/seed-hf-01-01-exercises.ts for the pattern), the same way a lesson
 * script would inform a human author — never inserted into the DB verbatim.
 *
 * No quiz/knowledge-check content is fabricated here either — the workbook
 * supplies no questions, so lessons intentionally get no `skills` row (there
 * is nothing to practise) until a lesson is hand-enriched like 01-01.
 *
 * Re-running this is idempotent: tracks/chapters/lessons are upserted by
 * their natural key (displayName / category+title / catalogueCode), and a
 * lesson's content blocks are replaced wholesale on every run.
 */
import { readFileSync } from "fs";
import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import {
  curriculumVersions,
  tracks,
  chapters,
  lessons,
  lessonContentBlocks,
  trackLessonMappings,
  type activityKeyEnum,
  type LessonContentBlockContent,
} from "../src/lib/db/schema";

type ActivityKey = (typeof activityKeyEnum.enumValues)[number];

type ManuscriptRow = {
  videoId: string;
  hovedemneNr: number;
  hovedemne: string;
  underemne: string;
  laeringsmaal: string;
  manuskrift: string;
};

const CATEGORY = "HF Matematik C";
const TRACK_DISPLAY_NAME = "HF Matematik C";
const CURRICULUM_VERSION_LABEL = "hf-c-manuskript-v1";

// Decorative preview type only (src/components/lessons/PreviewActivity.tsx)
// — not load-bearing, just picks a sensible icon/preview per hovedemne.
const ACTIVITY_KEY_BY_HOVEDEMNE_NR: Record<number, ActivityKey> = {
  1: "W", 2: "W", 3: "W", 4: "W", 5: "W", 6: "W",
  7: "M", 8: "M",
  9: "G", 10: "G", 11: "G", 12: "W", 13: "D",
  14: "G", 15: "G", 16: "G", 17: "G", 18: "G",
  19: "D", 20: "D", 21: "D", 22: "D",
  23: "E", 24: "W",
};

const WORDS_PER_MINUTE = 130;

function estimateDurationMinutes(manuskrift: string): number {
  const words = manuskrift.split(/\s+/).filter(Boolean).length;
  return Math.max(4, Math.round(words / WORDS_PER_MINUTE));
}

async function main() {
  const rows: ManuscriptRow[] = JSON.parse(
    readFileSync(new URL("./data/hf-matematik-c-287.json", import.meta.url), "utf-8"),
  );
  if (rows.length !== 287) throw new Error(`Expected 287 rows, found ${rows.length}`);

  const [curriculumVersion] = await db
    .insert(curriculumVersions)
    .values({ label: CURRICULUM_VERSION_LABEL, effectiveFrom: new Date() })
    .onConflictDoNothing({ target: curriculumVersions.label })
    .returning();
  const cv =
    curriculumVersion ??
    (await db.select().from(curriculumVersions).where(eq(curriculumVersions.label, CURRICULUM_VERSION_LABEL)).limit(1))[0];

  let [track] = await db.select().from(tracks).where(eq(tracks.displayName, TRACK_DISPLAY_NAME)).limit(1);
  if (!track) {
    [track] = await db
      .insert(tracks)
      .values({
        programme: "hf",
        level: "c",
        curriculumVersionId: cv.id,
        displayName: TRACK_DISPLAY_NAME,
        // Not an official ministerial document — the workbook itself says so
        // ("ikke en officiel ministeriel emneliste") — so no sourceUrl is
        // claimed here, unlike the STX/HHX/HTX tracks in
        // seed-curriculum-catalogue.ts, which cite real uvm.dk PDFs.
        sourceUrl: null,
      })
      .returning();
  }

  // One chapter per hovedemne, in sheet order.
  const hovedemner = [...new Map(rows.map((r) => [r.hovedemneNr, r.hovedemne])).entries()].sort((a, b) => a[0] - b[0]);
  const chapterIdByNr = new Map<number, string>();
  for (const [nr, titleDa] of hovedemner) {
    const [existing] = await db
      .select()
      .from(chapters)
      .where(and(eq(chapters.category, CATEGORY), eq(chapters.titleDa, titleDa)))
      .limit(1);
    const chapter =
      existing ??
      (await db.insert(chapters).values({ category: CATEGORY, titleDa, sortOrder: nr }).returning())[0];
    chapterIdByNr.set(nr, chapter.id);
  }

  let insertedLessons = 0;
  let updatedLessons = 0;
  let sortOrder = 0;
  for (const row of rows) {
    const chapterId = chapterIdByNr.get(row.hovedemneNr)!;
    const activityKey = ACTIVITY_KEY_BY_HOVEDEMNE_NR[row.hovedemneNr] ?? "W";

    let [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, row.videoId)).limit(1);
    if (!lesson) {
      [lesson] = await db
        .insert(lessons)
        .values({
          catalogueCode: row.videoId,
          titleDa: row.underemne,
          objectiveDa: row.laeringsmaal,
          category: CATEGORY,
          activityKey,
          status: "published",
          chapterId,
        })
        .returning();
      insertedLessons++;
    } else {
      [lesson] = await db
        .update(lessons)
        .set({
          titleDa: row.underemne,
          objectiveDa: row.laeringsmaal,
          category: CATEGORY,
          activityKey,
          status: "published",
          chapterId,
        })
        .where(eq(lessons.id, lesson.id))
        .returning();
      updatedLessons++;
    }

    // A lesson that's been hand-enriched with real graded content (e.g.
    // tools/seed-hf-01-01-exercises.ts) owns its own content blocks from then
    // on — same convention as seed-a01-lesson.ts taking over from the bare
    // catalogue seed. Checking for quiz_set/knowledge_check specifically
    // (not just "anything other than video") matters here: a leftover
    // text_explanation block from an earlier version of this importer is
    // NOT hand-authored enrichment, and must still get cleaned up below.
    const existingBlocks = await db
      .select({ blockType: lessonContentBlocks.blockType })
      .from(lessonContentBlocks)
      .where(eq(lessonContentBlocks.lessonId, lesson.id));
    const isHandEnriched = existingBlocks.some((b) => b.blockType === "quiz_set" || b.blockType === "knowledge_check");

    if (!isHandEnriched) {
      const content: LessonContentBlockContent = {
        type: "video",
        durationMinutes: estimateDurationMinutes(row.manuskrift),
        videoUrl: null,
      };
      await db.delete(lessonContentBlocks).where(eq(lessonContentBlocks.lessonId, lesson.id));
      await db.insert(lessonContentBlocks).values({
        lessonId: lesson.id,
        blockType: "video",
        titleDa: null,
        content,
        sortOrder: 0,
        publicationStatus: "published",
      });
    }

    const [existingMapping] = await db
      .select()
      .from(trackLessonMappings)
      .where(and(eq(trackLessonMappings.trackId, track.id), eq(trackLessonMappings.lessonId, lesson.id)))
      .limit(1);
    const mappingValues = {
      category: row.hovedemneNr === 24 ? ("supplementary" as const) : ("core_area_decomposition" as const),
      publicationStatus: "published" as const,
      sortOrder,
    };
    if (existingMapping) {
      await db.update(trackLessonMappings).set(mappingValues).where(eq(trackLessonMappings.id, existingMapping.id));
    } else {
      await db.insert(trackLessonMappings).values({ trackId: track.id, lessonId: lesson.id, ...mappingValues });
    }
    sortOrder++;
  }

  console.log(
    `HF Matematik C import done: ${hovedemner.length} chapters, ${insertedLessons} lessons inserted + ${updatedLessons} updated, ${rows.length} content-block pairs (re)written, track "${TRACK_DISPLAY_NAME}" (${track.id}).`,
  );
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
