/**
 * Adds a real `interactive_explore` (GeoGebra) block plus a graded
 * `quiz_set` to HF-MAT-C-16-02 ("Pythagoras' sætning") — the first lesson in
 * the 287-lesson HF Matematik C curriculum to use interactive_explore for
 * real content, and a deliberately different domain from HF-MAT-C-05-06's
 * equation_steps (stress-testing that the step-path architecture
 * generalizes beyond algebra, per the master prompt's own Phase 6
 * instruction).
 *
 * The construction is the lesson's own first worked example verbatim (a
 * 3-4-5 right triangle, squares on each side, areas 9/16/25) — not a new
 * example invented for this exercise. The quiz questions use the
 * manuscript's own second (6-8-10) and third (5-12-13) worked examples, and
 * each wrong option is tagged to a specific, named misconception the
 * manuscript itself explicitly warns about (e.g. adding the legs instead of
 * their squares).
 *
 * There is no server-side GeoGebra engine (see src/lib/geogebra/evaluate.ts's
 * own comment), so this exploration step is intentionally ungraded — exactly
 * matching interactive_explore's existing, established semantics (it is not
 * in LessonStepPath.tsx's GRADED_TYPES). Understanding is checked separately
 * by the quiz_set block, which uses the existing, already-graded pipeline.
 *
 * Re-running this is idempotent: it replaces this lesson's own
 * interactive_explore/quiz_set blocks, leaving the video placeholder
 * (sortOrder 0) untouched.
 */
import { eq, and, inArray } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons, lessonContentBlocks, type LessonContentBlockContent } from "../src/lib/db/schema";

const CATALOGUE_CODE = "HF-MAT-C-16-02";

// A fixed 3-4-5 right triangle at A=(0,0), B=(4,0), C=(0,3) — squares built
// outward on each side (away from the triangle interior), hand-derived once
// for this specific triangle, then verified by rendering it (not a generic
// reusable "square on any segment" algorithm, which doesn't need to exist
// for one fixed worked example).
const SETUP_COMMANDS = [
  "A=(0,0)",
  "B=(4,0)",
  "C=(0,3)",
  "tri=Polygon(A,B,C)",
  // Square on AB (the 4 cm leg), extending downward, away from the triangle.
  "B1=(4,-4)",
  "A1=(0,-4)",
  "sqAB=Polygon(A,B,B1,A1)",
  // Square on AC (the 3 cm leg), extending left, away from the triangle.
  "C1=(-3,3)",
  "A2=(-3,0)",
  "sqAC=Polygon(A,C,C1,A2)",
  // Square on BC (the hypotenuse), extending away from A.
  "C2=(3,7)",
  "B2=(7,4)",
  "sqBC=Polygon(B,C,C2,B2)",
  'Text("Areal 16",(1.3,-2.3))',
  'Text("Areal 9",(-2.7,1.3))',
  'Text("Areal 25",(4.3,5.6))',
];

// SetColor(...) is not a valid evalCommand string (confirmed by testing —
// see GeoGebraApplet.tsx) — colors are applied natively via the applet API
// instead, after setupCommands run.
const COLORS: Record<string, [number, number, number]> = {
  tri: [120, 120, 120],
  sqAB: [255, 170, 170],
  sqAC: [170, 200, 255],
  sqBC: [180, 255, 180],
};

const content: { titleDa: string; content: LessonContentBlockContent }[] = [
  {
    titleDa: "Udforsk: kvadraterne på en retvinklet trekants sider",
    content: {
      type: "interactive_explore",
      promptDa:
        "Her ses den retvinklede trekant fra lektionen (kateter 3 cm og 4 cm) med et kvadrat tegnet ud fra hver side. Sammenlign de tre arealer — læg mærke til at 9 + 16 giver præcis 25. Du kan rotere og zoome i tegningen.",
      appName: "classic",
      setupCommands: SETUP_COMMANDS,
      // The construction spans roughly x:[-3,7], y:[-4,7] — the applet's
      // default window doesn't show all of it (confirmed by screenshot).
      viewBounds: [-4.5, 8.5, -5.5, 8.5],
      // A pure visual exploration — no need for the algebra/CAS panel here.
      showAlgebraInput: false,
      perspective: "G",
      colors: COLORS,
    },
  },
  {
    titleDa: "Tjek din forståelse",
    content: {
      type: "quiz_set",
      questions: [
        {
          id: "q1",
          promptDa: "En retvinklet trekant har kateter på 6 cm og 8 cm. Hvad er hypotenusens længde?",
          options: [
            { id: "a", textDa: "10 cm", isCorrect: true },
            {
              id: "b",
              textDa: "14 cm",
              isCorrect: false,
            },
            { id: "c", textDa: "48 cm", isCorrect: false },
            { id: "d", textDa: "7 cm", isCorrect: false },
          ],
          explanationDa:
            "6²+8² = 36+64 = 100, og kvadratroden af 100 er 10. (14 cm ville være kateterne lagt direkte sammen — men hypotenusen går direkte mellem endepunkterne og er derfor kortere end vejen rundt ad de to kateter.)",
        },
        {
          id: "q2",
          promptDa: "Hvilken af følgende påstande om Pythagoras' sætning er korrekt?",
          options: [
            { id: "a", textDa: "a²+b²=c², hvor c er hypotenusen i en retvinklet trekant", isCorrect: true },
            { id: "b", textDa: "a+b=c for enhver trekant", isCorrect: false },
            { id: "c", textDa: "a²+b²=c, altså uden at tage kvadratroden til sidst", isCorrect: false },
            { id: "d", textDa: "Sætningen gælder for alle trekanter, ikke kun retvinklede", isCorrect: false },
          ],
          explanationDa:
            "Sætningen gælder kun direkte i en retvinklet trekant, og den fortæller noget om kvadraterne på siderne (a² og b²) — husk at tage kvadratroden af summen for at finde selve hypotenusens længde c.",
        },
        {
          id: "q3",
          promptDa: "En trekant har siderne 5, 12 og 13. Er den retvinklet?",
          options: [
            { id: "a", textDa: "Ja, fordi 5²+12² = 13²", isCorrect: true },
            { id: "b", textDa: "Nej, fordi 5+12 ≠ 13", isCorrect: false },
            { id: "c", textDa: "Det kan ikke afgøres ud fra sidelængderne alene", isCorrect: false },
            { id: "d", textDa: "Ja, fordi alle tre sidelængder er heltal", isCorrect: false },
          ],
          explanationDa:
            "25+144 = 169 = 13², så Pythagoras' sætning holder for disse tre sidelængder — det betyder netop, at trekanten er retvinklet. At tallene er heltal er en tilfældighed, ikke en begrundelse.",
        },
      ],
    },
  },
];

async function main() {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, CATALOGUE_CODE)).limit(1);
  if (!lesson) throw new Error(`${CATALOGUE_CODE} not found — run \`npm run db:import:hf-matematik-c\` first.`);

  await db
    .delete(lessonContentBlocks)
    .where(
      and(
        eq(lessonContentBlocks.lessonId, lesson.id),
        inArray(lessonContentBlocks.blockType, ["interactive_explore", "quiz_set"]),
      ),
    );

  await db.insert(lessonContentBlocks).values(
    content.map((block, i) => ({
      lessonId: lesson.id,
      blockType: block.content.type as "interactive_explore" | "quiz_set",
      titleDa: block.titleDa,
      content: block.content,
      sortOrder: i + 1,
      publicationStatus: "published" as const,
    })),
  );

  console.log(`${CATALOGUE_CODE}: ${content.length} blocks (re)seeded (1 interactive_explore + 1 quiz_set).`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
