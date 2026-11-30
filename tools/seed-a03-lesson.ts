/**
 * Authors and publishes A03 (Potenser og rødder) on the lesson_content_blocks
 * engine — the second lesson in the pilot chapter, after A01. Mirrors
 * seed-a01-lesson.ts's structure and re-seeding behaviour.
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
    titleDa: "Introduktion: Potenser og rødder",
    content: { type: "video", durationMinutes: 6, videoUrl: null },
  },
  {
    blockType: "text_explanation",
    titleDa: "Hvad er en potens?",
    content: {
      type: "text_explanation",
      bodyDa:
        "aⁿ betyder, at a ganges med sig selv n gange. Fx er 2³ = 2 · 2 · 2 = 8. Her kaldes a grundtallet og n eksponenten. En rod er det omvendte af en potens: den n'te rod af a er det tal, der ganget med sig selv n gange giver a. Kvadratroden √a er det samme som a^(1/2).",
    },
  },
  {
    blockType: "definition",
    titleDa: null,
    content: {
      type: "definition",
      termDa: "Potensregnereglerne",
      definitionDa:
        "aᵐ · aⁿ = aᵐ⁺ⁿ (samme grundtal ganges: eksponenterne lægges sammen)\naᵐ / aⁿ = aᵐ⁻ⁿ\n(aᵐ)ⁿ = aᵐ·ⁿ (potens af potens: eksponenterne ganges)\na⁻ⁿ = 1/aⁿ\na^(1/n) = ⁿ√a",
    },
  },
  {
    blockType: "worked_example",
    titleDa: "Løst eksempel",
    content: {
      type: "worked_example",
      problemDa: "Reducér (2³ · 2⁵) / 2⁴",
      bodyDa:
        "Trin 1 — samme grundtal ganges, så eksponenterne lægges sammen: 2³ · 2⁵ = 2³⁺⁵ = 2⁸\nTrin 2 — division med samme grundtal: eksponenterne trækkes fra hinanden: 2⁸ / 2⁴ = 2⁸⁻⁴ = 2⁴\nTrin 3 — 2⁴ = 16",
    },
  },
  {
    blockType: "text_explanation",
    titleDa: "Typisk fejl: at gange eksponenter i stedet for at lægge dem sammen",
    content: {
      type: "text_explanation",
      bodyDa:
        "aᵐ · aⁿ og (aᵐ)ⁿ forveksles ofte. Når man ganger to potenser med samme grundtal, lægges eksponenterne sammen: aᵐ · aⁿ = aᵐ⁺ⁿ. Det er kun når man tager en potens af en potens, at eksponenterne ganges: (aᵐ)ⁿ = aᵐ·ⁿ. Fx er 3² · 3³ = 3⁵ = 243, mens (3²)³ = 3⁶ = 729 — to forskellige regler, to forskellige svar.",
    },
  },
  {
    blockType: "quiz_set",
    titleDa: "Tjek din forståelse",
    content: {
      type: "quiz_set",
      questions: [
        {
          id: "multiply-same-base",
          promptDa: "Hvad er 2³ · 2⁴?",
          options: [
            { id: "a", textDa: "2⁷", isCorrect: true },
            { id: "b", textDa: "2¹²", isCorrect: false },
            { id: "c", textDa: "4⁷", isCorrect: false },
            { id: "d", textDa: "2¹", isCorrect: false },
          ],
          explanationDa: "Samme grundtal ganges: eksponenterne lægges sammen. 2³ · 2⁴ = 2³⁺⁴ = 2⁷.",
        },
        {
          id: "power-of-power",
          promptDa: "Hvad er (3²)³?",
          options: [
            { id: "a", textDa: "3⁵", isCorrect: false },
            { id: "b", textDa: "3⁶", isCorrect: true },
            { id: "c", textDa: "3⁸", isCorrect: false },
            { id: "d", textDa: "2⁶", isCorrect: false },
          ],
          explanationDa: "Potens af potens: eksponenterne ganges, ikke lægges sammen. (3²)³ = 3²·³ = 3⁶ = 729.",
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
        "Ved multiplikation af potenser med samme grundtal lægges eksponenterne sammen. Ved potens af en potens ganges eksponenterne. En rod er det omvendte af en potens, og kan altid skrives som en potens med en brøkeksponent.",
    },
  },
];

async function main() {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "A03")).limit(1);
  if (!lesson) {
    throw new Error("A03 not found in lessons — run `npm run db:seed:catalogue` first.");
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
    `A03 published: ${BLOCKS.length} content blocks (re)seeded; mappings published across ${publishedCount}/${allTracks.length} tracks.`,
  );
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
