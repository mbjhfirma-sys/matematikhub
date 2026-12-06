/**
 * "CONTINUED CURRICULUM DEVELOPMENT" directive — chapter 11 (Eksponentielle
 * funktioner)'s own worked examples and reasoning checks, for all 21
 * lessons whose families were built and approved this session. All 21 are
 * fresh "video-only" lessons (confirmed via each `FreshLessonSeed`'s own
 * `checkFreshLesson` guard at run time, never assumed) — `runFreshLessonSeedBatch`
 * (pure insert) is the right tool throughout, unlike chapter 10's mixed
 * batch which needed `runMigrationBatch` for one already-migrated lesson.
 *
 * Every worked-example number below is copied directly from that lesson's
 * own `workedExamples` field in its lesson-context file
 * (src/lib/exercise-generation/lesson-contexts/hf-mat-c-11-*.ts), which in
 * turn is extracted from that lesson's real manuscript. Lessons sharing one
 * family (doubling/halving-constant's three facets; model-from-context's
 * four) each get their OWN worked example drawn from their OWN lesson's
 * manuscript — never the primary lesson's example copy-pasted — since each
 * facet (concept/graphical-reading/formula, or general-shape/begyndelsesværdi/
 * construction/comparison) has a genuinely different emphasis.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter11-lessons.ts [--dry-run]
 */
import { runFreshLessonSeedBatch, type FreshLessonSeed } from "./migration-engine";

