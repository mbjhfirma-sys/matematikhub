/**
 * R02 (Reparation/remedial) was never added to any track's curriculum
 * roster in seed-curriculum-catalogue.ts's TRACK_LESSON_CODES — in fact
 * none of R01-R04 were, which left all four completely unreachable from
 * Courses for every track. That's a separate, broader gap (does R01/R03/R04
 * belong on every track too?) left for a deliberate decision later; this
 * only adds the one mapping this round-bank pilot actually needs.
 * category: "support" (not core_area_decomposition) since this is homegrown
 * scaffolding, not a sourced kernestof item — sourceRecordId stays null,
 * honestly, rather than attributing it to a UVM source it doesn't have.
 */
import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons, tracks, trackLessonMappings } from "../src/lib/db/schema";

async function main() {
  const [r02] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "R02")).limit(1);
  if (!r02) throw new Error("R02 not found — run `npm run db:seed:catalogue` first.");

  const allTracks = await db.select().from(tracks);
  let created = 0;

  for (const track of allTracks) {
    const [existing] = await db
      .select({ id: trackLessonMappings.id })
      .from(trackLessonMappings)
      .where(and(eq(trackLessonMappings.trackId, track.id), eq(trackLessonMappings.lessonId, r02.id)))
      .limit(1);
    if (existing) continue;

    const mappingsForTrack = await db
      .select({ sortOrder: trackLessonMappings.sortOrder })
      .from(trackLessonMappings)
      .where(eq(trackLessonMappings.trackId, track.id));
    const nextSortOrder = mappingsForTrack.length > 0 ? Math.max(...mappingsForTrack.map((m) => m.sortOrder)) + 1 : 0;

    await db.insert(trackLessonMappings).values({
      trackId: track.id,
      lessonId: r02.id,
      category: "support",
      publicationStatus: "published",
      sortOrder: nextSortOrder,
    });
    created++;
  }

  console.log(`R02 mapped and published across ${created} tracks that were missing it.`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
