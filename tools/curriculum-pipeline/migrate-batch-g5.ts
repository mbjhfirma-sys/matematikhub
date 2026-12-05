/**
 * Fifth batch of Priority G ("progressive curriculum migration") —
 * completes chapter "Lineære ligninger" (05), except HF-MAT-C-05-03
 * (already migrated as the chapter's representative lesson) and
 * HF-MAT-C-05-07/08/09 (already have real interactive_exercise content,
 * not the generic template — confirmed by direct inspection, out of
 * scope) and HF-MAT-C-05-12 (its lesson context's own
 * `compatibleFamilyIds`, "linear-equation.cas-workflow.v1", is not a
 * registered family at all — no dynamic family exists to replace its
 * "Selvstændig opgave" blocks with, so it is deliberately left untouched;
 * a real fix there needs new family code, a materially different and
 * larger task than this batch). Same shared-config-array shape as the
 * earlier batches.
 *
 * All 8 lessons below share the confirmed shape: an approved exercise
 * family, no teaching activity, 1 "Løst eksempel" + 6 "Selvstændig
 * opgave N" blocks, no completions on any touched block. No family code
 * is changed in this batch.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/migrate-batch-g5.ts [--dry-run]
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
    catalogueCode: "HF-MAT-C-05-01",
    familyId: "linear-equation.identify-solution.v1",
    generatorVersion: "linear-equation-basics-v2",
    workedExample: {
      problemDa: "Afgør om x=2 og x=4 er løsninger til ligningen x+3=7, og forklar forskellen mellem udtrykket x+3 og ligningen x+3=7.",
      bodyDa:
        "En ligning er et matematisk udsagn, hvor to udtryk sættes lig med hinanden med et lighedstegn. For at afgøre om et tal er en løsning, indsætter man det i stedet for x og undersøger, om begge sider bliver lige store.\n\n" +
        "x+3=7 med x=2: venstreside = 2+3 = 5, højreside = 7. 5≠7, så x=2 er IKKE en løsning.\n\n" +
        "x+3=7 med x=4: venstreside = 4+3 = 7, højreside = 7. 7=7, så x=4 ER en løsning.\n\n" +
        "Bemærk forskellen: x+3 (uden lighedstegn) er bare et algebraisk udtryk — det har ingen værdi, der er 'rigtig' eller 'forkert', man kan kun beregne dets værdi for et givet x. Først når man sætter det lig med noget (fx 7), bliver det en ligning, som man kan undersøge for at finde den eller de x-værdier, der gør udsagnet sandt.",
    },
    reasoningCheck: {
      promptDa: "Hvad er forskellen mellem det algebraiske udtryk x+3 og ligningen x+3=7?",
      options: [
        { id: "equation-vs-expression", textDa: "x+3 er bare et udtryk, man kan beregne en værdi af; x+3=7 er en ligning, man kan undersøge for at finde, hvilken x-værdi der gør den sand", isCorrect: true },
        { id: "no-difference", textDa: "Der er ingen forskel — begge kan løses for x", isCorrect: false },
        { id: "malformed", textDa: "x+3=7 er forkert skrevet; der skal ikke stå noget efter lighedstegnet", isCorrect: false },
      ],
      explanationDa: "x+3 er et udtryk uden lighedstegn — det kan kun beregnes, ikke 'løses'. x+3=7 er en ligning, fordi den sætter udtrykket lig med et tal; det giver mening at spørge, hvilken x-værdi der gør udsagnet sandt (her x=4, da 4+3=7).",
    },
  },
  {
    catalogueCode: "HF-MAT-C-05-02",
    familyId: "linear-equation.recognize-form.v1",
    generatorVersion: "linear-equation-basics-v1",
    workedExample: {
      problemDa: "Reducér ligningen 2x+3=x+8 til formen ax+b=c, afgør om den er en førstegradsligning, og forklar hvorfor x²=16 ikke er det.",
      bodyDa:
        "En førstegradsligning kan skrives på formen ax+b=c, hvor a≠0, og den ubekendte kun optræder i første potens. Om en ligning ER en førstegradsligning, afgøres af dens form EFTER en gyldig omskrivning — ikke af, hvordan den ser ud til at begynde med.\n\n" +
        "2x+3=x+8 har x på begge sider, men efter at trække x fra begge sider: x+3=8. Det er nu på formen ax+b=c med a=1, b=3, c=8, og a≠0 — så ligningen ER en førstegradsligning, med netop én løsning: x=5.\n\n" +
        "Ikke alle ligninger med x på begge sider giver et pænt resultat: 2x+5=2x+9 giver efter at trække 2x fra begge sider 5=9, hvilket aldrig er sandt — denne ligning har INGEN løsning (her bliver a=0, hvilket bryder kravet a≠0).\n\n" +
        "x²=16 er derimod IKKE en førstegradsligning, uanset hvordan man omskriver den — x optræder i ANDEN potens, ikke første. Den har to løsninger, x=4 og x=−4, mens en ægte førstegradsligning med a≠0 altid har netop én løsning.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor kan man ikke afgøre, om en ligning er en førstegradsligning, bare ved at se på dens oprindelige udseende?",
      options: [
        { id: "form-after-rewrite", textDa: "Fordi x kan stå på begge sider til at begynde med; det er formen EFTER en gyldig omskrivning, der afgør om det er en førstegradsligning", isCorrect: true },
        { id: "only-left-side", textDa: "Fordi kun ligninger med x på venstre side tæller som førstegradsligninger", isCorrect: false },
        { id: "no-constant", textDa: "Fordi en førstegradsligning aldrig har et konstant led b", isCorrect: false },
      ],
      explanationDa: "2x+3=x+8 ser kompliceret ud med x på begge sider, men reduceres til x+3=8 — formen ax+b=c med a=1≠0, altså en førstegradsligning. x²=16 kan derimod ALDRIG omskrives til denne form, fordi x optræder i anden potens, ikke første.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-05-04",
    familyId: "linear-equation.one-step-additive.v1",
    generatorVersion: "linear-equation-onestep-v1",
    workedExample: {
      problemDa: "Løs ligningen x+9=4, og forklar hvorfor løsningen godt må være negativ, og hvorfor man trækker 9 fra i stedet for at lægge 9 til.",
      bodyDa:
        "For at isolere x bruger man den MODSATTE regningsart af den, der står i ligningen: er x lagt sammen med et tal (plus), trækker man det tal fra på begge sider; er x trukket fra et tal (minus), lægger man det til på begge sider.\n\n" +
        "x+9=4: der står plus 9, så man trækker 9 fra begge sider: x = 4−9 = −5.\n\n" +
        "Et typisk fejltrin er at lægge 9 til i stedet for at trække fra, fordi ligningen 'ser ud til at handle om plus' — det ville fejlagtigt give x=13, og tjekker man det: 13+9=22≠4, så det stemmer ikke.\n\n" +
        "Løsningen x=−5 er helt gyldig, selvom den er negativ: metoden for at isolere x ændrer sig ikke, blot fordi resultatet bliver negativt. Tjek: −5+9=4 ✓.",
    },
    reasoningCheck: {
      promptDa: "Hvilken regningsart skal man bruge for at isolere x i ligningen x+9=4?",
      options: [
        { id: "subtract", textDa: "Subtraktion — man trækker 9 fra begge sider, fordi subtraktion er den modsatte regningsart af addition", isCorrect: true },
        { id: "add", textDa: "Addition, fordi der allerede står plus i ligningen", isCorrect: false },
        { id: "divide", textDa: "Division, fordi x altid skal stå alene til sidst", isCorrect: false },
      ],
      explanationDa: "x er lagt sammen med 9 (plus), så man bruger den MODSATTE regningsart, subtraktion, og trækker 9 fra begge sider: x=4−9=−5. At lægge 9 til i stedet (den samme regningsart som allerede står der) ville ikke isolere x — det ville fejlagtigt give x=13, som ikke opfylder ligningen (13+9=22≠4).",
    },
  },
  {
    catalogueCode: "HF-MAT-C-05-05",
    familyId: "linear-equation.one-step-multiplicative.v1",
    generatorVersion: "linear-equation-onestep-v1",
    workedExample: {
      problemDa: "Løs ligningen −3x=18, og forklar hvorfor løsningen bliver negativ, selvom 18 er positiv.",
      bodyDa:
        "Når x er ganget med en koefficient, isolerer man x ved at dividere BEGGE sider med den koefficient — fortegnet hører med til koefficienten, ikke kun selve tallet.\n\n" +
        "−3x=18: koefficienten er −3 (ikke 3). Dividér begge sider med −3: x = 18/(−3) = −6.\n\n" +
        "Et typisk fejltrin er at dividere med 3 i stedet for −3 og glemme fortegnet — det ville fejlagtigt give x=6. Tjekker man det i den oprindelige ligning: −3·6 = −18, hvilket IKKE er 18, så x=6 er forkert.\n\n" +
        "Den korrekte løsning x=−6 stemmer: −3·(−6) = 18 ✓ — et negativt tal ganget med et negativt tal giver et positivt resultat.",
    },
    reasoningCheck: {
      promptDa: "Når man dividerer begge sider af en ligning med et negativt tal, som i −3x=18, hvad skal man huske?",
      options: [
        { id: "sign-belongs-to-coefficient", textDa: "Fortegnet hører med til koefficienten — man dividerer med −3, ikke kun med 3, så løsningen får korrekt fortegn", isCorrect: true },
        { id: "ignore-sign", textDa: "Man ignorerer fortegnet og dividerer kun med tallet 3", isCorrect: false },
        { id: "always-positive", textDa: "Resultatet bliver altid positivt, uanset fortegnet på koefficienten", isCorrect: false },
      ],
      explanationDa: "Koefficienten i −3x=18 er −3, ikke 3. Dividerer man med −3, fås x=18/(−3)=−6 — og −3·(−6)=18 stemmer. Dividerer man i stedet (forkert) kun med 3, fås x=6, men −3·6=−18≠18, så det tjek afslører fejlen.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-05-06",
    familyId: "linear-equation.two-step.v1",
    generatorVersion: "linear-equation-v1",
    workedExample: {
      problemDa: "Løs ligningen 3x+7=22 i den rigtige rækkefølge, og forklar hvorfor man fjerner det konstante led FØR man dividerer med koefficienten.",
      bodyDa:
        "En ligning med flere regnetrin løses i en fast rækkefølge: fjern først det konstante led (addition/subtraktion), og dividér med koefficienten bagefter.\n\n" +
        "3x+7=22: træk 7 fra begge sider: 3x=15. Dividér begge sider med 3: x=5. Tjek: 3·5+7=22 ✓.\n\n" +
        "Hvorfor denne rækkefølge? Dividerer man med 3 FØRST, før det konstante led er fjernet, deler man BÅDE 3x og 7 med 3: (3x+7)/3 = x + 7/3 — og pludselig står man med brøker (7/3 og 22/3) langt tidligere i udregningen end nødvendigt. At fjerne det konstante led først holder tallene hele så længe som muligt.\n\n" +
        "Samme rækkefølge gælder med negativ koefficient: 20−2x=8 giver, efter at trække 20 fra begge sider, −2x=−12, og dividerer man med −2, fås x=6. Tjek: 20−2·6=8 ✓.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor løser man typisk 3x+7=22 ved FØRST at trække 7 fra, og BAGEFTER at dividere med 3 — ikke omvendt?",
      options: [
        { id: "avoid-early-fractions", textDa: "Fordi man undgår at indføre brøker tidligt i udregningen; deler man med 3 først, før det konstante led er fjernet, får både 7 og 22 brøker", isCorrect: true },
        { id: "only-correct-order", textDa: "Fordi det er den eneste rækkefølge, der giver det rigtige svar", isCorrect: false },
        { id: "sign-rule", textDa: "Fordi fortegnsregler kun virker, hvis man regner i netop denne rækkefølge", isCorrect: false },
      ],
      explanationDa: "Begge rækkefølger kan i princippet give det rigtige svar, men dividerer man med 3 før det konstante led 7 er fjernet, deler man HELE ligningen med 3 og får brøker (x+7/3=22/3) langt før nødvendigt. At fjerne det konstante led først holder regningen med hele tal længst muligt.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-05-10",
    familyId: "linear-equation.verify-solution.v1",
    generatorVersion: "linear-equation-verify-v1",
    workedExample: {
      problemDa: "Kontrollér om x=4 er en løsning til ligningen 4x−3=17, ved at indsætte i den OPRINDELIGE ligning — og find derefter den rigtige løsning.",
      bodyDa:
        "At kontrollere en løsning betyder at indsætte den foreslåede værdi i hele den OPRINDELIGE ligning og beregne hver side separat — ikke i et mellemtrin, man selv har omskrevet undervejs.\n\n" +
        "4x−3=17 med x=4: venstreside = 4·4−3 = 16−3 = 13. Højreside = 17. 13≠17, så x=4 er IKKE en løsning — selv hvis en tidligere mellemregning fejlagtigt antydede det.\n\n" +
        "Den rigtige løsning er x=5: venstreside = 4·5−3 = 20−3 = 17. Højreside = 17. 17=17 ✓ — x=5 ER løsningen.\n\n" +
        "Hvorfor skal kontrollen ske i den OPRINDELIGE ligning? Hvis der er sket en fejl i en tidligere omskrivning, og man kun tjekker kandidaten mod det allerede forkerte mellemtrin, vil kontrollen fejlagtigt 'bekræfte' et svar, der i virkeligheden er forkert.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor skal man kontrollere en løsning i ligningens OPRINDELIGE form, og ikke i et mellemtrin man selv har omskrevet undervejs?",
      options: [
        { id: "earlier-error-hidden", textDa: "Fordi en fejl i en tidligere omskrivning kan gå ubemærket, hvis man kun tjekker mod det allerede forkerte mellemtrin", isCorrect: true },
        { id: "doesnt-matter", textDa: "Det er lige meget, hvilket trin man tjekker i, så længe man har regnet rigtigt undervejs", isCorrect: false },
        { id: "never-use-intermediate", textDa: "Mellemtrin kan aldrig bruges til noget som helst, heller ikke til at regne videre", isCorrect: false },
      ],
      explanationDa: "Kontrol handler om at opdage fejl — også fejl, der er sket undervejs. Tjekker man kun mod et mellemtrin, der i sig selv indeholder en fejl, vil kandidaten se ud til at passe, selvom den oprindelige ligning slet ikke er opfyldt. Derfor skal begge sider af den OPRINDELIGE ligning beregnes direkte.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-05-11",
    familyId: "linear-equation.graphical-solve.v1",
    generatorVersion: "linear-equation-graphical-v1",
    workedExample: {
      problemDa: "Løs ligningen 2x+1=x+4 grafisk ved at opfatte siderne som f(x)=2x+1 og g(x)=x+4, og forklar hvorfor det er x-KOORDINATEN i skæringspunktet, der er løsningen — ikke y-koordinaten.",
      bodyDa:
        "En ligning kan løses grafisk ved at opfatte venstre- og højreside som to funktioner, tegne deres grafer, og finde skæringspunktet.\n\n" +
        "2x+1=x+4 giver f(x)=2x+1 og g(x)=x+4. Tegner man begge linjer, skærer de hinanden i punktet (3,7).\n\n" +
        "Skæringspunktets x-koordinat, 3, er løsningen til ligningen — fordi det netop er den x-værdi, hvor de to udtryk har samme værdi, hvilket er det, ligningen 2x+1=x+4 spørger om. y-koordinaten, 7, er blot den fælles værdi, funktionerne har DÉR — ikke selve svaret på spørgsmålet 'for hvilken x er siderne lige store?'.\n\n" +
        "Algebraisk kontrol: 2·3+1=7 og 3+4=7 ✓ — begge sider giver 7 for x=3, hvilket bekræfter den aflæste løsning.",
    },
    reasoningCheck: {
      promptDa: "I skæringspunktet (3,7) for f(x)=2x+1 og g(x)=x+4, hvilken koordinat er løsningen til ligningen 2x+1=x+4?",
      options: [
        { id: "x-coordinate", textDa: "x-koordinaten (3) — det er den x-værdi, hvor de to funktioner har samme værdi", isCorrect: true },
        { id: "y-coordinate", textDa: "y-koordinaten (7), fordi det er dér graferne mødes", isCorrect: false },
        { id: "both", textDa: "Begge koordinater tilsammen udgør løsningen", isCorrect: false },
      ],
      explanationDa: "Ligningen 2x+1=x+4 spørger: 'for hvilken x er venstre- og højreside lige store?' Skæringspunktets x-koordinat (3) svarer præcis på det. y-koordinaten (7) er bare den værdi, begge funktioner har i det punkt — ikke selve den ubekendte, ligningen handler om.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-05-13",
    familyId: "linear-equation.word-problem.v1",
    generatorVersion: "linear-equation-word-problem-v1",
    workedExample: {
      problemDa: "En cykeludlejning koster 40 kr i fast gebyr plus 25 kr pr. time. Opstil en ligning for at finde, hvor mange timer cyklen har været lejet, hvis den samlede pris var 140 kr — og forklar hvorfor svaret skal tolkes med enhed.",
      bodyDa:
        "Først vælges og beskrives den ubekendte: lad x være antal timer, cyklen er lejet (enhed: timer).\n\n" +
        "Prisen består af en fast del (40 kr, uanset lejetid) og en variabel del (25 kr pr. time gange antal timer): 25x+40=140.\n\n" +
        "Løsning: 25x=100 → x=4.\n\n" +
        "Svaret skal fortolkes i den oprindelige sammenhæng, ikke kun som et nøgent tal: 'cyklen blev lejet i 4 timer', ikke bare 'x=4'.\n\n" +
        "Det er afgørende at skelne mellem et gebyr for HELE lejemålet (de 40 kr, betales kun én gang) og en pris PR. TIME (de 25 kr, gange antal timer) — forveksler man disse, fx ved at skrive 40x+25=140, modellerer ligningen en helt anden (forkert) situation.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor er det vigtigt at skrive, hvad den ubekendte x konkret betyder (med enhed), FØR man opstiller ligningen i en tekstopgave?",
      options: [
        { id: "ensures-correct-model", textDa: "Fordi det sikrer, at ligningen rent faktisk modellerer opgaven korrekt, og at svaret til sidst kan fortolkes med korrekt enhed", isCorrect: true },
        { id: "just-formality", textDa: "Det er kun en formalitet uden betydning for selve udregningen", isCorrect: false },
        { id: "always-money", textDa: "Fordi x i en tekstopgave altid skal betyde antal kroner", isCorrect: false },
      ],
      explanationDa: "Når man klart definerer, at x betyder 'antal timer cyklen er lejet', bliver det tydeligt hvilke led i ligningen hører til det faste gebyr og hvilke hører til den variable del — og det bliver muligt at svare med ord og enhed ('4 timer'), ikke bare et løsrevet tal.",
    },
  },
];

type VerifiedLesson = {
  lessonId: string;
  workedExample: typeof lessonContentBlocks.$inferSelect;
  toDelete: (typeof lessonContentBlocks.$inferSelect)[];
};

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
