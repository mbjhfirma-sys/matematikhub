import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import { quizzes, questions } from "../src/lib/db/schema";

// These three questions cover the three day-one GeoGebra interaction types
// from the architecture plan (plot-a-point, construct-and-check, expression
// input). The command syntax follows GeoGebra's documented Classic Commands
// reference, but has not been exercised against a live GeoGebra instance —
// verify each one interactively and adjust if any check expression needs
// tweaking.
async function main() {
  const [quiz] = await db
    .select()
    .from(quizzes)
    .where(eq(quizzes.titleDa, "Quiz: Brøker"))
    .limit(1);
  if (!quiz) throw new Error("Quiz: Brøker not found — run earlier seed scripts first.");

  const [existing] = await db
    .select({ id: questions.id })
    .from(questions)
    .where(and(eq(questions.quizId, quiz.id), eq(questions.questionType, "geogebra")))
    .limit(1);
  if (existing) {
    console.log("GeoGebra sample questions already seeded, skipping.");
    return;
  }

  await db.insert(questions).values([
    {
      quizId: quiz.id,
      questionType: "geogebra",
      promptDa:
        "Placér punktet A på tallinjen (x-aksen), så det svarer til brøken 3/4.",
      difficulty: 2,
      geogebraConfig: {
        appName: "graphing",
        setupCommands: ["A=Point(xAxis)"],
        checks: ["Distance(A,(0.75,0))<0.05"],
      },
    },
    {
      quizId: quiz.id,
      questionType: "geogebra",
      promptDa:
        "Konstruér midtpunktet mellem punkterne A og B med værktøjet 'Midtpunkt eller centrum', og navngiv det M.",
      difficulty: 3,
      geogebraConfig: {
        appName: "geometry",
        setupCommands: ["A=(-2,1)", "B=(4,1)"],
        checks: ["Distance(M,Midpoint(A,B))<0.05"],
      },
    },
    {
      quizId: quiz.id,
      questionType: "geogebra",
      promptDa:
        "Indtast i inputfeltet et udtryk, der er lig med 0,5, og navngiv det 'svar' (fx svar=1/2).",
      difficulty: 2,
      geogebraConfig: {
        appName: "graphing",
        setupCommands: [],
        checks: ["IsDefined(svar)&&svar==0.5"],
      },
    },
  ]);

  console.log("Seeded 3 GeoGebra sample questions into Quiz: Brøker.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
