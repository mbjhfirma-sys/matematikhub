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

const PLACEHOLDER_VIDEO_URL =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

async function seedTopic(config: {
  gradeKey: string;
  topicSlug: string;
  topicTitle: string;
  topicDescription: string;
  lessonTitle: string;
  lessonDescription: string;
  quizTitle: string;
  quizQuestions: {
    promptDa: string;
    difficulty: number;
    choices: { id: string; text: string }[];
    correctOptionId: string;
  }[];
}) {
  const [matematik] = await db.select().from(subjects).where(eq(subjects.slug, "matematik")).limit(1);
  if (!matematik) throw new Error("Matematik subject not found — run `npm run db:seed` first.");

  const [grade] = await db.select().from(gradeLevels).where(eq(gradeLevels.key, config.gradeKey)).limit(1);
  if (!grade) throw new Error(`Grade level '${config.gradeKey}' not found.`);

  let [topic] = await db
    .select()
    .from(topics)
    .where(
      and(
        eq(topics.subjectId, matematik.id),
        eq(topics.gradeLevelId, grade.id),
        eq(topics.slug, config.topicSlug),
      ),
    )
    .limit(1);

  if (!topic) {
    [topic] = await db
      .insert(topics)
      .values({
        subjectId: matematik.id,
        gradeLevelId: grade.id,
        slug: config.topicSlug,
        titleDa: config.topicTitle,
        descriptionDa: config.topicDescription,
        sortOrder: 2,
        difficultyLevel: 2,
      })
      .returning();
  }

  let [lesson] = await db.select().from(lessons).where(eq(lessons.topicId, topic.id)).limit(1);
  if (!lesson) {
    [lesson] = await db
      .insert(lessons)
      .values({
        topicId: topic.id,
        titleDa: config.lessonTitle,
        descriptionDa: config.lessonDescription,
        sortOrder: 1,
      })
      .returning();
  }

  const [existingVideo] = await db.select().from(lessonVideos).where(eq(lessonVideos.lessonId, lesson.id)).limit(1);
  if (!existingVideo) {
    await db.insert(lessonVideos).values({ lessonId: lesson.id, videoUrl: PLACEHOLDER_VIDEO_URL });
  }

  let [quiz] = await db.select().from(quizzes).where(eq(quizzes.topicId, topic.id)).limit(1);
  if (!quiz) {
    [quiz] = await db
      .insert(quizzes)
      .values({ topicId: topic.id, titleDa: config.quizTitle, questionsPerAttempt: 5 })
      .returning();
  }

  const existingQuestions = await db.select({ id: questions.id }).from(questions).where(eq(questions.quizId, quiz.id));
  if (existingQuestions.length === 0) {
    await db.insert(questions).values(
      config.quizQuestions.map((q) => ({
        quizId: quiz.id,
        promptDa: q.promptDa,
        difficulty: q.difficulty,
        choices: q.choices,
        answerKey: { correctOptionId: q.correctOptionId },
      })),
    );
  }

  console.log(`Seeded: ${config.topicTitle} (${grade.displayNameDa})`);
}

