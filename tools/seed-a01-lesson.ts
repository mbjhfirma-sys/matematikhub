/**
 * Authors and publishes A01 (Tal og regnehierarki) on the
 * lesson_content_blocks engine, in the step-path shape (video intro, reading
 * steps, one bundled quiz_set) rather than the legacy fixed
 * explanationDa/workedExampleDa/exploreGeogebraConfig fields on `lessons`.
 * See src/components/lessons/LessonStepPath.tsx for how these render as a
 * step-through sequence instead of one scrollable page.
 *
 * No interactive_explore block — regnehierarki is a procedural rule, not
 * something a graph meaningfully visualizes, so that block type is skipped
 * rather than forced in.
 *
 * Re-running this replaces A01's blocks wholesale (delete + reinsert) —
 * authored content, safe to overwrite on reseed, unlike user data.
 */
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import {
  lessons,
  tracks,
  trackLessonMappings,
  lessonContentBlocks,
  type LessonContentBlockContent,
} from "../src/lib/db/schema";

const BLOCKS: { blockType: LessonContentBlockContent["type"]; titleDa: string | null; content: LessonContentBlockContent }[] = [
  {
    blockType: "video",
    titleDa: "Introduktion: Regnehierarkiet",
    content: { type: "video", durationMinutes: 5, videoUrl: null },
  },
  {
    blockType: "text_explanation",
    titleDa: "Hvorfor har vi et regnehierarki?",
    content: {
      type: "text_explanation",
      bodyDa:
        "Et udtryk som 2 + 3 · 4 kunne i princippet beregnes på to forskellige måder — og de giver to forskellige svar (20 eller 14). For at alle regner det samme udtryk ud til det samme svar, har matematikken en fast regel for, i hvilken rækkefølge regnearterne skal udføres. Den regel kaldes regnehierarkiet.",
    },
  },
  {
    blockType: "definition",
    titleDa: null,
    content: {
      type: "definition",
      termDa: "Regnehierarkiet",
      definitionDa:
        "1) Parenteser udføres først — det inderste parentes først.\n2) Potenser og rødder udføres dernæst.\n3) Multiplikation og division udføres derefter, fra venstre mod højre.\n4) Addition og subtraktion udføres til sidst, fra venstre mod højre.",
    },
  },
  {
    blockType: "worked_example",
    titleDa: "Løst eksempel",
    content: {
      type: "worked_example",
      problemDa: "Beregn 3 + 4 · (2³ − 5)",
      bodyDa:
        "Trin 1 — parentesen først: 2³ − 5 = 8 − 5 = 3\nTrin 2 — nu står der 3 + 4 · 3. Multiplikation før addition: 4 · 3 = 12\nTrin 3 — til sidst additionen: 3 + 12 = 15",
    },
  },
  {
    blockType: "text_explanation",
    titleDa: "Typisk fejl: minus og potens",
    content: {
      type: "text_explanation",
      bodyDa:
        "−2² og (−2)² er ikke det samme. Uden parentes hører minusset ikke med i det, der skal i anden — potensen beregnes først: −2² = −(2²) = −4. Med parentes er det hele −2, der skal i anden: (−2)² = (−2) · (−2) = 4.",
    },
  },
  {
    blockType: "quiz_set",
    titleDa: "Tjek din forståelse",
    content: {
      type: "quiz_set",
      questions: [
        {
          id: "basic",
          promptDa: "Hvad er 2 + 3 · 4?",
          options: [
            { id: "a", textDa: "20", isCorrect: false },
            { id: "b", textDa: "14", isCorrect: true },
            { id: "c", textDa: "24", isCorrect: false },
            { id: "d", textDa: "9", isCorrect: false },
          ],
          explanationDa: "Multiplikation udføres før addition: 3 · 4 = 12, og derefter 2 + 12 = 14.",
        },
        {
          id: "sign",
          promptDa: "Hvad er −2²?",
          options: [
            { id: "a", textDa: "4", isCorrect: false },
            { id: "b", textDa: "−4", isCorrect: true },
            { id: "c", textDa: "−2", isCorrect: false },
            { id: "d", textDa: "2", isCorrect: false },
          ],
          explanationDa:
            "Potensen beregnes før det ledende minus: −2² = −(2²) = −4. Svaret 4 ville kun være rigtigt, hvis opgaven havde stået som (−2)².",
        },
      ],
    },
  },
  {
    blockType: "summary",
    titleDa: null,
    content: {
      type: "summary",
      bodyDa:
        "Regnehierarkiet sikrer, at alle regner et udtryk ud på samme måde: parenteser → potenser/rødder → multiplikation/division → addition/subtraktion. Vær særligt opmærksom på udtryk med et ledende minus foran en potens.",
    },
  },
];

async function main() {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "A01")).limit(1);
  if (!lesson) {
    throw new Error("A01 not found in lessons — run `npm run db:seed:catalogue` first.");
  }

  await db.update(lessons).set({ status: "published" }).where(eq(lessons.id, lesson.id));

  await db.delete(lessonContentBlocks).where(eq(lessonContentBlocks.lessonId, lesson.id));
  await db.insert(lessonContentBlocks).values(
    BLOCKS.map((block, i) => ({
      lessonId: lesson.id,
      blockType: block.blockType,
      titleDa: block.titleDa,
      content: block.content,
      sortOrder: i,
      publicationStatus: "published" as const,
    })),
  );

  const allTracks = await db.select().from(tracks);
  const mappings = await db
    .select()
    .from(trackLessonMappings)
    .where(eq(trackLessonMappings.lessonId, lesson.id));
  let publishedCount = 0;
  for (const track of allTracks) {
    const mapping = mappings.find((m) => m.trackId === track.id);
    if (mapping) {
      await db
        .update(trackLessonMappings)
        .set({ publicationStatus: "published" })
        .where(eq(trackLessonMappings.id, mapping.id));
      publishedCount++;
    }
  }

  console.log(
    `A01 published: ${BLOCKS.length} content blocks (re)seeded; mappings published across ${publishedCount}/${allTracks.length} tracks.`,
  );
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
