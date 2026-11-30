import { eq, and, isNotNull } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  users,
  tracks,
  skills,
  lessons,
  trackLessonMappings,
  questionVersions,
  mockExamSessions,
  mockExamQuestions,
} from "@/lib/db/schema";
import { generateInstance } from "@/lib/practice/generate";
import { toClientQuestion, type ClientQuestion } from "@/lib/practice/service";

// Two instances per available template — not a literal official exam
// length (4-5 real hours), just a reasonably substantial mixed set given
// how many generator-backed topics actually exist right now. See the
// mock_exam_sessions table comment for why this is framed as a practice
// set, not an exam replica.
const INSTANCES_PER_TEMPLATE = 2;
const MINUTES_PER_QUESTION = 10;

export type MockExamAvailability = {
  trackId: string;
  level: "c" | "b" | "a";
  displayName: string;
  templateCount: number;
};

async function getAvailableTemplates(trackId: string) {
  return db
    .select({ template: questionVersions })
    .from(questionVersions)
    .innerJoin(skills, eq(skills.id, questionVersions.skillId))
    .innerJoin(lessons, eq(lessons.id, skills.lessonId))
    .innerJoin(trackLessonMappings, eq(trackLessonMappings.lessonId, lessons.id))
    .where(
      and(
        eq(trackLessonMappings.trackId, trackId),
        eq(trackLessonMappings.publicationStatus, "published"),
        isNotNull(questionVersions.generatorConfig),
      ),
    )
    .then((rows) => rows.map((r) => r.template));
}

/** stx C is deliberately excluded — the real curriculum has no written
 * exam at all for that level (see the oral-exam-prep feature for its
 * actual exam format instead). */
export async function getMockExamAvailability(userId: string): Promise<MockExamAvailability | null> {
  const [fullUser] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!fullUser?.trackId) return null;

  const [track] = await db.select().from(tracks).where(eq(tracks.id, fullUser.trackId)).limit(1);
  if (!track || track.programme !== "stx" || track.level === "c") return null;

  const templates = await getAvailableTemplates(track.id);
  if (templates.length === 0) return null;

  return { trackId: track.id, level: track.level as "b" | "a", displayName: track.displayName, templateCount: templates.length };
}

export type MockExamStart = {
  sessionId: string;
  durationMinutes: number;
  questions: { mockExamQuestionId: string; question: ClientQuestion }[];
};

export async function startMockExam(userId: string): Promise<MockExamStart | null> {
  const availability = await getMockExamAvailability(userId);
  if (!availability) return null;

  const templates = await getAvailableTemplates(availability.trackId);

  // Each generateInstance call creates its own independent new row (no
  // shared mutable state between them), so they're safe to run in
  // parallel rather than one-by-one — with up to ~8 instances, awaiting
  // them sequentially would mean a dozen-plus round trips to the DB before
  // the student sees a single question.
  const generationTasks: Promise<typeof questionVersions.$inferSelect>[] = [];
  for (const template of templates) {
    for (let i = 0; i < INSTANCES_PER_TEMPLATE; i++) {
      generationTasks.push(generateInstance(template, userId));
    }
  }
  const generated = await Promise.all(generationTasks);
  // Fisher-Yates — mixing topics rather than grouping all instances of the
  // same template back to back.
  for (let i = generated.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [generated[i], generated[j]] = [generated[j], generated[i]];
  }

  const durationMinutes = generated.length * MINUTES_PER_QUESTION;
  const [session] = await db
    .insert(mockExamSessions)
    .values({ userId, trackId: availability.trackId, durationMinutes })
    .returning();

  // One bulk insert instead of N sequential ones — same reasoning as above.
  // Matched back up by questionVersionId (unique per row) rather than by
  // array position: Postgres doesn't formally guarantee a multi-row
  // RETURNING preserves the input VALUES order, so trusting position here
  // could silently pair the wrong promptDa/config with the wrong row.
  const insertedRows = await db
    .insert(mockExamQuestions)
    .values(
      generated.map((g, i) => ({ mockExamSessionId: session.id, questionVersionId: g.id, sequenceNumber: i })),
    )
    .returning();

  const generatedByQuestionVersionId = new Map(generated.map((g) => [g.id, g]));
  const questions: MockExamStart["questions"] = insertedRows
    .slice()
    .sort((a, b) => a.sequenceNumber - b.sequenceNumber)
    .map((row) => {
      const g = generatedByQuestionVersionId.get(row.questionVersionId)!;
      return { mockExamQuestionId: row.id, question: toClientQuestion(g) };
    });

  return { sessionId: session.id, durationMinutes, questions };
}
