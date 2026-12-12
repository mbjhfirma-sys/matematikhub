/**
 * The 4-lesson "missing content pair" backlog item flagged in the
 * 2026-12-12 independent-audit correction pass: HF-MAT-C-01-01, 05-07,
 * 05-08, 05-09 each already have an approved family AND a wired dynamic
 * widget, but no worked_example/"Forstå hvorfor" pair yet — the one
 * thing standing between them and `isFunctionallyReady`. Additive only
 * (`runFreshLessonSeedBatch`/`FreshLessonSeed`): inserts a worked_example
 * + knowledge_check, refuses if either already exists or if any block on
 * the lesson has a real student completion.
 *
 * Every worked-example number below is the lesson's own manuscript
 * example (see each lesson context's own `workedExamples` in
 * `src/lib/exercise-generation/lesson-contexts/`), not invented. Each
 * reasoning check targets the specific non-obvious point that lesson's
 * own `conceptsIntroduced`/`calculationMethodsTaught` flags, not a
 * generic "did you get the right answer" restatement.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-ch01-ch05-content-pairs.ts [--dry-run]
 */
import { runFreshLessonSeedBatch, type FreshLessonSeed } from "./migration-engine";

const FRESH_SEEDS: FreshLessonSeed[] = [
  {
    catalogueCode: "HF-MAT-C-01-01",
    familyId: "number-sets.classify.v1",
    generatorVersion: "number-sets-classify-v1",
    workedExample: {
      problemDa:
        "Afgør, hvilken den MINDSTE talmængde hvert af følgende tal hører til, og begrund hver gang: 5, −3, 0,75 og √9.",
      bodyDa:
        "5 er et af de tal, vi tæller med (1, 2, 3, …), så det er naturligt — og dermed automatisk også helt, rationalt og reelt, da talmængderne ligger indeni hinanden som cirkler.\n\n" +
        "−3 er ikke naturligt (det er negativt), men det er et helt tal. Det kan også skrives som brøken −3/1, så det er samtidig rationalt.\n\n" +
        "0,75 kan skrives som brøken 3/4 — et helt tal delt med et helt tal (nævneren ikke nul) — så det er rationalt. Det er IKKE et helt tal, fordi det har en decimaldel, der ikke går op.\n\n" +
        "√9 ser ud, som om det burde være irrationalt, fordi der står et rodtegn. Men √9 = 3, fordi 3 · 3 = 9 — og 3 er naturligt. Det er VÆRDIEN af tallet, der afgør talmængden, ikke om der står et rodtegn i udtrykket.",
    },
    reasoningCheck: {
      promptDa:
        "√9 er naturligt, selvom der står et kvadratrodstegn i udtrykket. Hvorfor gør rodtegnet ikke √9 til et irrationalt tal?",
      options: [
        {
          id: "value-decides-not-notation",
          textDa: "Fordi det er tallets VÆRDI, der afgør talmængden — og √9 har værdien 3, som er naturligt. Et rodtegn gør kun et tal irrationalt, hvis den udregnede værdi selv er irrational",
          isCorrect: true,
        },
        { id: "root-signs-always-rational", textDa: "Fordi et kvadratrodstegn af et helt tal altid giver et rationalt tal", isCorrect: false },
        { id: "nine-is-special", textDa: "Fordi 9 er et særligt tal, der er undtaget fra reglen om rodtegn og irrationale tal", isCorrect: false },
      ],
      explanationDa:
        "Et tal hører til en talmængde på baggrund af, hvad det ER VÆRD — ikke hvordan det er skrevet. √9 er bare en anden måde at skrive tallet 3 på, og 3 er naturligt. Modsat er √2 irrationalt, fordi værdien af √2 (≈1,414…) selv er irrational — der findes ingen to hele tal, der kan danne den som en brøk. Reglen 'rodtegn ⇒ irrationalt' er altså forkert i begge retninger: nogle rodtegn giver pæne hele tal (√9, √16, √25, …), og man skal altid regne værdien ud først.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-05-07",
    familyId: "linear-equation.both-sides.v1",
    generatorVersion: "linear-equation-advanced-v1",
    workedExample: {
      problemDa: "Løs ligningen 5x − 1 = 3x + 17, hvor x optræder på begge sider af lighedstegnet.",
      bodyDa:
        "Først samler vi x-leddene på én side. Vi trækker 3x fra på begge sider af ligningen: 5x − 1 − 3x = 3x + 17 − 3x, hvilket giver 2x − 1 = 17.\n\n" +
        "Vi valgte at trække 3x fra (ikke 5x), fordi det efterlader den STØRSTE koefficient (2x er positiv) — havde vi i stedet trukket 5x fra begge sider, havde vi fået −2x på venstre side, hvilket kræver et ekstra fortegnsskift senere.\n\n" +
        "Nu lægger vi 1 til på begge sider for at isolere x-leddet: 2x − 1 + 1 = 17 + 1, altså 2x = 18.\n\n" +
        "Til sidst dividerer vi begge sider med 2: x = 18/2 = 9.",
    },
    reasoningCheck: {
      promptDa:
        "Ligningen 2x + 3 = 2x + 3 reducerer til 0 = 0, når x-leddene trækkes fra på begge sider. Hvad betyder dette resultat for løsningen?",
      options: [
        {
          id: "infinitely-many-solutions",
          textDa: "Ligningen har uendeligt mange løsninger — ethvert x gør ligningen sand, fordi de to sider var identiske udtryk fra starten",
          isCorrect: true,
        },
        { id: "no-solution", textDa: "Ligningen har ingen løsning, fordi 0 = 0 er et meningsløst udsagn", isCorrect: false },
        { id: "x-equals-zero", textDa: "Resultatet 0 = 0 betyder, at x = 0 er den eneste løsning", isCorrect: false },
      ],
      explanationDa:
        "Når ALLE x-led forsvinder under omskrivningen, siger det resterende udsagn noget om ligningen SELV, ikke om et bestemt x. 0 = 0 er altid sandt — det indeholder slet ikke x længere — så udsagnet er sandt for ethvert valg af x, og ligningen har uendeligt mange løsninger. (Hvis man i stedet var endt med et falsk udsagn uden x, fx 0 = 3, ville ligningen omvendt have ingen løsninger overhovedet — heller ikke det handler om et specifikt x.)",
    },
  },
  {
    catalogueCode: "HF-MAT-C-05-08",
    familyId: "linear-equation.parentheses.v1",
    generatorVersion: "linear-equation-advanced-v1",
    workedExample: {
      problemDa: "Løs ligningen 3(x + 2) = 4x − 11.",
      bodyDa:
        "Ligninger med parenteser løses i to faser: først ganges parentesen ud, derefter bruges de almindelige ligningsregler.\n\n" +
        "Fase 1 — gang parentesen ud: 3(x + 2) = 3·x + 3·2 = 3x + 6. Ligningen bliver nu 3x + 6 = 4x − 11.\n\n" +
        "Fase 2 — almindelige ligningsregler: vi trækker 3x fra begge sider, så 6 = x − 11. Vi lægger 11 til på begge sider: x = 17.",
    },
    reasoningCheck: {
      promptDa:
        "I udtrykket 10 − (x − 2) bliver parentesen til −x + 2, altså 10 − (x − 2) = 10 − x + 2. Hvorfor skifter BÅDE x og 2 fortegn, ikke kun det første led?",
      options: [
        {
          id: "minus-multiplies-every-term",
          textDa: "Fordi minusset foran parentesen betyder 'gang hele parentesen med −1', og −1 gange hvert led inde i parentesen (både x og −2) giver et fortegnsskift på BÅDE led: −x og +2",
          isCorrect: true,
        },
        { id: "only-first-term-flips", textDa: "Fordi det kun er det første led i parentesen, der skal have skiftet fortegn, mens resten er uændret", isCorrect: false },
        { id: "fixed-rule-minus-plus", textDa: "Fordi man altid skal skrive −x + 2, uanset hvad der faktisk står inde i parentesen, når der er minus foran", isCorrect: false },
      ],
      explanationDa:
        "−(x − 2) er det samme som (−1)·(x − 2), og en multiplikation ind i en parentes rammer ALLE led inde i parentesen, ikke kun det første. (−1)·x giver −x, og (−1)·(−2) giver +2 (minus gange minus er plus). Derfor bliver resultatet −x + 2, ikke −x − 2. Havde man kun skiftet fortegn på x-leddet, ville man regne forkert videre: 10 − x − 2 = 5 giver x = 3, mens det korrekte svar (fra 10 − x + 2 = 5) er x = 7.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-05-09",
    familyId: "linear-equation.fractions.v1",
    generatorVersion: "linear-equation-advanced-v1",
    workedExample: {
      problemDa: "Løs ligningen x/2 + x/3 = 10.",
      bodyDa:
        "Nævnerne i ligningen er 2 og 3. Den mindste fællesnævner for 2 og 3 er 6.\n\n" +
        "Vi ganger BEGGE SIDER af ligningen med 6, led for led: 6·(x/2) + 6·(x/3) = 6·10, hvilket giver 3x + 2x = 60.\n\n" +
        "Nu er brøkerne væk, og ligningen er en almindelig førstegradsligning: 3x + 2x = 60, altså 5x = 60.\n\n" +
        "Til sidst dividerer vi med 5: x = 60/5 = 12.",
    },
    reasoningCheck: {
      promptDa:
        "I ligningen x/4 + 2 = x/6 + 3 ganges begge sider med fællesnævneren 12. Den konstante 2 bliver dermed til 24 (2·12), ikke bare stående som 2. Hvorfor skal 2 også ganges med 12?",
      options: [
        {
          id: "whole-side-multiplied",
          textDa: "Fordi HELE hver side af ligningen — ikke kun de led, der indeholder en brøk — skal ganges med fællesnævneren, for at begge sider forbliver lige store og ligningen forbliver i balance",
          isCorrect: true,
        },
        { id: "only-fraction-terms", textDa: "2 ganges ikke op — kun leddene med en brøk (x/4 og x/6) skal ganges med 12, så facit skulle være 3x + 2 = 2x + 3", isCorrect: false },
        { id: "nearest-denominator", textDa: "2 skal kun ganges med den nævner, der står tættest på den i ligningen (4), ikke hele fællesnævneren 12", isCorrect: false },
      ],
      explanationDa:
        "At gange 'begge sider' af en ligning med et tal betyder at gange HVERT led på begge sider med det tal — ellers er de to sider ikke længere lige store, og ligningens løsning ville ændre sig. Venstre side x/4 + 2 ganget med 12 giver 12·(x/4) + 12·2 = 3x + 24. Havde man kun ganget brøkleddet (3x) og ladet 2 stå uændret, ville man reelt have ændret ligningen til en anden ligning med en anden løsning — ikke bare fjernet brøkerne fra den oprindelige.",
    },
  },
];

runFreshLessonSeedBatch(FRESH_SEEDS);
