/**
 * Authors and publishes Q01 (written practice) and Q03 (oral practice) —
 * the brief's own named Phase 3 vehicles for written/oral communication.
 * Mirrors seed-a06-lesson.ts's structure. Everything else in the catalogue
 * stays draft/unpublished.
 */
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import {
  lessons,
  tracks,
  trackLessonMappings,
  type WrittenPracticeConfig,
} from "../src/lib/db/schema";

const Q01_EXPLANATION_DA = `En fuldstændig matematisk besvarelse er mere end et facit — den viser, hvordan du tænker.

En god besvarelse har fire dele:
Forudsætninger: Hvad ved du fra opgaven, og hvad skal du finde? Hvad står bogstaverne (fx x) for?
Metode: Hvordan vil du gribe problemet an? Hvilken ligning eller beregning bruger du, og hvorfor?
Udregning: Vis dine skridt tydeligt, så andre kan følge med.
Konklusion: Svar på det, opgaven faktisk spurgte om — i en hel sætning, med enhed, hvis der er en.

At udelade et af de fire dele er den hyppigste grund til at miste point til skriftlig eksamen, selv når facittet er rigtigt.`;

const Q01_WORKED_EXAMPLE_DA = `Opgave: En parkeringsplads koster 10 kr for det første kvarter plus 3 kr per efterfølgende kvarter. En p-billet kostede i alt 31 kr. Hvor mange kvarterer holdt bilen?

Forudsætninger: Lad x være antallet af kvarterer efter det første. Prisen er 10 kr + 3 kr for hvert af de x ekstra kvarterer.

Metode: Det giver ligningen 3x + 10 = 31, som jeg løser for x.

Udregning:
3x + 10 = 31
3x = 21
x = 7

Konklusion: Bilen holdt i 1 + 7 = 8 kvarterer i alt.`;

const Q01_CONFIG: WrittenPracticeConfig = {
  promptDa:
    "Et mobilabonnement koster 5 kr i fast pris plus 2 kr per sms. En måned kostede abonnementet i alt 29 kr. Hvor mange sms'er blev sendt? Skriv en fuldstændig besvarelse.",
  fields: [
    { key: "assumptions", labelDa: "Forudsætninger — hvad ved du, og hvad skal du finde?", kind: "text" },
    { key: "method", labelDa: "Metode — hvordan sætter du problemet op som en ligning?", kind: "text" },
    {
      key: "working",
      labelDa: "Udregning — løs ligningen",
      kind: "equation",
      equationLatex: "2x+5=29",
      solutionX: 12,
    },
    { key: "conclusion", labelDa: "Konklusion — svar på spørgsmålet i en hel sætning", kind: "text" },
  ],
  selfCheckItemsDa: [
    "Har du skrevet, hvad x står for?",
    "Fremgår det, hvordan ligningen er sat op ud fra opgaven?",
    "Er udregningen let at følge trin for trin?",
    "Svarer konklusionen på det, opgaven faktisk spurgte om (med enhed, fx “12 sms’er”)?",
  ],
};

const Q03_EXPLANATION_DA = `Til mundtlig eksamen bliver du ikke kun bedt om at regne — du bliver bedt om at forklare, og om at svare på opfølgende spørgsmål, du ikke har forberedt på forhånd.

Det er en anden færdighed end at løse en opgave på papir. Du skal kunne sige, med egne ord, hvorfor en metode virker — ikke kun hvilke skridt den består af. Og du skal kunne svare, når eksaminator ændrer lidt på spørgsmålet.

Denne platform kan ikke lytte til dig, men den kan hjælpe dig med at forberede en forklaring: skriv, hvad du ville sige højt, og øv dig i at svare på opfølgende spørgsmål uden at kigge tilbage på det, du lige har skrevet.`;

const Q03_WORKED_EXAMPLE_DA = `Emne: Hvordan løser man 2x − 4 = 10?

Forklaring, jeg ville sige højt: "En ligning betyder, at venstre og højre side er lige store. Så længe jeg gør det samme ved begge sider, forbliver de lige store. Her lægger jeg 4 til på begge sider, så jeg får 2x = 14. Så deler jeg begge sider med 2, og får x = 7. Til sidst tjekker jeg: 2 gange 7 minus 4 er 10 — det passer."

Opfølgende spørgsmål: "Hvad hvis der havde stået 2x + 4 = 10 i stedet?"
Svar: "Så skulle jeg trække 4 fra på begge sider i stedet for at lægge til, fordi jeg skal gøre det modsatte af det, der står — så 2x = 6, og x = 3."`;

const Q03_CONFIG: WrittenPracticeConfig = {
  promptDa:
    "Forbered en mundtlig forklaring: Hvordan løser man en ligning som 3x − 7 = 14, og hvorfor virker metoden?",
  fields: [
    { key: "explanation", labelDa: "Din forklaring — skriv, hvad du ville sige højt", kind: "text" },
    {
      key: "followup1",
      labelDa:
        "Opfølgende spørgsmål: Hvad ville der ske, hvis der stod 3x + 7 = 14 i stedet? Svar uden at regne det ud på papir først.",
      kind: "text",
    },
    {
      key: "followup2",
      labelDa: "Opfølgende spørgsmål: Hvordan kan du kontrollere, at dit svar er rigtigt?",
      kind: "text",
    },
  ],
  selfCheckItemsDa: [
    "Forklarede du hvorfor metoden virker, ikke kun de enkelte skridt?",
    "Kunne du svare på de opfølgende spørgsmål uden at kigge tilbage på din forklaring?",
  ],
};

async function publishLesson(
  code: string,
  explanationDa: string,
  workedExampleDa: string,
  writtenPracticeConfig: WrittenPracticeConfig,
) {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, code)).limit(1);
  if (!lesson) throw new Error(`${code} not found in lessons — run \`npm run db:seed:catalogue\` first.`);

  await db
    .update(lessons)
    .set({ status: "published", explanationDa, workedExampleDa, writtenPracticeConfig })
    .where(eq(lessons.id, lesson.id));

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

  console.log(`${code} published: content + writtenPracticeConfig, mappings across ${publishedCount}/${allTracks.length} tracks.`);
}

async function main() {
  await publishLesson("Q01", Q01_EXPLANATION_DA, Q01_WORKED_EXAMPLE_DA, Q01_CONFIG);
  await publishLesson("Q03", Q03_EXPLANATION_DA, Q03_WORKED_EXAMPLE_DA, Q03_CONFIG);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