async function main() {
  await seedTopic({
    gradeKey: "6",
    topicSlug: "procent",
    topicTitle: "Procent",
    topicDescription: "Grundlæggende procentregning: find procentdel, andel og ændring.",
    lessonTitle: "Introduktion til procent",
    lessonDescription: "Lær hvad procent betyder, og hvordan du regner med procenter i hverdagen.",
    quizTitle: "Quiz: Procent",
    quizQuestions: [
      {
        promptDa: "Hvad er 50% af 200?",
        difficulty: 1,
        choices: [{ id: "a", text: "100" }, { id: "b", text: "50" }, { id: "c", text: "150" }, { id: "d", text: "200" }],
        correctOptionId: "a",
      },
      {
        promptDa: "Hvad er 25% af 80?",
        difficulty: 1,
        choices: [{ id: "a", text: "20" }, { id: "b", text: "25" }, { id: "c", text: "40" }, { id: "d", text: "60" }],
        correctOptionId: "a",
      },
      {
        promptDa: "30 ud af 60 svarer til hvor mange procent?",
        difficulty: 2,
        choices: [{ id: "a", text: "50%" }, { id: "b", text: "30%" }, { id: "c", text: "60%" }, { id: "d", text: "20%" }],
        correctOptionId: "a",
      },
      {
        promptDa: "En vare koster 400 kr. og sættes ned med 10%. Hvad koster den nu?",
        difficulty: 2,
        choices: [{ id: "a", text: "360 kr." }, { id: "b", text: "390 kr." }, { id: "c", text: "40 kr." }, { id: "d", text: "410 kr." }],
        correctOptionId: "a",
      },
      {
        promptDa: "Hvad svarer 1/4 til i procent?",
        difficulty: 1,
        choices: [{ id: "a", text: "25%" }, { id: "b", text: "40%" }, { id: "c", text: "14%" }, { id: "d", text: "4%" }],
        correctOptionId: "a",
      },
      {
        promptDa: "Hvad er 100% af 37?",
        difficulty: 1,
        choices: [{ id: "a", text: "37" }, { id: "b", text: "100" }, { id: "c", text: "3,7" }, { id: "d", text: "370" }],
        correctOptionId: "a",
      },
      {
        promptDa: "En pris stiger fra 200 kr. til 250 kr. Hvor mange procent er den steget?",
        difficulty: 3,
        choices: [{ id: "a", text: "25%" }, { id: "b", text: "20%" }, { id: "c", text: "50%" }, { id: "d", text: "10%" }],
        correctOptionId: "a",
      },
    ],
  });

  await seedTopic({
    gradeKey: "gym1",
    topicSlug: "ligninger",
    topicTitle: "Ligninger",
    topicDescription: "Løsning af lineære ligninger og simple andengradsligninger.",
    lessonTitle: "Løsning af lineære ligninger",
    lessonDescription: "Lær metoden til at isolere x i en ligning på formen ax + b = c.",
    quizTitle: "Quiz: Ligninger",
    quizQuestions: [
      {
        promptDa: "Løs ligningen: 2x + 3 = 11",
        difficulty: 2,
        choices: [{ id: "a", text: "x = 4" }, { id: "b", text: "x = 7" }, { id: "c", text: "x = 5,5" }, { id: "d", text: "x = 3" }],
        correctOptionId: "a",
      },
      {
        promptDa: "Løs ligningen: x − 5 = 10",
        difficulty: 1,
        choices: [{ id: "a", text: "x = 15" }, { id: "b", text: "x = 5" }, { id: "c", text: "x = 50" }, { id: "d", text: "x = −5" }],
        correctOptionId: "a",
      },
      {
        promptDa: "Løs ligningen: 3x = 21",
        difficulty: 1,
        choices: [{ id: "a", text: "x = 7" }, { id: "b", text: "x = 63" }, { id: "c", text: "x = 3" }, { id: "d", text: "x = 18" }],
        correctOptionId: "a",
      },
      {
        promptDa: "Løs ligningen: 4x − 2 = 2x + 8",
        difficulty: 3,
        choices: [{ id: "a", text: "x = 5" }, { id: "b", text: "x = 3" }, { id: "c", text: "x = 10" }, { id: "d", text: "x = 1" }],
        correctOptionId: "a",
      },
      {
        promptDa: "Løs ligningen: x/2 + 1 = 4",
        difficulty: 2,
        choices: [{ id: "a", text: "x = 6" }, { id: "b", text: "x = 3" }, { id: "c", text: "x = 10" }, { id: "d", text: "x = 8" }],
        correctOptionId: "a",
      },
      {
        promptDa: "Løs ligningen: 5x + 1 = 1",
        difficulty: 1,
        choices: [{ id: "a", text: "x = 0" }, { id: "b", text: "x = 1" }, { id: "c", text: "x = 5" }, { id: "d", text: "x = −1" }],
        correctOptionId: "a",
      },
      {
        promptDa: "Løs ligningen: −2x = 8",
        difficulty: 2,
        choices: [{ id: "a", text: "x = −4" }, { id: "b", text: "x = 4" }, { id: "c", text: "x = −16" }, { id: "d", text: "x = 6" }],
        correctOptionId: "a",
      },
    ],
  });
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
