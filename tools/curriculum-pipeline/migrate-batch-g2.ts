/**
 * Second batch of Priority G ("progressive curriculum migration") —
 * completes chapters "Tal og grundlæggende regning" (01) and "Potenser og
 * rødder" (03) by fixing their remaining lessons still on the generic
 * structured_task template. Same shared-config-array shape as
 * migrate-batch-g1.ts, now proven for a second batch.
 *
 * All 8 lessons share the confirmed shape: an approved exercise family,
 * no teaching activity (so "Udforsk"/"Guidet øvelse" are left untouched —
 * same honest-gap treatment as every earlier batch), and no family code
 * is changed in this batch (several families already have a
 * `buildMisconceptionFeedbackDa` hook from earlier work — order-of-
 * operations.evaluate.v1 — which is fine to leave as-is; this script
 * never touches family code, so no approval can go stale).
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/migrate-batch-g2.ts [--dry-run]
 */
import { eq, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, lessonContentBlockCompletions } from "../../src/lib/db/schema";
import { getFamilyApprovalStatus } from "../../src/lib/exercise-generation/family-approval";
import { registerAllFamilies } from "../../src/lib/exercise-generation/families/index";

type KnowledgeCheckOption = { id: string; textDa: string; isCorrect: boolean };
type LessonFix = {
  catalogueCode: string;
  familyId: string;
  generatorVersion: string;
  workedExample: { problemDa: string; bodyDa: string };
  reasoningCheck: { promptDa: string; options: KnowledgeCheckOption[]; explanationDa: string };
};