const FRESH_SEEDS: FreshLessonSeed[] = [
  {
    catalogueCode: "HF-MAT-C-11-01",
    familyId: "exponential-function.model-from-context.v1",
    generatorVersion: "exponential-function-model-from-context-v1",
    workedExample: {
      problemDa: "100 kr. udvikler sig på to måder over 3 år: (A) lineært med +20 kr./år, og (B) eksponentielt med +20 %/år. Sammenlign de to udviklinger.",
      bodyDa:
        "(A) Lineær: 100, 120, 140, 160 — der lægges PRÆCIS 20 kr. til hvert år. Tilvæksten er konstant i kroner.\n\n" +
        "(B) Eksponentiel: 100, 120, 144, 172,8 — der ganges med fremskrivningsfaktoren 1,2 hvert år (100 % + 20 % = 120 % af den foregående værdi). Tilvæksterne er 20, så 24, så 28,8 kr. — de VOKSER, selvom procentsatsen (20 %) er konstant hele tiden. Det er, fordi 20 % af et stigende beløb selv stiger.\n\n" +
        "Forskriften for den eksponentielle model er f(x)=100·1,2^x. Havde beløbet i stedet FALDET 20 %/år, ville fremskrivningsfaktoren være 0,8 (100 %-20 %=80 %), ikke 1,2.",
    },
    reasoningCheck: {
      promptDa: "I den eksponentielle model er procentsatsen (20 %) konstant hele vejen igennem. Hvorfor bliver de ÅRLIGE TILVÆKSTER i kroner (20, 24, 28,8 kr.) alligevel større og større?",
      options: [
        {
          id: "percent-of-growing-amount",
          textDa: "Fordi 20 % hvert år beregnes af et beløb, der selv er blevet større end året før — samme procent af et større tal giver et større kronebeløb",
          isCorrect: true,
        },
        { id: "rate-changes", textDa: "Fordi procentsatsen i virkeligheden stiger år for år, selvom den ser konstant ud", isCorrect: false },
        { id: "rounding-error", textDa: "Det er en afrundingsfejl — tilvæksterne burde være ens, hvis man regner helt præcist", isCorrect: false },
      ],
      explanationDa:
        "Fremskrivningsfaktoren 1,2 ganges hvert år på DEN AKTUELLE værdi, ikke på den oprindelige begyndelsesværdi. Da værdien selv vokser (100→120→144), bliver 20 % af hvert efterfølgende beløb også større i kroner (20 kr., så 24 kr., så 28,8 kr.) — selvom PROCENTEN hele tiden er den samme 20 %. Det er netop denne 'rentes rente'-effekt, der gør eksponentiel vækst grundlæggende forskellig fra lineær vækst.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-11-02",
    familyId: "exponential-function.growth-factor.v1",
    generatorVersion: "exponential-function-growth-factor-v1",
    workedExample: {
      problemDa: "En mængde på 100 ml vokser med 8 %/time. En anden mængde på 100 ml falder med 8 %/time. Bestem fremskrivningsfaktoren a for hver af de to processer.",
      bodyDa:
        "Voksende: vi beholder hele den gamle mængde (100 %) og lægger 8 % til. I alt 108 % af den gamle mængde, altså a=108/100=1,08.\n\n" +
        "Aftagende: vi beholder kun 100 %-8 %=92 % af den gamle mængde, altså a=0,92.\n\n" +
        "Kontrolspørgsmål: betyder a=1,3, at mængden vokser med 130 %? NEJ. De 130 % er den SAMLEDE mængde (gammel + ny), men selve STIGNINGEN er kun 30 % (1,3-1=0,3). Den første hele enhed i faktoren repræsenterer altid det, man allerede havde.",
    },
    reasoningCheck: {
      promptDa: "En fremskrivningsfaktor er a=1,3. Betyder det, at mængden vokser med 130 % pr. x-enhed?",
      options: [
        {
          id: "only-30-percent",
          textDa: "Nej — stigningen er kun 30 % (a-1=0,3). De 130 % inkluderer den oprindelige mængde (100 %), som ikke er en del af selve VÆKSTEN",
          isCorrect: true,
        },
        { id: "yes-130", textDa: "Ja, a læses direkte som procent, så 1,3 betyder 130 % vækst", isCorrect: false },
        { id: "depends-on-b", textDa: "Det afhænger af begyndelsesværdien b", isCorrect: false },
      ],
      explanationDa:
        "Fremskrivningsfaktoren a=1,3 betyder, at man ender med 130 % af den gamle mængde — men de første 100 % af dette er bare den mængde, man allerede havde. Selve TILVÆKSTEN (vækstraten r) er a-1=1,3-1=0,3, altså 30 %. Man skal altid trække 1 fra a, før man læser resultatet som en procentvis ÆNDRING.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-11-03",
    familyId: "exponential-function.model-from-context.v1",
    generatorVersion: "exponential-function-model-from-context-v1",
    workedExample: {
      problemDa: "En computer koster 8.000 kr. og mister 20 % af sin værdi om året. Bestem begyndelsesværdien b, og bekræft, at f(0) faktisk giver denne værdi.",
      bodyDa:
        "Forskriften er f(x)=8.000·0,8^x (fremskrivningsfaktoren 0,8, fordi vi beholder 100 %-20 %=80 % om året).\n\n" +
        "Begyndelsesværdien b er funktionens værdi ved x=0: b=8.000.\n\n" +
        "Kontrol: f(0)=8.000·0,8⁰=8.000·1=8.000 — bekræfter den generelle regel a⁰=1 for ENHVER positiv fremskrivningsfaktor, uanset hvilket konkret tal a er.\n\n" +
        "En anden computer til 12.000 kr. med SAMME fremskrivningsfaktor 0,8 ville have samme procentvise fald, men en anden begyndelsesværdi (b=12.000) — og dermed en anden startplacering på grafen, selvom udviklingsmønstret er identisk.",
    },
    reasoningCheck: {
      promptDa: "En opgave oplyser kun målinger, der starter 3 enheder efter 'tidspunkt nul' (x=0 er altså ikke den første måling, man får). Er begyndelsesværdien b stadig defineret som f(0)?",
      options: [
        {
          id: "always-f-zero",
          textDa: "Ja — b er altid modellens værdi ved x=0, uanset om den første FAKTISKE måling i opgaven svarer til et andet x. Man kan beregne b ud fra et senere punkt og den kendte fremskrivningsfaktor",
          isCorrect: true,
        },
        { id: "b-is-first-measurement", textDa: "Nej, b er altid den FØRSTE oplyste måling, uanset hvilket x den har", isCorrect: false },
        { id: "undefined-without-x0", textDa: "b kan ikke bestemmes, hvis man ikke har en måling præcis ved x=0", isCorrect: false },
      ],
      explanationDa:
        "Begyndelsesværdien b er pr. definition altid f(0) — modellens værdi, når x er nul. Det gælder, uanset hvornår den første faktiske måling i en konkret opgave ligger. Kender man fremskrivningsfaktoren a og ÉT andet punkt, kan man altid beregne b ved tilbagesubstitution (b=y1/a^x1), selv hvis x=0 ikke er direkte målt.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-11-04",
    familyId: "exponential-function.classify-monotonicity.v1",
    generatorVersion: "exponential-function-monotonicity-v1",
    workedExample: {
      problemDa: "Er funktionen f(x)=100·1,25^x voksende, aftagende eller konstant? Og hvad med g(x)=100·0,8^x?",
      bodyDa:
        "For f: a=1,25>1, så f er VOKSENDE (f(0)=100, f(1)=125, f(2)=156,25 — bliver større og større).\n\n" +
        "For g: a=0,8, som ligger mellem 0 og 1, så g er AFTAGENDE (g(0)=100, g(1)=80, g(2)=64 — bliver mindre og mindre, men nærmer sig x-aksen uden at ramme den).\n\n" +
        "Grænsetilfældet: h(x)=100·1^x=100 for ethvert x — en KONSTANT funktion, fordi a=1 hverken er større eller mindre end 1.\n\n" +
        "Bemærk: 500·0,97^x er AFTAGENDE, selvom a=0,97 ligger tæt på 1 — det er stadig mindre end 1, så funktionen falder (med 3 % pr. x-enhed), bare langsomt.",
    },
    reasoningCheck: {
      promptDa: "Funktionen f(x)=500·0,97^x har en fremskrivningsfaktor meget tæt på 1 (a=0,97). Er f voksende, fordi a er så tæt på 1?",
      options: [
        {
          id: "still-decreasing",
          textDa: "Nej — f er aftagende, fordi a=0,97 stadig er MINDRE end 1 (bare med lidt). Det er, om a er større end, mindre end, eller lig med 1, der afgør retningen — ikke hvor tæt a er på 1",
          isCorrect: true,
        },
        { id: "close-to-one-means-constant", textDa: "Nej, f er næsten konstant, fordi a er så tæt på 1", isCorrect: false },
        { id: "yes-growing", textDa: "Ja, fordi 0,97 er et positivt tal, og positive tal giver vækst", isCorrect: false },
      ],
      explanationDa:
        "Det er udelukkende, om a er STØRRE end, MINDRE end, eller LIG MED 1, der afgør, om en eksponentiel funktion (med positiv b) er voksende, aftagende eller konstant — ikke hvor tæt a ligger på 1. Her er a=0,97<1, så funktionen er aftagende (med et fald på 3 % pr. x-enhed), selvom faldet sker langsomt, fordi a er tæt på grænsen.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-11-05",
    familyId: "exponential-function.growth-factor.v1",
    generatorVersion: "exponential-function-growth-factor-v1",
    workedExample: {
      problemDa: "En fremskrivningsfaktor er a=0,965. Hvor mange procent er den tilhørende vækstrate r, og hvordan skal man fortolke fortegnet?",
      bodyDa:
        "r=a-1=0,965-1=-0,035, altså -3,5 %. Det er et FALD på 3,5 % — IKKE et fald på 96,5 %, selvom 0,965 kan forveksles med '96,5 %'.\n\n" +
        "Til sammenligning: en stigning på 15 % giver r=0,15 og a=1+0,15=1,15 (500 kr. bliver til 500·1,15=575 kr.). Et fald på 15 % giver r=-0,15 og a=1+(-0,15)=0,85 (500 kr. bliver til 500·0,85=425 kr.).\n\n" +
        "Og a=1,042 giver r=1,042-1=0,042=4,2 % stigning — det er den SAMME a=1+r-formel, bare brugt den anden vej (fra a til r, i stedet for fra r til a).",
    },
    reasoningCheck: {
      promptDa: "En fremskrivningsfaktor er a=0,965. Er det korrekt at sige, at mængden falder med 96,5 % pr. x-enhed?",
      options: [
        {
          id: "subtract-one-first",
          textDa: "Nej — man skal først trække 1 fra a (r=0,965-1=-0,035) for at finde vækstraten. Faldet er kun 3,5 %, ikke 96,5 %",
          isCorrect: true,
        },
        { id: "yes-direct-read", textDa: "Ja, man læser blot decimalerne i a direkte som procent", isCorrect: false },
        { id: "cannot-tell-sign", textDa: "Man kan ikke afgøre, om det er et fald eller en stigning, uden flere oplysninger", isCorrect: false },
      ],
      explanationDa:
        "Vækstraten findes altid som r=a-1, aldrig ved at læse a's decimaler direkte som procent. Her giver det r=0,965-1=-0,035=-3,5 %, altså et fald på 3,5 %. At a selv er tæt på 1 (og dermed 'ser ud af' at være tæt på 100 %) er netop grunden til, at man skal regne r=a-1 i stedet for at gætte — et fald på 96,5 % ville kræve a=0,035, et helt andet tal.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-11-06",
    familyId: "exponential-function.evaluate.v1",
    generatorVersion: "exponential-function-evaluate-v1",
    workedExample: {
      problemDa: "En opsparing på 2.000 kr. vokser med 5 % om året, uden yderligere ind- eller udbetalinger. Beregn beløbet efter 3 år.",
      bodyDa:
        "Forskriften er f(x)=2.000·1,05^x, hvor x er antal år.\n\n" +
        "f(3)=2.000·1,05³. FØRST beregnes potensen: 1,05³=1,157625. DEREFTER ganges med 2.000: f(3)=2.315,25 kr.\n\n" +
        "En klassisk fejl er at skrive 2.000·1,05·3 — men eksponenten betyder, at faktoren 1,05 indgår GENTAGNE GANGE som et PRODUKT (1,05·1,05·1,05), ikke at den ganges med antal år.\n\n" +
        "Et aftagende eksempel: en maskine til 10.000 kr. mister 10 %/år: g(x)=10.000·0,9^x. g(2)=10.000·0,9²=10.000·0,81=8.100 kr. — bemærk at svaret er et KRONEBELØB, ikke '81 %'.",
    },
    reasoningCheck: {
      promptDa: "Du skal beregne f(3) for f(x)=2.000·1,05^x. Er 2.000·1,05·3 det samme som 2.000·1,05³?",
      options: [
        {
          id: "no-exponent-means-repeated-product",
          textDa: "Nej — 1,05³ betyder 1,05·1,05·1,05 (faktoren indgår tre gange som produkt), hvilket er noget andet end at gange 1,05 med tallet 3",
          isCorrect: true,
        },
        { id: "yes-same", textDa: "Ja, en eksponent og en multiplikation med samme tal giver altid samme resultat", isCorrect: false },
        { id: "only-for-small-x", textDa: "Det er kun det samme for x=3, men ikke for andre x-værdier", isCorrect: false },
      ],
      explanationDa:
        "Eksponenten 3 i 1,05³ betyder, at fremskrivningsfaktoren 1,05 skal indgå TRE GANGE i et PRODUKT: 1,05·1,05·1,05=1,157625. At gange 1,05 med tallet 3 (1,05·3=3,15) er en helt anden, forkert beregning. Det er netop derfor, man altid skal beregne potensen a^x FØRST, og først derefter gange med begyndelsesværdien b.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-11-07",
    familyId: "exponential-function.table-complete.v1",
    generatorVersion: "exponential-function-table-complete-v1",
    workedExample: {
      problemDa: "Funktionen f er givet ved f(x)=80·1,5^x. Udfyld værditabellen for x=-1,0,1,2,3 uden at genberegne hele potensen for hver celle.",
      bodyDa:
        "f(0)=80·1,5⁰=80·1=80 (en positiv fremskrivningsfaktor opløftet i 0 er altid 1).\n\n" +
        "Fra x=0 til x=1: gang med 1,5: 80·1,5=120. Fra x=1 til x=2: 120·1,5=180. Fra x=2 til x=3: 180·1,5=270.\n\n" +
        "Til venstre for x=0 (x=-1): DIVIDER med 1,5 i stedet for at gange: 80/1,5≈53,33.\n\n" +
        "Kontrol af, at tabellen faktisk ER eksponentiel: 120/80=1,5, 180/120=1,5, 270/180=1,5 — FORHOLDET mellem efterfølgende værdier er konstant. Trækker man i stedet værdierne fra hinanden (40, 60, 90), er FORSKELLENE ikke konstante — det er netop skellet mellem en eksponentiel og en lineær tabel.",
    },
    reasoningCheck: {
      promptDa: "Du har en værditabel og vil afgøre, om den passer til en eksponentiel udvikling. Skal du undersøge, om FORSKELLENE eller FORHOLDENE mellem efterfølgende funktionsværdier er konstante?",
      options: [
        {
          id: "ratios-for-exponential",
          textDa: "Forholdene (division) — er forholdet mellem efterfølgende værdier konstant, passer data til en eksponentiel udvikling. Konstante FORSKELLE (subtraktion) kendetegner i stedet en lineær udvikling",
          isCorrect: true,
        },
        { id: "differences-for-exponential", textDa: "Forskellene — konstante forskelle kendetegner altid eksponentiel vækst", isCorrect: false },
        { id: "either-works", textDa: "Det er ligegyldigt, begge metoder afgør det samme for enhver tabel", isCorrect: false },
      ],
      explanationDa:
        "I en eksponentiel værditabel med lige store x-spring er det FORHOLDET mellem efterfølgende funktionsværdier, der er konstant (og lig med fremskrivningsfaktoren a) — ikke forskellen. Trækker man værdierne fra hinanden i stedet, får man ikke-konstante tal for en eksponentiel udvikling; det er netop konstante FORSKELLE, der kendetegner en LINEÆR tabel i stedet.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-11-08",
    familyId: "exponential-function.graph-construct.v1",
    generatorVersion: "exponential-function-graph-construct-v1",
    workedExample: {
      problemDa: "Tegn grafen for f(x)=2·2^x, inklusive et punkt med negativ x-koordinat.",
      bodyDa:
        "Ved x=0: f(0)=2·1=2 — punktet (0,2) ligger på y-aksen. Ved x=1: f(1)=2·2=4. Ved x=2: f(2)=2·4=8. Ved x=3: f(3)=16 — den lodrette afstand mellem punkterne bliver større og større.\n\n" +
        "Til venstre for y-aksen DIVIDERER vi i stedet for at gange: ved x=-1: f(-1)=2/2=1. Ved x=-2: f(-2)=1/2=0,5. Grafen ligger lavere og lavere mod venstre, men rammer ALDRIG x-aksen (nul), fordi en positiv begyndelsesværdi ganget med en positiv potens altid er positiv, uanset hvor lille x bliver.\n\n" +
        "Ændres fremskrivningsfaktoren fra 2 til 0,5 (samme b=2), bliver grafen i stedet AFTAGENDE og nærmer sig x-aksen mod HØJRE — den modsatte retning.",
    },
    reasoningCheck: {
      promptDa: "Grafen for f(x)=2·2^x nærmer sig x-aksen mod venstre (for mere og mere negative x), men rammer den aldrig. Hvorfor ikke?",
      options: [
        {
          id: "positive-times-positive",
          textDa: "Fordi en positiv begyndelsesværdi (b=2) ganget med en potens af et positivt tal (2^x) altid giver et positivt resultat, uanset hvor lille eller stort x er — resultatet kan komme tæt på 0, men aldrig blive 0 eller negativt",
          isCorrect: true,
        },
        { id: "graph-just-stops", textDa: "Fordi grafen stopper ved et bestemt punkt og ikke fortsætter længere til venstre", isCorrect: false },
        { id: "only-for-this-example", textDa: "Det gælder kun for dette specifikke eksempel med a=2, ikke eksponentielle funktioner generelt", isCorrect: false },
      ],
      explanationDa:
        "For enhver eksponentiel funktion f(x)=b·a^x med b>0 og a>0 er a^x altid positivt (uanset om x er positiv, negativ, eller 0), så produktet b·a^x er altid positivt. Grafen kan derfor komme arbitrært tæt på x-aksen (værdien går mod 0), men den rammer eller krydser aldrig x-aksen ved nogen endelig x-værdi.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-11-09",
    familyId: "exponential-function.factor-from-two-points.v1",
    generatorVersion: "exponential-function-factor-from-two-points-v1",
    workedExample: {
      problemDa: "Punkterne (2,200) og (5,345,6) ligger på grafen for en eksponentiel funktion. Bestem fremskrivningsfaktoren a.",
      bodyDa:
        "Afstanden mellem x-værdierne er 5-2=3 — mængden er altså ganget med a PRÆCIS tre gange mellem de to punkter.\n\n" +
        "Forholdet mellem y-værdierne er 345,6/200=1,728 — det er den SAMLEDE fremskrivning over 3 x-enheder, altså a³=1,728.\n\n" +
        "For at finde a for ÉN enhed tager vi kubikroden: a=kubikrod(1,728)=1,2 (fordi 1,2·1,2·1,2=1,728). Funktionen vokser altså med 20 % pr. x-enhed.\n\n" +
        "Kontrol: 200→(·1,2)→240→(·1,2)→288→(·1,2)→345,6 — stemmer med det andet punkt.",
    },
    reasoningCheck: {
      promptDa: "Forholdet mellem to punkters y-værdier, 345,6/200=1,728, er den SAMLEDE vækstfaktor over 3 x-enheder. Hvorfor skal man tage kubikroden af dette tal for at finde fremskrivningsfaktoren a, i stedet for bare at bruge 1,728 direkte?",
      options: [
        {
          id: "root-undoes-repeated-multiplication",
          textDa: "Fordi 1,728 er a opløftet i 3 (a er ganget med sig selv 3 gange) — kubikroden er netop den operation, der 'går den vej tilbage' og finder det tal, der ganget med sig selv 3 gange giver 1,728",
          isCorrect: true,
        },
        { id: "root-always-needed", textDa: "Fordi man altid skal tage en rod af et forhold mellem to punkter, uanset afstanden mellem x-værdierne", isCorrect: false },
        { id: "1728-is-the-answer", textDa: "Det behøver man ikke — 1,728 ER allerede fremskrivningsfaktoren for én enhed", isCorrect: false },
      ],
      explanationDa:
        "Forholdet 1,728 er den SAMLEDE vækst over hele intervallet (3 x-enheder), altså a³=1,728 — a ganget med sig selv tre gange. Kubikroden er den operation, der går denne proces baglæns og finder selve a. Var afstanden mellem x-værdierne i stedet 2, skulle man tage kvadratroden; er den 1, er forholdet allerede a selv, uden nogen rod.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-11-10",
    familyId: "exponential-function.initial-value-from-point.v1",
    generatorVersion: "exponential-function-initial-value-v1",
    workedExample: {
      problemDa: "En eksponentiel funktion har fremskrivningsfaktoren a=1,2 og går gennem punktet (3,864). Bestem begyndelsesværdien b.",
      bodyDa:
        "Indsæt punktet i den generelle forskrift f(x)=b·a^x: 864=b·1,2³.\n\n" +
        "Beregn potensen først: 1,2³=1,728. Ligningen er nu 864=b·1,728.\n\n" +
        "Isoler b ved at dividere begge sider med 1,728: b=864/1,728=500.\n\n" +
        "Kontrol: f(0)=500·1,2⁰=500 (begyndelsesværdien), f(3)=500·1,728=864 — stemmer med det oplyste punkt. Man kan også tænke sig tilbage gennem en tabel: 864→(÷1,2)→720→(÷1,2)→600→(÷1,2)→500.",
    },
    reasoningCheck: {
      promptDa: "For at finde b ud fra punktet (3,864) og a=1,2, dividerer man 864 med a opløftet i 3 (altså 1,728) — IKKE bare med a selv (1,2). Hvorfor?",
      options: [
        {
          id: "x1-exponent-not-just-a",
          textDa: "Fordi forskriften er f(x1)=b·a^x1 — man skal dividere med HELE potensen a^x1 (her a i tredje), ikke kun med a, for at isolere b korrekt",
          isCorrect: true,
        },
        { id: "divide-by-a-is-fine", textDa: "Det gør ingen forskel — man kan lige så godt dividere med a selv", isCorrect: false },
        { id: "depends-on-sign", textDa: "Det afhænger af, om x1 er positiv eller negativ", isCorrect: false },
      ],
      explanationDa:
        "Ligningen, der skal løses for b, er y1=b·a^x1 (her 864=b·1,2³). Her er a^x1 én samlet faktor (1,2³=1,728), ikke bare a selv. At dividere med a (1,2) i stedet for med hele potensen (1,728) ville give et forkert svar — man skal altid isolere b ved at dividere med a opløftet i PRÆCIS den x-værdi, punktet har.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-11-11",
    familyId: "exponential-function.equation-from-two-points.v1",
    generatorVersion: "exponential-function-equation-from-two-points-v1",
    workedExample: {
      problemDa: "Efter 2 timer er en mængde 180 gram, og efter 4 timer er den 405 gram. Bestem hele den eksponentielle forskrift f(x)=b·a^x.",
      bodyDa:
        "Først a: forholdet mellem y-værdierne er 405/180=2,25, over 4-2=2 x-enheder. a²=2,25, så a=kvadratrod(2,25)=1,5.\n\n" +
        "Så b: indsæt ét af punkterne (x=2, y=180) i f(x)=b·a^x: 180=b·1,5²=b·2,25, så b=180/2,25=80.\n\n" +
        "Forskriften er f(x)=80·1,5^x.\n\n" +
        "Kontrol med det ANDET (ubrugte) punkt: f(4)=80·1,5⁴=80·5,0625=405 — stemmer. Man kunne også have brugt det andet punkt til at beregne b, med samme resultat (b=80) — hvilket af de to punkter man vælger, gør ingen forskel.",
    },
    reasoningCheck: {
      promptDa: "Efter at have fundet a og b ud fra ÉT af de to kendte punkter, indsætter man det ANDET (ubrugte) punkt i den færdige forskrift. Hvorfor er det en god idé?",
      options: [
        {
          id: "independent-check",
          textDa: "Fordi det er en uafhængig kontrol — stemmer resultatet ikke med det andet punkt, er der sket en regnefejl et sted i udregningen af a eller b",
          isCorrect: true,
        },
        { id: "needed-for-b", textDa: "Fordi man er nødt til at bruge begge punkter for overhovedet at kunne beregne b", isCorrect: false },
        { id: "not-necessary", textDa: "Det er ikke nødvendigt — man kan altid være sikker på resultatet uden en kontrol", isCorrect: false },
      ],
      explanationDa:
        "Man bruger kun ÉT af de to punkter til selve udregningen af b (a er allerede bestemt fra BÅDE punkterne via forholdet mellem dem). Det andet punkt er derfor en ægte uafhængig kontrol: er den fundne forskrift korrekt, skal den passe til BEGGE de oprindelige punkter. Stemmer det ubrugte punkt ikke, er der lavet en fejl i beregningen af a eller b.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-11-12",
    familyId: "exponential-function.growth-over-interval.v1",
    generatorVersion: "exponential-function-growth-over-interval-v1",
    workedExample: {
      problemDa: "Et beløb på 1.000 kr. vokser med 5 % om året. Hvor mange procent er den SAMLEDE vækst over 10 år — er det bare 5 %·10=50 %?",
      bodyDa:
        "Den samlede faktor over 10 år er a¹⁰=1,05¹⁰≈1,6289 (IKKE 1,05·10=1,5).\n\n" +
        "Den samlede vækstRATE R findes ved at trække 1 fra: R=1,05¹⁰-1≈0,6289, altså ca. 62,89 %.\n\n" +
        "Kontrol direkte i kroner: 1.000·1,6289≈1.628,89 kr. Ændringen er 628,89 kr., og 628,89/1.000≈62,89 % — samme resultat som formlen R=a^Δx-1.\n\n" +
        "Et faldende eksempel: falder en værdi med 10 %/år i 3 år, er faktoren 0,9³=0,729, så R=0,729-1=-0,271, altså et samlet fald på 27,1 % — IKKE 30 %.",
    },
    reasoningCheck: {
      promptDa: "Et beløb vokser med 5 % om året i 10 år. Er den samlede vækst over de 10 år 5 %·10=50 %?",
      options: [
        {
          id: "no-compounding",
          textDa: "Nej — den samlede vækst er ca. 62,89 % (R=1,05¹⁰-1), fordi hver års vækst selv vokser videre i de følgende år. Den simple multiplikation 5·10=50 % ignorerer denne effekt",
          isCorrect: true,
        },
        { id: "yes-exactly-50", textDa: "Ja, man ganger bare den årlige procent med antal år", isCorrect: false },
        { id: "less-than-50", textDa: "Nej, den samlede vækst er MINDRE end 50 %, fordi vækstraten aftager over tid", isCorrect: false },
      ],
      explanationDa:
        "Den korrekte formel er R=a^Δx-1, hvor a er fremskrivningsfaktoren pr. enhed og Δx antallet af enheder. Her giver det R=1,05¹⁰-1≈0,6289=62,89 % — MERE end 50 %, fordi hver eneste års vækst selv forrentes videre i de efterfølgende år (rentes-rente-effekten). Den simple multiplikation 5·10=50 % ville ignorere, at tilvæksten fra år 1 også vokser med 5 % i år 2, og så videre.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-11-13",
    familyId: "exponential-function.doubling-constant.v1",
    generatorVersion: "exponential-function-doubling-constant-v1",
    workedExample: {
      problemDa: "En mængde begynder på 50 gram og bliver dobbelt så stor hver anden time. Hvad er fordoblingskonstanten T₂, og er den den samme, uanset hvor man starter?",
      bodyDa:
        "Efter 2 timer: 100 g. Efter 4 timer: 200 g. Efter 6 timer: 400 g. Tiden mellem hver fordobling er PRÆCIS 2 timer hver gang — det er fordoblingskonstanten T₂=2 timer.\n\n" +
        "Vælger man i stedet et tidspunkt, der ikke er et af disse 'runde' punkter — fx x=1 (≈70,71 g, med forskriften f(x)=50·(√2)^x) — er mængden ved x=3 (to timer senere) igen dobbelt så stor (≈141,42 g). Fordoblingskonstanten er altså den SAMME, uanset hvor på grafen man begynder.\n\n" +
        "For at blive FIRE gange så stor (ikke kun dobbelt) skal man fordoble to gange, altså bruge 2·T₂=4 timer.",
    },
    reasoningCheck: {
      promptDa: "På en voksende eksponentiel graf fordobles værdien på 2 timer, uanset hvor man starter. Betyder det, at værdien er fordoblet igen efter yderligere 2 timer, eller skal man bruge LÆNGERE tid, fordi værdien nu er større?",
      options: [
        {
          id: "same-constant-time",
          textDa: "Nej, det tager stadig præcis 2 timer — fordoblingskonstanten er den SAMME, uanset startpunktet. Det gælder, selvom den absolutte tilvækst i gram bliver større ved en højere startværdi",
          isCorrect: true,
        },
        { id: "takes-longer", textDa: "Ja, det tager længere tid at fordoble en større mængde end en mindre", isCorrect: false },
        { id: "takes-shorter", textDa: "Nej, det tager kortere tid, fordi mængden nu er større", isCorrect: false },
      ],
      explanationDa:
        "Det er netop definitionen af en KONSTANT fordoblingstid: den afstand på x-aksen, der fordobler funktionsværdien, er den samme overalt på en voksende eksponentiel graf — uanset hvor stor eller lille værdien er, når man starter. Det adskiller sig markant fra en lineær funktion, hvor fordoblingstiden faktisk BLIVER LÆNGERE, efterhånden som værdien vokser (se HF-MAT-C-11-14's egen pointe om dette).",
    },
  },
  {
    catalogueCode: "HF-MAT-C-11-14",
    familyId: "exponential-function.doubling-constant.v1",
    generatorVersion: "exponential-function-doubling-constant-v1",
    workedExample: {
      problemDa: "På en graf aflæses 100 g ved x=3, og 200 g (dobbelt så meget) ved x=6. Bestem fordoblingskonstanten T₂, og bekræft den et andet sted på grafen (200 g ved x=6, 400 g ved x=9).",
      bodyDa:
        "T₂=x2-x1=6-3=3 timer — husk, at T₂ er en AFSTAND på x-aksen, ikke selve mængden.\n\n" +
        "Kontrol et andet sted på samme graf: fra 200 g (x=6) til 400 g (x=9, igen dobbelt) er T₂=9-6=3 timer — samme konstant, som forventet.\n\n" +
        "En forkert metode ville være at trække y-værdierne fra hinanden: 200-100=100. Det er en ÆNDRING I MÆNGDE (100 gram), ikke en tid — og det er desuden ikke det samme tal som T₂=3.",
    },
    reasoningCheck: {
      promptDa: "For at finde fordoblingskonstanten fra en graf, skal man trække de to Y-VÆRDIER fra hinanden eller de to X-VÆRDIER fra hinanden?",
      options: [
        {
          id: "x-values",
          textDa: "X-værdierne — fordoblingskonstanten T₂ er en AFSTAND PÅ X-AKSEN (fx en tid), ikke en ændring i selve funktionsværdien",
          isCorrect: true,
        },
        { id: "y-values", textDa: "Y-værdierne — forskellen i funktionsværdi ER fordoblingskonstanten", isCorrect: false },
        { id: "both-same-result", textDa: "Det giver samme resultat begge veje", isCorrect: false },
      ],
      explanationDa:
        "T₂ er defineret som x2-x1 for to punkter, hvor funktionsværdien ved x2 er dobbelt så stor som ved x1 — det er altså en AFSTAND PÅ X-AKSEN (fx en tid eller en afstand). At trække y-værdierne fra hinanden (fx 200-100=100 gram) giver en ÆNDRING I MÆNGDE, et helt andet tal med en anden enhed, ikke fordoblingskonstanten.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-11-15",
    familyId: "exponential-function.doubling-constant.v1",
    generatorVersion: "exponential-function-doubling-constant-v1",
    workedExample: {
      problemDa: "En mængde vokser med 10 % pr. time. Beregn fordoblingskonstanten T₂ med formlen T₂=log(2)/log(a), og kontrollér resultatet.",
      bodyDa:
        "Fremskrivningsfaktoren er a=1,10 (IKKE tallet 10 eller 0,10 — det er en klassisk fejl at indsætte selve procentsatsen i formlen i stedet for fremskrivningsfaktoren).\n\n" +
        "T₂=log(2)/log(1,1)≈7,27 timer.\n\n" +
        "Kontrol (startende fra 200 g): efter 7 timer ≈389,74 g, efter 8 timer ≈428,72 g. Fordoblingen til 400 g sker altså mellem 7 og 8 timer — hvilket passer fint med T₂≈7,27.\n\n" +
        "Bemærk: selve startværdien (200 g eller 500 g) påvirker IKKE T₂ — kun fremskrivningsfaktoren a gør det.",
    },
    reasoningCheck: {
      promptDa: "En opgave siger, at en mængde 'vokser med 10 % pr. time'. Hvilket tal skal indsættes i formlen T₂=log(2)/log(a) — 10, 0,10, eller 1,10?",
      options: [
        {
          id: "the-factor-110",
          textDa: "1,10 — formlen bruger fremskrivningsfaktoren a, ikke selve vækstraten (10 eller 0,10) direkte. a=1+r=1+0,10=1,10",
          isCorrect: true,
        },
        { id: "the-rate-010", textDa: "0,10 — man indsætter altid vækstraten r direkte som decimaltal", isCorrect: false },
        { id: "the-percent-10", textDa: "10 — man indsætter procentsatsen som den står i opgaven", isCorrect: false },
      ],
      explanationDa:
        "Formlen T₂=log(2)/log(a) kræver fremskrivningsfaktoren a, ikke vækstraten r eller den oplyste procentsats. Når en mængde vokser med 10 % pr. time, er r=0,10 (vækstraten) og a=1+r=1,10 (fremskrivningsfaktoren) — det er a=1,10, der skal indsættes i formlen, aldrig 10 eller 0,10 direkte.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-11-16",
    familyId: "exponential-function.halving-constant.v1",
    generatorVersion: "exponential-function-halving-constant-v1",
    workedExample: {
      problemDa: "En beholder indeholder 160 mg af et stof, og mængden halveres hver 4. time. Bestem halveringskonstanten T₁ᵤ₂, og undersøg, hvor meget der er tilbage efter to halveringer.",
      bodyDa:
        "Efter 4 timer: 80 mg (halvdelen af 160). Efter 8 timer: 40 mg (halvdelen af 80). Efter 12 timer: 20 mg. Tiden mellem hver halvering er PRÆCIS 4 timer — det er halveringskonstanten T₁ᵤ₂=4 timer.\n\n" +
        "Starter man i stedet ved et tidspunkt med 60 mg tilbage, tager det STADIG 4 timer, før der kun er 30 mg tilbage — halveringskonstanten er den samme, uanset hvor på grafen man begynder.\n\n" +
        "Efter TO halveringer er der IKKE 'slet ikke mere tilbage' — der er en FJERDEDEL tilbage (halvdelen af halvdelen), her 40 mg. Ved eksponentielt fald når mængden aldrig helt ned på nul efter et endeligt antal halveringer.",
    },
    reasoningCheck: {
      promptDa: "Et stof halveres to gange. Er der da slet ikke mere af stoffet tilbage?",
      options: [
        {
          id: "quarter-remains",
          textDa: "Nej — der er en FJERDEDEL af den oprindelige mængde tilbage (halvdelen af halvdelen). Mængden når aldrig helt ned på nul efter et endeligt antal halveringer",
          isCorrect: true,
        },
        { id: "nothing-left", textDa: "Ja, to halveringer betyder, at mængden er brugt helt op", isCorrect: false },
        { id: "half-remains", textDa: "Nej, der er stadig halvdelen tilbage, uanset hvor mange gange man halverer", isCorrect: false },
      ],
      explanationDa:
        "Hver halvering ganger den tilbageværende mængde med 0,5. Efter én halvering er der 0,5 (en halv) tilbage. Efter to halveringer er der 0,5·0,5=0,25 (en fjerdedel) tilbage — ikke nul. Ved eksponentielt fald bliver mængden mindre og mindre, men når i den matematiske model aldrig helt ned på nul efter noget endeligt antal halveringer.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-11-17",
    familyId: "exponential-function.halving-constant.v1",
    generatorVersion: "exponential-function-halving-constant-v1",
    workedExample: {
      problemDa: "På en graf aflæses 160 g ved x=3 døgn, og 80 g (halvdelen) ved x=6 døgn. Bestem halveringskonstanten T₁ᵤ₂, og kontrollér med begyndelsesværdien (320 g ved x=0).",
      bodyDa:
        "T₁ᵤ₂=x2-x1=6-3=3 døgn.\n\n" +
        "Kontrol fra begyndelsesværdien: 320 g ved x=0, og halvdelen (160 g) ved x=3 — forskellen er igen 3 døgn. Samme konstant, uanset hvilke to niveauer man vælger, så længe det ene ER halvdelen af det andet.\n\n" +
        "Vises grafen kun fra døgn 4 til 10 (begyndelsesværdien er uden for billedet), kan man i stedet bruge 80 g og 40 g (ved 6 og 9 døgn) — stadig T₁ᵤ₂=3 døgn.",
    },
    reasoningCheck: {
      promptDa: "For at aflæse halveringskonstanten fra en graf, skal man trække de to X-koordinater fra hinanden eller de to Y-koordinater fra hinanden?",
      options: [
        {
          id: "x-coordinates",
          textDa: "X-koordinaterne — halveringskonstanten T₁ᵤ₂ er en afstand på x-aksen, ikke en ændring i selve mængden",
          isCorrect: true,
        },
        { id: "y-coordinates", textDa: "Y-koordinaterne — forskellen i mængde ER halveringskonstanten", isCorrect: false },
        { id: "either-is-fine", textDa: "Det er ligegyldigt, man får samme tal begge veje", isCorrect: false },
      ],
      explanationDa:
        "Halveringskonstanten T₁ᵤ₂ er defineret som x2-x1 for to punkter, hvor funktionsværdien ved x2 er HALVDELEN af værdien ved x1 — en afstand på x-aksen. At trække y-værdierne fra hinanden giver i stedet en ændring i mængde (en helt anden størrelse, med en anden enhed), ikke halveringskonstanten.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-11-18",
    familyId: "exponential-function.halving-constant.v1",
    generatorVersion: "exponential-function-halving-constant-v1",
    workedExample: {
      problemDa: "En maskine til 20.000 kr. mister 15 % af sin værdi om året. Beregn halveringskonstanten T₁ᵤ₂ med formlen T₁ᵤ₂=log(0,5)/log(a), og forklar hvorfor resultatet er positivt.",
      bodyDa:
        "Fremskrivningsfaktoren er a=1-0,15=0,85.\n\n" +
        "T₁ᵤ₂=log(0,5)/log(0,85)≈4,27 år.\n\n" +
        "Hvorfor positivt? Titalslogaritmen til et tal MELLEM 0 og 1 er altid negativ — både log(0,5) og log(0,85) er negative. Et negativt tal divideret med et negativt tal giver et POSITIVT resultat, som det skal for en tid fremad i tiden.\n\n" +
        "Kontrol: efter 4 år ≈10.440 kr., efter 5 år ≈8.874 kr. — halveringen (til 10.000 kr.) sker altså mellem år 4 og 5, hvilket stemmer fint med T₁ᵤ₂≈4,27. Er a=0,5 præcis, giver formlen T₁ᵤ₂=log(0,5)/log(0,5)=1 — halvering efter netop 1 enhed, som forventet.",
    },
    reasoningCheck: {
      promptDa: "Formlen T₁ᵤ₂=log(0,5)/log(a) deler to NEGATIVE tal (både log(0,5) og log(a) er negative, når 0<a<1). Hvorfor bliver det endelige resultat alligevel positivt?",
      options: [
        {
          id: "negative-divided-by-negative",
          textDa: "Fordi et negativt tal divideret med et negativt tal altid giver et positivt resultat — fortegnene 'ophæver' hinanden ved division, ligesom ved multiplikation",
          isCorrect: true,
        },
        { id: "formula-has-error", textDa: "Det burde egentlig give et negativt resultat — det er en fejl i formlen", isCorrect: false },
        { id: "only-sometimes-positive", textDa: "Resultatet er kun positivt for bestemte værdier af a, ikke generelt", isCorrect: false },
      ],
      explanationDa:
        "Titalslogaritmen til ethvert tal mellem 0 og 1 er negativ (fordi man skal bruge en negativ eksponent for at nå et tal under 1 fra 10⁰=1). Da 0<a<1 for en aftagende funktion, er log(a) derfor negativ, ligesom log(0,5). Division af to negative tal giver altid et positivt resultat — præcis som forventet, da T₁ᵤ₂ beskriver en tid eller afstand FREMAD, som matematisk skal være positiv.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-11-19",
    familyId: "exponential-function.doubling-halving-proof.v1",
    generatorVersion: "exponential-function-doubling-halving-proof-v1",
    workedExample: {
      problemDa: "Udled formlen T₂=log(2)/log(a) for fordoblingskonstanten, ud fra en generel eksponentiel funktion f(x)=b·a^x (a>1).",
      bodyDa:
        "Et vilkårligt punkt har funktionsværdien b·a^x. T₂ enheder senere er funktionsværdien dobbelt så stor: b·a^(x+T2)=2·b·a^x.\n\n" +
        "Potensreglen splitter venstresiden op: a^(x+T2)=a^x·a^T2, så ligningen bliver b·a^x·a^T2=2·b·a^x.\n\n" +
        "Den fælles faktor b·a^x er positiv (derfor ikke nul) og kan divideres væk fra BEGGE sider: kun a^T2=2 står tilbage. Bemærk, at både b og det valgte startpunkt x er FORSVUNDET — T2 afhænger derfor kun af a, uanset hvor man startede eller hvad begyndelsesværdien er.\n\n" +
        "Titalslogaritmen på begge sider af a^T2=2, sammen med logaritmereglen for potenser (eksponenten flyttes ned som faktor), giver T2·log(a)=log(2), og til sidst T2=log(2)/log(a).",
    },
    reasoningCheck: {
      promptDa: "I udledningen divideres den fælles faktor b·a^x væk fra begge sider af ligningen, og kun a^T2=2 står tilbage. Hvorfor er det vigtigt, at BÅDE b og startpunktet x forsvinder her?",
      options: [
        {
          id: "proves-constant-everywhere",
          textDa: "Fordi det beviser, at T2 kun afhænger af fremskrivningsfaktoren a — IKKE af begyndelsesværdien eller hvor på grafen man starter. Det er netop det, der gør T2 til en ægte KONSTANT",
          isCorrect: true,
        },
        { id: "just-simplification", textDa: "Det er bare en bekvem forenkling uden dybere betydning for selve resultatet", isCorrect: false },
        { id: "means-b-is-zero", textDa: "Det betyder, at b i virkeligheden altid er lig med 0", isCorrect: false },
      ],
      explanationDa:
        "At b og x forsvinder fra ligningen, viser matematisk, at fordoblingskonstanten T2 IKKE afhænger af, hvilken begyndelsesværdi funktionen har, eller hvilket punkt på grafen man vælger som udgangspunkt — kun af fremskrivningsfaktoren a. Det er præcis dette, beviset demonstrerer, og det er grunden til, at T2 kan kaldes en KONSTANT: den er den samme overalt på grafen.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-11-20",
    familyId: "exponential-function.model-from-context.v1",
    generatorVersion: "exponential-function-model-from-context-v1",
    workedExample: {
      problemDa: "I 2024 bor der 25.000 mennesker i en by. Befolkningen vokser med 3 % om året. Opstil en eksponentiel model, og beregn det forventede indbyggertal i 2030.",
      bodyDa:
        "Først defineres x: lad x være antal år efter 2024 (så x=0 svarer til 2024, x=6 svarer til 2030).\n\n" +
        "Begyndelsesværdien b er indbyggertallet ved x=0: b=25.000. Fremskrivningsfaktoren er a=1+0,03=1,03 (3 % vækst).\n\n" +
        "Modellen er f(x)=25.000·1,03^x.\n\n" +
        "For at finde indbyggertallet i 2030: 2030-2024=6, så vi skal beregne f(6), IKKE f(2030). f(6)=25.000·1,03⁶≈25.000·1,19405≈29.851 (afrundet til et helt antal mennesker). Det er modellens FORVENTEDE resultat, ikke et tal, man kan være sikker på bliver målt præcist i virkeligheden.",
    },
    reasoningCheck: {
      promptDa: "En model er opstillet med x=antal år efter 2024. Skal man beregne f(2030) eller f(6) for at finde indbyggertallet i år 2030?",
      options: [
        {
          id: "f-of-six",
          textDa: "f(6) — fordi x er DEFINERET som antal år efter 2024 (2030-2024=6), ikke som selve årstallet. Modellen kender ikke årstal direkte, kun antal år efter det valgte udgangspunkt",
          isCorrect: true,
        },
        { id: "f-of-2030", textDa: "f(2030) — man indsætter altid det faktiske årstal direkte som x", isCorrect: false },
        { id: "either-works", textDa: "Det er ligegyldigt, resultatet bliver det samme uanset hvilken man vælger", isCorrect: false },
      ],
      explanationDa:
        "Når man selv definerer x som 'antal år efter 2024', betyder det, at x=0 svarer til 2024, x=1 til 2025, og så videre. Årstallet 2030 svarer derfor til x=2030-2024=6 — det er f(6), der skal beregnes, ikke f(2030) (hvilket ville give et helt meningsløst, enormt tal, fordi modellen ville tro, der var gået 2030 år).",
    },
  },
  {
    catalogueCode: "HF-MAT-C-11-21",
    familyId: "exponential-function.model-from-context.v1",
    generatorVersion: "exponential-function-model-from-context-v1",
    workedExample: {
      problemDa: "To opsparinger starter begge på 1.000 kr. Den ene vokser lineært med 100 kr./år: f(x)=100x+1.000. Den anden vokser eksponentielt med 10 %/år: g(x)=1.000·1,1^x. Sammenlign dem efter 1, 2 og 10 år.",
      bodyDa:
        "Efter 1 år: f(1)=1.100 kr., g(1)=1.100 kr. — IDENTISKE.\n\n" +
        "Efter 2 år: f(2)=1.200 kr., g(2)=1.210 kr. — den eksponentielle model er allerede en smule foran.\n\n" +
        "Efter 10 år: f(10)=2.000 kr., g(10)=1.000·1,1¹⁰≈2.593,74 kr. — et markant større forspring.\n\n" +
        "Tilvæksterne for den lineære model er ALTID 100 kr. hvert år. For den eksponentielle model er de 100 kr. det første år, derefter 110 kr., derefter 121 kr. — STIGENDE, selvom procentsatsen (10 %) hele tiden er konstant. I en værditabel: er FORSKELLENE mellem efterfølgende værdier konstante, passer data til lineær vækst; er FORHOLDENE konstante, passer data til eksponentiel vækst.",
    },
    reasoningCheck: {
      promptDa: "To opsparingsmodeller giver samme beløb efter 1 år. Betyder det, at den eksponentielle model ALTID vil give et større resultat end den lineære model fra dette tidspunkt og frem?",
      options: [
        {
          id: "depends-on-parameters-and-time",
          textDa: "Ikke nødvendigvis generelt — men i netop dette eksempel vokser den eksponentielle model hurtigere og hurtigere (rentes-rente-effekten), så den trækker fra den lineære model, efterhånden som tiden går",
          isCorrect: true,
        },
        { id: "always-exponential-wins", textDa: "Ja, en eksponentiel model giver altid et større resultat end en lineær model efter et stykke tid, uanset begyndelsesværdier og rater", isCorrect: false },
        { id: "always-equal", textDa: "Ja, de to modeller giver altid det samme resultat, når de starter med samme beløb", isCorrect: false },
      ],
      explanationDa:
        "Generelt afhænger det af de konkrete begyndelsesværdier og vækstrater, hvilken model der er størst på et givet tidspunkt — det er ikke en universel regel, at eksponentiel altid 'vinder'. Men i DETTE konkrete eksempel, hvor begge starter på samme beløb, vokser den eksponentielle models tilvækster selv (100→110→121 kr.), mens den lineære models tilvækst forbliver konstant (100 kr.) — det er netop denne rentes-rente-effekt, der gør, at den eksponentielle model trækker fra over tid.",
    },
  },
];

runFreshLessonSeedBatch(FRESH_SEEDS);
