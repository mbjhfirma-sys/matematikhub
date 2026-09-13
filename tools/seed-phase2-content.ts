import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import {
  subjects,
  gradeLevels,
  topics,
  lessons,
  lessonVideos,
  quizzes,
  questions,
} from "../src/lib/db/schema";

// Placeholder only: a stable, openly-licensed (CC) sample MP4 commonly used
// for testing HTML5 video players. Replace with a real hosted lesson video.
const PLACEHOLDER_VIDEO_URL =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

async function main() {
  const [matematik] = await db
    .select()
    .from(subjects)
    .where(eq(subjects.slug, "matematik"))
    .limit(1);
  if (!matematik) {
    throw new Error("Matematik subject not found — run `npm run db:seed` first.");
  }

  const [grade6] = await db
    .select()
    .from(gradeLevels)
    .where(eq(gradeLevels.key, "6"))
    .limit(1);
  if (!grade6) {
    throw new Error("Grade level '6' not found — run `npm run db:seed` first.");
  }

  let [topic] = await db
    .select()
    .from(topics)
    .where(
      and(
        eq(topics.subjectId, matematik.id),
        eq(topics.gradeLevelId, grade6.id),
        eq(topics.slug, "broeker"),
      ),
    )
    .limit(1);

  if (!topic) {
    [topic] = await db
      .insert(topics)
      .values({
        subjectId: matematik.id,
        gradeLevelId: grade6.id,
        slug: "broeker",
        titleDa: "Brøker",
        descriptionDa:
          "Introduktion til brøker: forkortelse, sammenligning og regning med brøker.",
        sortOrder: 1,
        difficultyLevel: 1,
      })
      .returning();
  }

  let [lesson] = await db
    .select()
    .from(lessons)
    .where(eq(lessons.topicId, topic.id))
    .limit(1);

  if (!lesson) {
    [lesson] = await db
      .insert(lessons)
      .values({
        topicId: topic.id,
        titleDa: "Introduktion til brøker",
        descriptionDa:
          "Lær hvad en brøk er, og hvordan du lægger dem sammen og trækker dem fra hinanden.",
        sortOrder: 1,
      })
      .returning();
  }

  const [existingVideo] = await db
    .select()
    .from(lessonVideos)
    .where(eq(lessonVideos.lessonId, lesson.id))
    .limit(1);

  if (!existingVideo) {
    await db.insert(lessonVideos).values({
      lessonId: lesson.id,
      videoUrl: PLACEHOLDER_VIDEO_URL,
    });
  }

  let [quiz] = await db
    .select()
    .from(quizzes)
    .where(eq(quizzes.topicId, topic.id))
    .limit(1);

  if (!quiz) {
    [quiz] = await db
      .insert(quizzes)
      .values({
        topicId: topic.id,
        titleDa: "Quiz: Brøker",
        questionsPerAttempt: 5,
      })
      .returning();
  }

  const existingQuestions = await db
    .select({ id: questions.id })
    .from(questions)
    .where(eq(questions.quizId, quiz.id));

  if (existingQuestions.length === 0) {
    await db.insert(questions).values([
      {
        quizId: quiz.id,
        promptDa: "Hvad er 1/2 + 1/4?",
        difficulty: 1,
        choices: [
          { id: "a", text: "3/4" },
          { id: "b", text: "2/6" },
          { id: "c", text: "1/6" },
          { id: "d", text: "2/4" },
        ],
        answerKey: { correctOptionId: "a" },
      },
      {
        quizId: quiz.id,
        promptDa: "Hvilken brøk er størst: 3/8 eller 1/2?",
        difficulty: 1,
        choices: [
          { id: "a", text: "3/8" },
          { id: "b", text: "1/2" },
          { id: "c", text: "De er lige store" },
          { id: "d", text: "Kan ikke afgøres" },
        ],
        answerKey: { correctOptionId: "b" },
      },
      {
        quizId: quiz.id,
        promptDa: "Forkort brøken 4/8 mest muligt.",
        difficulty: 1,
        choices: [
          { id: "a", text: "1/2" },
          { id: "b", text: "2/4" },
          { id: "c", text: "4/8" },
          { id: "d", text: "1/4" },
        ],
        answerKey: { correctOptionId: "a" },
      },
      {
        quizId: quiz.id,
        promptDa: "Hvad er 2/3 af 9?",
        difficulty: 2,
        choices: [
          { id: "a", text: "6" },
          { id: "b", text: "3" },
          { id: "c", text: "9" },
          { id: "d", text: "4" },
        ],
        answerKey: { correctOptionId: "a" },
      },
      {
        quizId: quiz.id,
        promptDa: "Hvad er 1/4 skrevet som decimaltal?",
        difficulty: 1,
        choices: [
          { id: "a", text: "0,25" },
          { id: "b", text: "0,4" },
          { id: "c", text: "0,14" },
          { id: "d", text: "1,4" },
        ],
        answerKey: { correctOptionId: "a" },
      },
      {
        quizId: quiz.id,
        promptDa: "Hvad er 3/5 − 1/5?",
        difficulty: 1,
        choices: [
          { id: "a", text: "2/5" },
          { id: "b", text: "2/10" },
          { id: "c", text: "4/5" },
          { id: "d", text: "1/5" },
        ],
        answerKey: { correctOptionId: "a" },
      },
      {
        quizId: quiz.id,
        promptDa: "Hvilken brøk svarer til 50%?",
        difficulty: 1,
        choices: [
          { id: "a", text: "1/2" },
          { id: "b", text: "1/4" },
          { id: "c", text: "1/5" },
          { id: "d", text: "2/3" },
        ],
        answerKey: { correctOptionId: "a" },
      },
      {
        quizId: quiz.id,
        promptDa: "Hvad er 1/3 × 3?",
        difficulty: 2,
        choices: [
          { id: "a", text: "1" },
          { id: "b", text: "3" },
          { id: "c", text: "1/3" },
          { id: "d", text: "9" },
        ],
        answerKey: { correctOptionId: "a" },
      },
    ]);
  }

  console.log("Seeded Phase 2 content:", {
    topic: topic.titleDa,
    lesson: lesson.titleDa,
    quiz: quiz.titleDa,
  });
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