const FIXES: LessonFix[] = [
  {
    catalogueCode: "HF-MAT-C-01-05",
    familyId: "order-of-operations.evaluate.v1",
    generatorVersion: "order-of-operations-v1",
    workedExample: {
      problemDa: "Udregn 2 + 3 · 4 og (2 + 3) · 4, og forklar hvorfor de giver forskellige svar.",
      bodyDa:
        "Regnerækkefølgen siger: parenteser først, så potenser og rødder, derefter multiplikation og division (fra venstre), og til sidst addition og subtraktion (fra venstre).\n\n" +
        "2 + 3 · 4: der er ingen parentes, så multiplikationen udføres FØRST: 2 + 3 · 4 = 2 + 12 = 14.\n\n" +
        "(2 + 3) · 4: parentesen samler 2 + 3 til ÉN enhed, der skal udregnes først: (2 + 3) · 4 = 5 · 4 = 20.\n\n" +
        "Et længere eksempel, der bruger hele rækkefølgen: (2+1)² + 12÷3 − 2·2 = 3² + 12÷3 − 2·2 = 9 + 4 − 4 = 9 (parentes, så potens, så division/multiplikation fra venstre, til sidst addition/subtraktion fra venstre).",
    },
    reasoningCheck: {
      promptDa: "Er 2 + 3 · 4 det samme som (2 + 3) · 4?",
      options: [
        { id: "different", textDa: "Nej — 2+3·4=2+12=14 (multiplikation før addition), men (2+3)·4=5·4=20 (parentesen udregnes først)", isCorrect: true },
        { id: "both-14", textDa: "Ja, begge giver 14", isCorrect: false },
        { id: "both-20", textDa: "Ja, begge giver 20", isCorrect: false },
      ],
      explanationDa: "Uden parentes udføres multiplikation før addition: 2+3·4=2+12=14. En parentes samler sit indhold til én enhed, der skal udregnes FØRST, uanset de almindelige regler: (2+3)·4=5·4=20. 14 ≠ 20, så parentesen ændrer resultatet.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-01-06",
    familyId: "number-representations.convert.v1",
    generatorVersion: "number-representations-v1",
    workedExample: {
      problemDa: "Vis at 0,6, 3/5 og 60% er tre forskellige skrivemåder for samme størrelse.",
      bodyDa:
        "En brøk, et decimaltal og en procent kan alle beskrive samme størrelse — de er bare forskellige skrivemåder.\n\n" +
        "3/5 omregnes til decimaltal ved division: 3 ÷ 5 = 0,6.\n\n" +
        "Decimaltallet omregnes til procent ved at gange med 100: 0,6 · 100 = 60%.\n\n" +
        "Alle tre — 3/5, 0,6 og 60% — er derfor PRÆCIS det samme tal, bare skrevet på tre forskellige måder, ligesom 'bil' og 'car' betyder det samme på to forskellige sprog.",
    },
    reasoningCheck: {
      promptDa: "Er 0,6 og 60% samme størrelse?",
      options: [
        { id: "same", textDa: "Ja — 0,6 · 100 = 60%, det er blot to forskellige skrivemåder for samme tal", isCorrect: true },
        { id: "percent-bigger", textDa: "Nej, 60% er et større tal end 0,6", isCorrect: false },
        { id: "not-comparable", textDa: "Nej, decimaltal og procent kan ikke sammenlignes direkte", isCorrect: false },
      ],
      explanationDa: "Decimaltal og procent er to skrivemåder for samme størrelse, ikke to forskellige tal. Man omregner fra decimaltal til procent ved at gange med 100: 0,6 · 100 = 60. 0,6 og 60% beskriver derfor præcis samme andel.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-01-07",
    familyId: "rounding.precision.v1",
    generatorVersion: "rounding-precision-v1",
    workedExample: {
      problemDa: "Udregn (10/3) · 3 eksakt, og forklar hvorfor man kan få et forkert svar, hvis man afrunder 10/3 til 3,3 FØRST.",
      bodyDa:
        "Den eksakte værdi af 10/3 er en brøk, der ikke går helt op — afrundet til én decimal er 10/3 ≈ 3,3.\n\n" +
        "Udregnes mellemregningen med den EKSAKTE værdi: (10/3) · 3 = 10 (brøken og 3 'går lige op', da 3/3=1).\n\n" +
        "Udregnes mellemregningen i stedet med den AFRUNDEDE værdi 3,3: 3,3 · 3 = 9,9 — et forkert svar, fordi afrundingsfejlen fra det første skridt føres videre.\n\n" +
        "Reglen er derfor: bevar den eksakte værdi (eller flest mulige decimaler) i mellemregninger, og afrund først det FÆRDIGE svar. Vær også opmærksom på, at et 9-tal der rundes op kan 'rykke' flere decimaler: 2,995 afrundet til to decimaler bliver 3,00, ikke 2,100.",
    },
    reasoningCheck: {
      promptDa: "Bør man afrunde et mellemresultat, før man bruger det i den næste udregning?",
      options: [
        { id: "no-round-early", textDa: "Nej — man bør bevare den eksakte værdi (eller flere decimaler) i mellemregninger og kun afrunde det færdige svar", isCorrect: true },
        { id: "yes-always", textDa: "Ja, man bør altid afrunde hvert mellemresultat for at gøre det nemmere at regne videre", isCorrect: false },
        { id: "doesnt-matter", textDa: "Det er lige meget, resultatet bliver det samme uanset hvornår man afrunder", isCorrect: false },
      ],
      explanationDa: "At afrunde for tidligt kan give et forkert endeligt resultat, fordi afrundingsfejlen føres videre: (10/3)·3 giver eksakt 10, men 3,3·3 (hvor 10/3 er afrundet for tidligt) giver kun 9,9. Man bør derfor bevare den eksakte værdi i mellemregninger og først afrunde det færdige svar.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-03-03",
    familyId: "power-exponents.zero-negative.v1",
    generatorVersion: "power-exponents-v1",
    workedExample: {
      problemDa: "Forklar hvorfor 2^0 = 1, og udregn 2^(−3) samt (−5)^(−2) og (−5)^(−3).",
      bodyDa:
        "Et mønster viser hvorfor a^0=1: 2^3=8, 2^2=4, 2^1=2 — hver gang eksponenten sænkes med 1, divideres værdien med grundtallet (2). Fortsættes mønsteret: 2^0 = 2^1÷2 = 2÷2 = 1.\n\n" +
        "Fortsættes mønsteret videre (dividér med 2 igen): 2^(−1) = 1/2, 2^(−2) = 1/4, 2^(−3) = 1/8 — en negativ eksponent giver altså den RECIPROKKE (omvendte) værdi af den positive potens: a^(−n) = 1/a^n.\n\n" +
        "Minustegnet i eksponenten handler IKKE om fortegnet på resultatet — det afhænger af grundtallet: (−5)^(−2) = 1/(−5)^2 = 1/25 (POSITIVT, fordi −5 i anden er positiv), mens (−5)^(−3) = 1/(−5)^3 = 1/(−125) = −1/125 (NEGATIVT, fordi −5 i tredje er negativ).",
    },
    reasoningCheck: {
      promptDa: "Betyder en negativ eksponent, at resultatet altid bliver et negativt tal?",
      options: [
        { id: "no-reciprocal", textDa: "Nej — en negativ eksponent betyder den reciprokke værdi; fortegnet på resultatet afhænger af grundtallet, ikke af eksponenten", isCorrect: true },
        { id: "always-negative", textDa: "Ja, en negativ eksponent giver altid et negativt resultat", isCorrect: false },
        { id: "positive-base-only", textDa: "Ja, men kun hvis grundtallet selv er positivt", isCorrect: false },
      ],
      explanationDa: "En negativ eksponent betyder 'tag den reciprokke værdi': a^(−n) = 1/a^n. Fortegnet på resultatet kommer fra grundtallet, ikke fra minustegnet i eksponenten: (−5)^(−2) = 1/25 er positiv, men (−5)^(−3) = −1/125 er negativ — begge har negativ eksponent, men forskelligt fortegn.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-03-04",
    familyId: "root-meaning.square-root.v1",
    generatorVersion: "root-meaning-square-root-v1",
    workedExample: {
      problemDa: "Forklar hvorfor √25 kun er 5, mens ligningen x² = 25 har TO løsninger.",
      bodyDa:
        "Kvadratroden √25 er DEFINERET som den ikke-negative værdi, der ganget med sig selv giver 25: √25 = 5, fordi 5 · 5 = 25.\n\n" +
        "Ligningen x² = 25 spørger derimod: 'hvilke tal, i anden, giver 25?' — og her er der TO svar, fordi både 5·5=25 og (−5)·(−5)=25: x = 5 eller x = −5.\n\n" +
        "Symbolet √25 betegner altså kun den ENE, ikke-negative værdi (5), mens ligningen x²=25 har begge løsninger (x=5 og x=−5) — √25 er ikke det samme som 'alle løsninger til x²=25', selv om de er tæt forbundne.\n\n" +
        "Man kan desuden ikke tage kvadratroden af et negativt tal og få et reelt tal — der findes intet reelt tal, der i anden giver et negativt resultat.",
    },
    reasoningCheck: {
      promptDa: "Er √25 og løsningerne til ligningen x² = 25 det samme?",
      options: [
        { id: "different", textDa: "Nej — √25 er defineret som kun den ikke-negative værdi 5, men ligningen x²=25 har to løsninger: x=5 og x=−5", isCorrect: true },
        { id: "both-5-only", textDa: "Ja, begge giver kun 5", isCorrect: false },
        { id: "both-plusminus", textDa: "Ja, begge giver ±5", isCorrect: false },
      ],
      explanationDa: "Kvadratrodstegnet √ betegner per definition kun den ikke-negative værdi: √25=5. Ligningen x²=25 spørger derimod efter ALLE tal, der i anden giver 25, og har derfor to løsninger: x=5 og x=−5 (fordi (−5)·(−5)=25 også).",
    },
  },
  {
    catalogueCode: "HF-MAT-C-03-05",
    familyId: "root-meaning.nth-root.v1",
    generatorVersion: "root-meaning-nth-root-v1",
    workedExample: {
      problemDa: "Udregn ³√(−8) og forklar, hvorfor ⁴√(−81) ikke har en reel værdi, selv om ³√(−8) har.",
      bodyDa:
        "Kubikroden ³√(−8) = −2, fordi (−2) · (−2) · (−2) = −8 — en ULIGE rod (orden 3, 5, 7, ...) af et negativt tal har en reel, negativ værdi.\n\n" +
        "Fjerderoden ⁴√(−81) har derimod INGEN reel værdi: der findes intet reelt tal, der ganget med sig selv FIRE gange (en LIGE rod), giver et negativt resultat — et tal i en lige potens er altid ikke-negativt.\n\n" +
        "Forskellen afhænger altså af om rodens ORDEN (det lille tal ved rodtegnet) er lige eller ulige, ikke af tallet under roden i sig selv: ³√(−8)=−2 findes, men ⁴√(−81) findes ikke som et reelt tal.",
    },
    reasoningCheck: {
      promptDa: "Har en LIGE rod (fx kvadratrod eller fjerderod) af et negativt tal en reel værdi?",
      options: [
        { id: "no-even-root", textDa: "Nej — kun en ULIGE rod (fx kubikrod) af et negativt tal har en reel værdi; en lige rod af et negativt tal har ingen reel værdi", isCorrect: true },
        { id: "yes-always", textDa: "Ja, alle rødder af negative tal har en reel værdi", isCorrect: false },
        { id: "depends-on-size", textDa: "Det afhænger kun af, hvor stort tallet under roden er", isCorrect: false },
      ],
      explanationDa: "Det afgørende er, om rodens orden er lige eller ulige, ikke størrelsen af tallet under roden: en ulige rod af et negativt tal har en reel, negativ værdi (³√(−8)=−2), men en lige rod af et negativt tal har ingen reel værdi (⁴√(−81) findes ikke som et reelt tal), fordi intet reelt tal i en lige potens giver et negativt resultat.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-03-06",
    familyId: "power-equations.isolate-root.v1",
    generatorVersion: "power-equations-v1",
    workedExample: {
      problemDa: "Løs x² = 16, og forklar hvorfor man ofte kun angiver x = 4 som svar, selv om ligningen matematisk har to løsninger.",
      bodyDa:
        "Ligningen x² = 16 løses ved at tage kvadratroden på begge sider: x = ±√16 = ±4 — altså TO reelle løsninger, x = 4 og x = −4, fordi både 4·4=16 og (−4)·(−4)=16.\n\n" +
        "Hvis x i stedet beskriver en FYSISK størrelse — fx sidelængden af et kvadrat — giver kun den positive løsning (x=4) mening, fordi en længde ikke kan være negativ. Man vælger derfor x=4 som det fysisk meningsfulde svar.\n\n" +
        "Det er vigtigt at forstå, at dette er en vurdering af SITUATIONEN (hvad x forestiller), ikke en ændring af ligningens matematiske løsninger — ligningen x²=16 har stadig to reelle løsninger, uanset hvilken sammenhæng den bruges i.\n\n" +
        "Til sammenligning har x³=−8 kun ÉN reel løsning (x=−2), fordi en ulige potens ikke giver to løsninger på samme måde.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor skriver man ofte kun x=4 som svar til x²=16, selv om ligningen matematisk har to reelle løsninger?",
      options: [
        { id: "physical-context", textDa: "Fordi den negative løsning (x=−4) ikke giver fysisk mening i den konkrete situation (fx en sidelængde) — men matematisk har ligningen stadig to reelle løsninger", isCorrect: true },
        { id: "only-one-solution", textDa: "Fordi x²=16 kun matematisk har én løsning", isCorrect: false },
        { id: "negative-impossible", textDa: "Fordi negative tal ikke kan sættes i anden potens", isCorrect: false },
      ],
      explanationDa: "Matematisk har x²=16 to reelle løsninger: x=4 og x=−4, fordi begge tal i anden giver 16. Når x beskriver noget, der ikke kan være negativt (fx en længde), vælger man kun den løsning, der giver mening i situationen — men det ændrer ikke ligningens egne, matematiske løsninger.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-03-07",
    familyId: "scientific-notation.convert.v1",
    generatorVersion: "scientific-notation-v1",
    workedExample: {
      problemDa: "Skriv 3.600.000 og 0,00072 i videnskabelig notation, og forklar hvad eksponentens fortegn betyder.",
      bodyDa:
        "Videnskabelig notation skrives som a·10^n, hvor 1 ≤ a < 10 (for positive tal).\n\n" +
        "Store tal får en POSITIV eksponent: 3.600.000 = 3,6 · 10^6 (kommaet flyttes 6 pladser til venstre).\n\n" +
        "Små tal mellem 0 og 1 får en NEGATIV eksponent: 0,00072 = 7,2 · 10^(−4) (kommaet flyttes 4 pladser til højre).\n\n" +
        "Eksponentens fortegn handler altså om tallets STØRRELSE (stort tal = positiv eksponent, lille tal mellem 0 og 1 = negativ eksponent) — det er noget helt andet end om tallet selv er negativt: −4.800 = −4,8 · 10^3 er et NEGATIVT tal med en POSITIV eksponent, mens 7,2 · 10^(−4) er et POSITIVT (men lille) tal med en NEGATIV eksponent.",
    },
    reasoningCheck: {
      promptDa: "Hvad betyder det, at eksponenten i 7,2 · 10^(−4) er negativ?",
      options: [
        { id: "small-number", textDa: "Det betyder, at tallet er MINDRE end 1 (en lille størrelse) — minustegnet i eksponenten handler om tallets størrelse, ikke om tallet selv er negativt", isCorrect: true },
        { id: "number-is-negative", textDa: "Det betyder, at tallet selv er negativt", isCorrect: false },
        { id: "very-large", textDa: "Det betyder, at tallet er meget stort", isCorrect: false },
      ],
      explanationDa: "En negativ eksponent i videnskabelig notation betyder, at tallet ligger mellem 0 og 1 (en lille størrelse): 7,2·10^(−4) = 0,00072, et positivt, men meget lille tal. Om tallet SELV er negativt afhænger derimod af, om der står et minustegn foran selve tallet, fx −4,8·10^3 = −4.800 — de to minustegn er uafhængige af hinanden.",
    },
  },
];

type VerifiedLesson = {
  lessonId: string;
  workedExample: typeof lessonContentBlocks.$inferSelect;
  toDelete: (typeof lessonContentBlocks.$inferSelect)[];
};

/** All safety checks a real run needs, with no side effects — shared by
 * `--dry-run` (which stops here) and the real run (which proceeds to
 * write only after this returns ok). */
async function checkLesson(fix: LessonFix): Promise<{ ok: true; verified: VerifiedLesson } | { ok: false; reason: string }> {
  const familyStatus = await getFamilyApprovalStatus(fix.familyId, fix.generatorVersion);
  if (familyStatus !== "approved") {
    return { ok: false, reason: `${fix.familyId}@${fix.generatorVersion} is "${familyStatus}", not "approved"` };
  }

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, fix.catalogueCode)).limit(1);
  if (!lesson) return { ok: false, reason: "lesson not found" };

  const blocks = await db.select().from(lessonContentBlocks).where(eq(lessonContentBlocks.lessonId, lesson.id));
  const workedExample = blocks.find((b) => b.titleDa === "Løst eksempel");
  const toDelete = blocks.filter((b) => /^Selvstændig opgave \d+$/.test(b.titleDa ?? ""));
  const alreadyFixed = blocks.some((b) => b.titleDa === "Forstå hvorfor");

  if (alreadyFixed) return { ok: false, reason: 'already has a "Forstå hvorfor" block — refusing to assume pre-fix shape' };
  if (!workedExample || toDelete.length !== 6) {
    return { ok: false, reason: `unexpected block shape (workedExample=${!!workedExample}, toDelete=${toDelete.length}, expected 6)` };
  }

  const touchedIds = [workedExample.id, ...toDelete.map((b) => b.id)];
  const existingCompletions = await db.select().from(lessonContentBlockCompletions).where(inArray(lessonContentBlockCompletions.blockId, touchedIds));
  if (existingCompletions.length > 0) {
    return { ok: false, reason: `${existingCompletions.length} completion row(s) exist on touched blocks — refusing to touch real student history` };
  }

  return { ok: true, verified: { lessonId: lesson.id, workedExample, toDelete } };
}

async function processLesson(fix: LessonFix): Promise<{ ok: boolean; reason?: string }> {
  const checked = await checkLesson(fix);
  if (!checked.ok) return checked;
  const { lessonId, workedExample, toDelete } = checked.verified;

  await db
    .update(lessonContentBlocks)
    .set({
      blockType: "worked_example",
      content: { type: "worked_example", problemDa: fix.workedExample.problemDa, bodyDa: fix.workedExample.bodyDa },
    })
    .where(eq(lessonContentBlocks.id, workedExample.id));

  await db.insert(lessonContentBlocks).values({
    lessonId,
    blockType: "knowledge_check",
    titleDa: "Forstå hvorfor",
    content: {
      type: "knowledge_check",
      promptDa: fix.reasoningCheck.promptDa,
      options: fix.reasoningCheck.options,
      explanationDa: fix.reasoningCheck.explanationDa,
    },
    sortOrder: workedExample.sortOrder + 1,
    publicationStatus: "published",
  });

  await db.delete(lessonContentBlocks).where(inArray(lessonContentBlocks.id, toDelete.map((b) => b.id)));

  return { ok: true };
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  registerAllFamilies();

  for (const fix of FIXES) {
    if (dryRun) {
      const checked = await checkLesson(fix);
      if (checked.ok) {
        console.log(`[dry-run] OK ${fix.catalogueCode}: would convert "Løst eksempel" to worked_example, add 1 "Forstå hvorfor" reasoning block, delete 6 "Selvstændig opgave" blocks. No rows written.`);
      } else {
        console.error(`[dry-run] SKIP ${fix.catalogueCode}: ${checked.reason}`);
      }
      continue;
    }
    const result = await processLesson(fix);
    if (result.ok) {
      console.log(`  OK ${fix.catalogueCode}: worked example -> real worked_example; deleted 6 redundant blocks; added 1 reasoning block.`);
    } else {
      console.error(`  SKIP ${fix.catalogueCode}: ${result.reason}`);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
