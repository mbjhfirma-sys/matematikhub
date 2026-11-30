/**
 * Populates the real written/oral exam-scope status on every STX
 * track_lesson_mapping row — these columns (written_exam_status,
 * oral_scope_status) already existed in the schema but every row was still
 * "unverified" (see src/lib/db/schema/lessons.ts). Grounded in the official
 * 2024-læreplan research — see docs/research_notes and docs/reports under
 * "STX matematik curriculum roadmap" — specifically:
 *
 * - stx C has NO written exam at all (purely oral), so every stx-c mapping
 *   is written_exam_status=excluded; everything mapped is oral-examinable.
 * - stx B: deskriptiv statistik (P01–P04) appears only in delprøve 1 (never
 *   delprøve 2) but IS written-examinable overall; binomial estimation/
 *   hypothesis-testing (P10/P11) is core B written-exam content (confirmed
 *   by a verbatim delprøve-2 sample task in the B-niveau vejledende
 *   enkeltopgaver).
 * - stx A: deskriptiv statistik is fully excluded from the written exam
 *   ("Ved den skriftlige prøve stilles ikke opgaver i deskriptiv
 *   statistik" — A-niveau vejledning §2.2.4). Binomial estimation/
 *   hypothesis-testing (P10/P11) is explicitly named as B-niveau content
 *   with "no natural continuation into A-niveau" and is therefore also
 *   excluded from A's written exam (B-niveau vejledning §3.1) — but basic
 *   combinatorics/stochastic-variable/binomial-distribution content
 *   (P05/P06/P08/P09) IS restated as A's own kernestof and stays
 *   written-examinable, as does the new A-only Normalfordelingen (P13).
 * - Oral exams at every level cover kernestof + supplerende stof broadly
 *   (the ≥8/≥11/≥14-question banks), so oral_scope_status is "examinable"
 *   for every mapped lesson at every level — no documented oral exclusion
 *   was found for any topic.
 *
 * Only touches stx-* tracks. hhx/htx tracks are left "unverified" — their
 * curricula haven't been researched yet, and guessing would be worse than
 * leaving them honestly unknown.
 */
import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import { tracks, trackLessonMappings, lessons } from "../src/lib/db/schema";

const DESCRIPTIVE_STATS_CODES = new Set(["P01", "P02", "P03", "P04"]);
const B_ONLY_INFERENCE_CODES = new Set(["P10", "P11"]);

function classify(level: "c" | "b" | "a", catalogueCode: string): { written: "examinable" | "excluded"; oral: "examinable" } {
  if (level === "c") {
    return { written: "excluded", oral: "examinable" };
  }
  if (DESCRIPTIVE_STATS_CODES.has(catalogueCode)) {
    return { written: level === "a" ? "excluded" : "examinable", oral: "examinable" };
  }
  if (level === "a" && B_ONLY_INFERENCE_CODES.has(catalogueCode)) {
    return { written: "excluded", oral: "examinable" };
  }
  return { written: "examinable", oral: "examinable" };
}

async function main() {
  const stxTracks = await db.select().from(tracks).where(eq(tracks.programme, "stx"));
  if (stxTracks.length === 0) throw new Error("No stx tracks found — run db:seed:catalogue first.");

  let updated = 0;
  for (const track of stxTracks) {
    const rows = await db
      .select({
        mappingId: trackLessonMappings.id,
        catalogueCode: lessons.catalogueCode,
        current: trackLessonMappings.writtenExamStatus,
      })
      .from(trackLessonMappings)
      .innerJoin(lessons, eq(lessons.id, trackLessonMappings.lessonId))
      .where(eq(trackLessonMappings.trackId, track.id));

    for (const row of rows) {
      const { written, oral } = classify(track.level, row.catalogueCode);
      await db
        .update(trackLessonMappings)
        .set({ writtenExamStatus: written, oralScopeStatus: oral })
        .where(and(eq(trackLessonMappings.id, row.mappingId)));
      updated++;
    }
    console.log(`${track.displayName}: classified ${rows.length} mappings.`);
  }

  console.log(`Done — ${updated} stx track_lesson_mappings rows updated.`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
