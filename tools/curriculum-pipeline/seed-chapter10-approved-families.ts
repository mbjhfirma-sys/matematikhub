/**
 * "CONTINUED IMPLEMENTATION" directive, immediate priority 1: HF-MAT-C-10-02,
 * 10-03 and 10-05 already have an approved family (confirmed via
 * docs/mathhub-master-prompt/curriculum-coverage-report.json —
 * linear-function.slope-from-points.v1 / .intercept-from-point.v1 /
 * .read-graph.v1 respectively) but each still only has a `video` block, so
 * `runFreshLessonSeedBatch` (migration-engine.ts) applies cleanly — same
 * pattern as seed-ready-chapter10-lessons.ts.
 *
 * Every worked-example number below is copied directly from that lesson's
 * own `workedExamples` field in its lesson-context file
 * (src/lib/exercise-generation/lesson-contexts/hf-mat-c-10-0{2,3,5}.ts),
 * never invented fresh here.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter10-approved-families.ts [--dry-run]
 */
import { runFreshLessonSeedBatch, type FreshLessonSeed } from "./migration-engine";

const SEEDS: FreshLessonSeed[] = [
  {
    catalogueCode: "HF-MAT-C-10-02",
    familyId: "linear-function.slope-from-points.v1",
    generatorVersion: "linear-function-slope-from-points-v1",
    workedExample: {
      problemDa: "En lineær funktion er givet ved f(x) = 3x+2. Bestem hældningskoefficienten a ved at sammenligne to forskellige punktpar på grafen.",
      bodyDa:
        "Hældningskoefficienten a er den lodrette ændring divideret med den vandrette ændring mellem to punkter på grafen.\n\n" +
        "Fra (0,2) til (1,5): ændringen er (5-2)/(1-0) = 3/1 = 3.\n\n" +
        "Fra (1,5) til (2,8): ændringen er (8-5)/(2-1) = 3/1 = 3 — nøjagtig samme a, selvom vi valgte et helt andet punktpar.\n\n" +
        "Man kan også tegne en hældningstrekant direkte: to enheder til højre og seks op giver a = 6/2 = 3. Er linjen i stedet faldende — tre enheder til højre og ni ned — giver det a = -9/3 = -3.",
    },
    reasoningCheck: {
      promptDa: "Du vælger et helt andet punktpar på den SAMME rette linje og udregner hældningen igen. Hvad sker der med resultatet?",
      options: [
        { id: "same-a", textDa: "Man får samme a igen — hældningskoefficienten er konstant for en lineær funktion, uanset hvilket punktpar man vælger", isCorrect: true },
        { id: "different-a", textDa: "Man får et andet a, fordi punkterne er forskellige", isCorrect: false },
        { id: "depends-on-side", textDa: "Det afhænger af, om punkterne ligger til højre eller venstre for y-aksen", isCorrect: false },
      ],
      explanationDa:
        "En lineær funktions graf er en ret linje, og en ret linje har netop ÉN hældning overalt. Derfor giver ethvert punktpar på linjen samme a — det er selve definitionen på, at grafen er ret, ikke en tilfældighed ved de valgte punkter.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-10-03",
    familyId: "linear-function.intercept-from-point.v1",
    generatorVersion: "linear-function-intercept-from-point-v1",
    workedExample: {
      problemDa: "En cykeludlejning har prisfunktionen p(t) = 20t+50, hvor t er antal timer. Forklar, hvad begyndelsesværdien b betyder her, og bestem den.",
      bodyDa:
        "Begyndelsesværdien b er funktionsværdien ved x=0 — leddet med a forsvinder altid, fordi a·0=0.\n\n" +
        "Her er p(0) = 20·0+50 = 50. b=50 kr. er altså startgebyret — det, man betaler uanset hvor mange timer (t) man lejer cyklen, uafhængigt af timeprisen 20 kr./time.\n\n" +
        "På samme måde: for f(x)=2x+5 er f(0)=2·0+5=5, så grafen skærer y-aksen ved (0,5). Og en linje, der skærer y-aksen ved -3, har b=-3 — uanset om linjen stiger eller falder derfra.",
    },
    reasoningCheck: {
      promptDa: "To lineære funktioner har samme begyndelsesværdi b, men forskellig hældning a — den ene er voksende, den anden aftagende. Hvad kan du sige om deres grafer?",
      options: [
        { id: "same-y-intercept", textDa: "De skærer y-aksen i det SAMME punkt, men med forskellig retning/stejlhed derfra", isCorrect: true },
        { id: "different-intercepts", textDa: "De skærer y-aksen i to forskellige punkter", isCorrect: false },
        { id: "identical-graphs", textDa: "Graferne er identiske, fordi b er den vigtigste konstant", isCorrect: false },
      ],
      explanationDa:
        "b bestemmer ALENE, hvor grafen skærer y-aksen (punktet (0,b)) — det er det eneste, b styrer. Hældningen a er en helt uafhængig egenskab, der bestemmer, hvor stejlt og i hvilken retning linjen går DERFRA. Samme b men forskellig a giver derfor to linjer, der mødes i ét og samme punkt på y-aksen, men ellers skiller fra hinanden i hver sin retning.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-10-05",
    familyId: "linear-function.read-graph.v1",
    generatorVersion: "linear-function-read-graph-v1",
    workedExample: {
      problemDa: "En ret linje på en graf går gennem punkterne (0,2) og (4,8). Bestem forskriften for linjen ved aflæsning.",
      bodyDa:
        "Først b: linjen skærer y-aksen ved x=0, og der er y=2 — altså b=2.\n\n" +
        "Så a: vælg to tydelige punkter, fx (0,2) og (4,8). Den lodrette ændring er Δy=8-2=6, den vandrette ændring er Δx=4-0=4, så a = Δy/Δx = 6/4 = 1,5.\n\n" +
        "Forskriften er derfor f(x) = 1,5x+2. Kontrol: f(4) = 1,5·4+2 = 6+2 = 8 — matcher det aflæste punkt (4,8).\n\n" +
        "Punktvalget er ligegyldigt: fra (2,4) til (4,7) på samme linje er Δx=2, Δy=3, a=3/2=1,5 — samme a igen. En anden linje, der skærer y-aksen ved 6 og falder 4 for hver 3 til højre, har a=-4/3 og b=6.",
    },
    reasoningCheck: {
      promptDa: "Du aflæser hældningen mellem to punkter på en graf, men tjekker ikke, om hvert tern på akserne svarer til netop én enhed. Hvad kan gå galt?",
      options: [
        {
          id: "wrong-scale-wrong-slope",
          textDa: "Hvis et tern faktisk svarer til mere end én enhed, bliver den beregnede hældning forkert — selvom selve metoden (Δy/Δx) er rigtig",
          isCorrect: true,
        },
        { id: "no-difference", textDa: "Det gør ingen forskel, så længe man bruger to punkter på linjen", isCorrect: false },
        { id: "only-affects-b", textDa: "Det påvirker kun aflæsningen af b, aldrig a", isCorrect: false },
      ],
      explanationDa:
        "Δy/Δx giver kun den RIGTIGE hældning, hvis Δy og Δx faktisk er talt i de enheder, akserne viser. Svarer et tern til fx 2 enheder, men man tæller tern som om hvert tern var 1 enhed, bliver både Δy og Δx forkerte — og det samme gælder b, hvis man aflæser skæringen med y-aksen uden at tjekke skalaen der. Derfor er aksernes inddeling det første, man skal tjekke, ikke en selvfølge.",
    },
  },
];

runFreshLessonSeedBatch(SEEDS);
