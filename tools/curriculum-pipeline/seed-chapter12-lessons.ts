/**
 * "CONTINUED CURRICULUM DEVELOPMENT" directive, Priority 1 — chapter 12
 * ("Logaritmer")'s own worked examples and reasoning checks, for all 6
 * lessons whose families were built and approved this session. All 6
 * are fresh "video-only" lessons (confirmed via each `FreshLessonSeed`'s
 * own `checkFreshLesson` guard at run time, never assumed).
 *
 * Every worked-example number below is copied directly from that
 * lesson's own `workedExamples` field in its lesson-context file
 * (src/lib/exercise-generation/lesson-contexts/hf-mat-c-12-*.ts), which
 * in turn is extracted from that lesson's real manuscript.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter12-lessons.ts [--dry-run]
 */
import { runFreshLessonSeedBatch, type FreshLessonSeed } from "./migration-engine";

const FRESH_SEEDS: FreshLessonSeed[] = [
  {
    catalogueCode: "HF-MAT-C-12-01",
    familyId: "logarithm.evaluate.v1",
    generatorVersion: "logarithm-evaluate-v1",
    workedExample: {
      problemDa: "Bestem log(1000), log(1) og log(0,1). Forklar hver gang, hvilken eksponent du leder efter.",
      bodyDa:
        "log(1000): hvilken eksponent skal 10 opløftes i for at give 1000? 10·10·10=1000, så eksponenten er 3: log(1000)=3.\n\n" +
        "log(1): 10 opløftet i 0 er 1 (det gælder for enhver positiv potens' grundtal), så log(1)=0.\n\n" +
        "log(0,1): 0,1 er en tiendedel, og 10 opløftet i −1 giver netop 1/10=0,1, så log(0,1)=−1. Bemærk, at argumentet (0,1) er mindre end 1, men stadig positivt — det er RESULTATET (−1), der er negativt, ikke argumentet.\n\n" +
        "Et tal, der ikke er en eksakt potens af 10, kræver et digitalt værktøj: log(20)≈1,301, fordi 20 ligger mellem 10¹=10 og 10²=100, så vi forventer en eksponent mellem 1 og 2 — hvilket stemmer.",
    },
    reasoningCheck: {
      promptDa: "Kan man beregne logaritmen til 0 eller til et negativt tal?",
      options: [
        {
          id: "no-powers-of-ten-always-positive",
          textDa: "Nej — en potens af 10 (10^x) er altid positiv, uanset hvor negativ eksponenten x er, så 10^x rammer aldrig 0 eller et negativt tal. Logaritmen til 0 eller et negativt tal findes derfor ikke blandt de reelle tal",
          isCorrect: true,
        },
        { id: "yes-very-negative", textDa: "Ja, man skal bare bruge en meget negativ eksponent", isCorrect: false },
        { id: "only-zero-not-negative", textDa: "Logaritmen til 0 er defineret (den er 0), men logaritmen til et negativt tal er det ikke", isCorrect: false },
      ],
      explanationDa:
        "10 opløftet i et HVILKET SOM HELST reelt tal er altid positivt — en meget negativ eksponent giver et tal meget tæt på 0 (fx 10^−100 er et ufatteligt lille, men stadig positivt tal), men aldrig nul eller negativt. Da logaritmen netop spørger 'hvilken eksponent giver dette tal', findes der ingen eksponent, der giver 0 eller et negativt tal — logaritmen til disse er derfor slet ikke defineret blandt de reelle tal.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-12-02",
    familyId: "logarithm.evaluate.v1",
    generatorVersion: "logarithm-evaluate-v1",
    workedExample: {
      problemDa: "Løs ligningen 10^x = 500 for x, og kontrollér resultatet.",
      bodyDa:
        "Ligningen 10^x=500 betyder det samme som x=log(500) — de to udsagn er ækvivalente (en dobbeltpil mellem dem), fordi de beskriver præcis de samme løsninger.\n\n" +
        "På et digitalt værktøj: x=log(500)≈2,699. Det er et eksakt svar (x=log(500)), som vi først afrunder, når vi skal skrive et decimaltal.\n\n" +
        "Kontrol: indsæt den uafrundede værdi som eksponent på 10 igen: 10^2,699…≈500 (bortset fra eventuel afrunding) — det bekræfter løsningen.\n\n" +
        "Et andet eksempel: 10^x=0,01. Da 0,01=1/100=10^−2, er x=log(0,01)=−2. Og 10^x=1 har løsningen x=0 (fordi 10^0=1) — vigtigt ikke at forveksle dette med 'logaritmen til 0', som slet ikke er defineret.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor kan man omskrive 10^x=c (for c positiv) direkte til x=log(c), uden videre mellemregning?",
      options: [
        {
          id: "equivalent-by-definition",
          textDa: "Fordi log(c) netop ER DEFINERET som den eksponent, 10 skal opløftes i for at give c — de to udsagn 10^x=c og x=log(c) beskriver derfor samme sammenhæng, bare skrevet to forskellige veje",
          isCorrect: true,
        },
        { id: "coincidence-for-this-c", textDa: "Det er et tilfælde, der kun gælder for bestemte værdier af c", isCorrect: false },
        { id: "need-to-solve-first", textDa: "Man skal først løse ligningen på en anden måde, før man kan skrive x=log(c)", isCorrect: false },
      ],
      explanationDa:
        "Titalslogaritmen log(c) er pr. definition den eksponent, man skal sætte på 10 for at ramme c. Ligningen 10^x=c spørger om netop denne eksponent. De to måder at skrive det — 10^x=c og x=log(c) — er derfor ikke to forskellige påstande, der skal bevises ens; de ER den samme påstand, bare udtrykt på to måder, og det gælder for ETHVERT positivt c, ikke kun særlige tal.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-12-03",
    familyId: "logarithm.power-rule.v1",
    generatorVersion: "logarithm-power-rule-v1",
    workedExample: {
      problemDa: "Beregn log(2³) på to forskellige måder, og bekræft at de giver samme resultat. Omskriv derefter log(5⁻²) ved hjælp af reglen.",
      bodyDa:
        "Direkte: 2³=2·2·2=8, så log(2³)=log(8)≈0,903.\n\n" +
        "Via reglen log(a^x)=x·log(a): log(2³)=3·log(2)≈3·0,301≈0,903 — samme resultat som den direkte metode, fordi reglen netop beskriver denne sammenhæng for ethvert positivt grundtal a.\n\n" +
        "log(5⁻²): eksponenten −2 flyttes ned foran logaritmen MED sit eget fortegn: log(5⁻²)=−2·log(5). Bemærk, at eksponenten her er negativ, så resultatet −2·log(5) også bliver negativt (log(5) selv er positivt, da 5>1).\n\n" +
        "En typisk fejl: log(6) er IKKE 6·log(1) — reglen gælder kun, når argumentet reelt HAR formen af en potens (her er 6 ikke skrevet som en potens af noget bestemt grundtal).",
    },
    reasoningCheck: {
      promptDa: "Kan logaritmereglen log(a^x)=x·log(a) bruges til at omskrive log(6) til 6·log(1)?",
      options: [
        {
          id: "no-six-is-not-a-power-form",
          textDa: "Nej — reglen gælder kun, når argumentet REELT har formen 'grundtal opløftet i en eksponent'. 6 er her slet ikke skrevet som en potens; at se '6' som '6 opløftet i 1' og derefter flytte netop DET 1-tal ned ville være en misforståelse af reglen, ikke en gyldig anvendelse af den",
          isCorrect: true,
        },
        { id: "yes-any-number-works", textDa: "Ja, et hvilket som helst tal x kan altid omskrives til x·log(1)", isCorrect: false },
        { id: "only-for-primes", textDa: "Det virker kun for primtal som 6 — nej, 6 er faktisk ikke et primtal, men reglen ville stadig ikke gælde på denne måde", isCorrect: false },
      ],
      explanationDa:
        "Reglen log(a^x)=x·log(a) handler om at flytte en EKSPONENT ned foran logaritmen. Når man skriver log(6), er 6 blot selve argumentet — der er ingen eksponent at flytte ned, fordi 6 ikke her indgår som en potens af noget bestemt grundtal i opgaven. At 'opfinde' en eksponent 1 og et grundtal 1 (6=6¹, og derefter fejlagtigt bruge log(1) i stedet for log(6) selv) er netop den typiske fejl manuskriptet advarer imod.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-12-04",
    familyId: "logarithm.solve-exponential-equation.v1",
    generatorVersion: "logarithm-solve-exponential-equation-v1",
    workedExample: {
      problemDa: "Løs ligningen 3^x=20 for x, og forklar hvert trin.",
      bodyDa:
        "Estimat først: 3²=9 og 3³=27. Da 20 ligger mellem 9 og 27, må x ligge mellem 2 og 3.\n\n" +
        "x kan ikke isoleres ved division, fordi x ikke er ganget med 3 — x står i eksponenten. Vi tager derfor titalslogaritmen på begge sider: log(3^x)=log(20).\n\n" +
        "Logaritmereglen for potenser flytter x ned som faktor: x·log(3)=log(20). Nu står x som en almindelig faktor, så vi dividerer begge sider med log(3) (gyldigt, fordi log(3)≠0): x=log(20)/log(3)≈2,727.\n\n" +
        "Resultatet (mellem 2 og 3) stemmer med vores estimat. Kontrol: 3^2,727…≈20.\n\n" +
        "Et eksempel med grundtal mellem 0 og 1: 0,5^x=1/8 giver x=log(1/8)/log(0,5)=3 (kontrol: 0,5·0,5·0,5=1/8). Her er BÅDE log(1/8) og log(0,5) negative, så kvotienten (brøken af to negative tal) bliver positiv.",
    },
    reasoningCheck: {
      promptDa: "I ligningen 3^x=20 kan man ikke finde x ved at dividere begge sider med 3. Hvorfor ikke?",
      options: [
        {
          id: "x-is-exponent-not-factor",
          textDa: "Fordi x står i EKSPONENTEN, ikke som en faktor ganget med 3 — division 'fjerner' kun en faktor, man er ganget MED, og det er x her ikke",
          isCorrect: true,
        },
        { id: "division-always-works", textDa: "Man kan faktisk godt dividere med 3 — det giver bare et forkert svar, man skal huske at rette bagefter", isCorrect: false },
        { id: "twenty-is-the-problem", textDa: "Det er, fordi 20 ikke er delbart med 3", isCorrect: false },
      ],
      explanationDa:
        "Division med 3 ville fungere, hvis ligningen var '3·x=20' (x ganget med 3). Men i '3^x=20' er x en EKSPONENT — 3 bliver ganget med sig selv x gange, x er ikke selv en faktor i et produkt med 3. Det er netop derfor, man har brug for en helt anden regneoperation (en logaritme) for at 'hente x ned' fra eksponent-positionen.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-12-05",
    familyId: "logarithm.solve-exponential-equation.v1",
    generatorVersion: "logarithm-solve-exponential-equation-v1",
    workedExample: {
      problemDa: "En opsparing på 8.000 kr. vokser med 5 % om året, uden indskud eller hævning. Hvornår når opsparingen ifølge modellen 10.000 kr.?",
      bodyDa:
        "Modellen er f(x)=8.000·1,05^x. Vi søger x, hvor f(x)=10.000, altså 8.000·1,05^x=10.000.\n\n" +
        "Potensen 1,05^x er ganget med 8.000 — den skal stå ALENE, før vi kan bruge en logaritme. Vi dividerer derfor begge sider med 8.000: 1,05^x=10.000/8.000=1,25.\n\n" +
        "Nu er det en almindelig a^x=c-ligning: tag log på begge sider, brug potensreglen, og isolér x: x=log(1,25)/log(1,05)≈4,57 år.\n\n" +
        "Fortolkning i praksis: hvis renten kun tilskrives ved HELE år, må vi undersøge de faktiske hele terminer. Efter 4 terminer er beløbet ≈9.724,05 kr. (ikke nok), efter 5 terminer ≈10.210,25 kr. (nok). Det relevante praktiske svar er derfor 5 hele terminer — IKKE en simpel afrunding af 4,57 til 5, selvom det her giver samme tal; den rigtige metode er at tjekke hvert helt år for sig.",
    },
    reasoningCheck: {
      promptDa: "For at løse 8.000·1,05^x=10.000 for x, kan man tage logaritmen på begge sider af ligningen, SOM DEN STÅR, med det samme?",
      options: [
        {
          id: "no-isolate-power-first",
          textDa: "Nej — man skal først dividere begge sider med 8.000, så potensen 1,05^x står alene. Ellers kan logaritmereglen for potenser ikke anvendes korrekt på hele udtrykket",
          isCorrect: true,
        },
        { id: "yes-directly", textDa: "Ja, man kan tage log på begge sider direkte og bruge potensreglen på det samlede udtryk 8.000·1,05^x med det samme", isCorrect: false },
        { id: "b-does-not-matter", textDa: "Det er ligegyldigt, om man dividerer med 8.000 først eller ikke — resultatet bliver det samme enten måde", isCorrect: false },
      ],
      explanationDa:
        "Logaritmereglen for potenser, log(a^x)=x·log(a), gælder for logaritmen til en REN potens — ikke for logaritmen til et PRODUKT af en begyndelsesværdi og en potens. Man skal derfor først isolere potensen 1,05^x alene (ved at dividere begge sider med begyndelsesværdien 8.000), før man tager logaritmen og anvender potensreglen korrekt.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-12-06",
    familyId: "logarithm.model-evaluate-and-solve.v1",
    generatorVersion: "logarithm-model-v1",
    workedExample: {
      problemDa: "En model for lydniveau er f(x)=98−20·log(x), hvor x er afstanden i meter til en boremaskine, og f(x) er lydniveauet i dB. Beregn lydniveauet 4 meter fra maskinen, og find derefter, hvor langt væk man skal være for et lydniveau på 80 dB.",
      bodyDa:
        "Beregning af f(4): indsæt x=4 i forskriften: f(4)=98−20·log(4). Log(4)≈0,60206. Gang med 20: ≈12,0412. Træk fra 98: f(4)≈85,96 dB.\n\n" +
        "Det omvendte spørgsmål: vi kender nu funktionsværdien (80), men ikke x. Ligningen er 98−20·log(x)=80.\n\n" +
        "Træk 98 fra på begge sider: −20·log(x)=80−98=−18. Dividér med −20: log(x)=−18/−20=0,9. Det betyder, at x=10^0,9≈7,94 meter.\n\n" +
        "Kontrol af retningen: f(10)=98−20·log(10)=98−20·1=78 dB — MINDRE end ved 4 meter, som forventet, da lydniveauet aftager, når afstanden vokser (det negative fortegn på 20·log(x) i forskriften).",
    },
    reasoningCheck: {
      promptDa: "Modellen f(x)=98−20·log(x) kræver, at x er positiv. Hvorfor kan man ikke beregne f(0)?",
      options: [
        {
          id: "log-zero-undefined",
          textDa: "Fordi log(0) ikke er defineret — der findes ingen eksponent, 10 kan opløftes i, der giver 0, og derfor giver forskriften ingen mening ved x=0",
          isCorrect: true,
        },
        { id: "f-zero-is-just-98", textDa: "Man kan godt — f(0) er bare 98, fordi 20 gange nul er nul", isCorrect: false },
        { id: "distance-cannot-be-zero-physically", textDa: "Det er kun, fordi en afstand på 0 meter er fysisk umulig i praksis, ikke fordi formlen selv har et problem", isCorrect: false },
      ],
      explanationDa:
        "Modellens forskrift indeholder log(x), og titalslogaritmen er kun defineret for positive argumenter. Ved x=0 ville man skulle beregne log(0), som slet ikke findes blandt de reelle tal — det er en matematisk begrænsning i selve logaritmefunktionen, ikke kun en praktisk begrænsning ved, at en afstand på 0 meter er urealistisk.",
    },
  },
];

runFreshLessonSeedBatch(FRESH_SEEDS);
