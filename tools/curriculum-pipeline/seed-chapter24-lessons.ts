/**
 * Chapter 24 (Supplerende stof)'s own worked examples and reasoning
 * checks, for all 8 lessons — 7 served by a brand-new family built this
 * session (HF-MAT-C-24-01/02/03/04/05/07/08), and HF-MAT-C-24-06 via a
 * REUSE of the already-approved `statistics-basics.describe-dataset.v1`
 * (HF-MAT-C-19-02/07/09/14).
 *
 * Every worked-example number below is copied directly from that
 * lesson's own manuscript (dumped to scratchpad/ch24-manuscripts.txt
 * from the curriculum package this session), not invented.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter24-lessons.ts [--dry-run]
 */
import { runFreshLessonSeedBatch, type FreshLessonSeed } from "./migration-engine";

const FRESH_SEEDS: FreshLessonSeed[] = [
  {
    catalogueCode: "HF-MAT-C-24-01",
    familyId: "budget.disposable-income.v1",
    generatorVersion: "budget-disposable-income-v1",
    workedExample: {
      problemDa:
        "En person har 12.000 kr. til rådighed hver måned efter skat. Faste udgifter: husleje 5.000 kr., forsikringer 400 kr., abonnementer 300 kr. Variable udgifter: mad 2.500 kr., transport 800 kr., andre 1.000 kr. Beregn rådighedsbeløbet efter alle udgifter, og undersøg, hvad der sker, hvis huslejen stiger 5 %.",
      bodyDa:
        "De faste udgifter lagt sammen: 5.000 + 400 + 300 = 5.700 kr. Rådighedsbeløbet efter faste udgifter er 12.000 − 5.700 = 6.300 kr.\n\n" +
        "De variable udgifter lagt sammen: 2.500 + 800 + 1.000 = 4.300 kr. Rådighedsbeløbet efter ALLE udgifter er 6.300 − 4.300 = 2.000 kr.\n\n" +
        "Nu undersøger vi en ændring: huslejen stiger 5 %. Vi omregner 5 % til 0,05 og ganger 5.000 med 1,05, hvilket giver 5.250 kr. — en stigning på 250 kr.\n\n" +
        "Hvis de øvrige poster er uændrede, falder overskuddet fra 2.000 til 2.000 − 250 = 1.750 kr. Stigningen i EN udgiftspost trækkes direkte fra bundlinjen, fordi alle de andre poster er uændrede.",
    },
    reasoningCheck: {
      promptDa: "Huslejen stiger med 5 %. Hvorfor er den resulterende ÆNDRING i rådighedsbeløbet netop stigningen i husleje (250 kr.) og ikke 5 % af hele det oprindelige rådighedsbeløb?",
      options: [
        {
          id: "only-one-line-item-changes",
          textDa: "Fordi kun ÉN udgiftspost (huslejen) ændrer sig, mens alle andre indtægter og udgifter er uændrede — så ændringen i rådighedsbeløbet er netop ændringen i den ene post, ikke en procentdel af hele budgettet",
          isCorrect: true,
        },
        { id: "five-percent-of-whole-budget", textDa: "Ændringen skal beregnes som 5 % af hele det oprindelige rådighedsbeløb (2.000 kr.), altså 100 kr.", isCorrect: false },
        { id: "five-percent-of-income", textDa: "Ændringen skal beregnes som 5 % af hele indtægten (12.000 kr.), altså 600 kr.", isCorrect: false },
      ],
      explanationDa:
        "Rådighedsbeløbet er indtægt minus ALLE udgiftsposter. Når kun husleje-posten ændrer sig med et bestemt kronebeløb (her 250 kr.), og alle andre poster (indtægt, forsikringer, abonnementer, mad, transport, andre) er helt uændrede, må hele ændringen i rådighedsbeløbet være netop dette ene kronebeløb — fordi det er det eneste tal i hele regnestykket, der er anderledes. At tage 5 % af hele budgettet eller hele indtægten ville blande den ENKELTE posts procentvise ændring sammen med tal, der ikke selv ændrer sig.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-24-02",
    familyId: "loan.interest-principal-split.v1",
    generatorVersion: "loan-interest-principal-split-v1",
    workedExample: {
      problemDa: "Et lån på 10.000 kr. har en fast rente på 1 % pr. måned. Ydelsen er 1.100 kr. hver måned, uden gebyrer. Følg restgælden gennem de første to måneder.",
      bodyDa:
        "Måned 1: Renten er 1 % af restgælden 10.000 kr., altså 10.000 · 0,01 = 100 kr. Afdraget er ydelsen minus renten: 1.100 − 100 = 1.000 kr. Den nye restgæld er 10.000 − 1.000 = 9.000 kr.\n\n" +
        "Måned 2: Nu beregnes renten af den NYE restgæld, 9.000 kr.: 9.000 · 0,01 = 90 kr. Afdraget er 1.100 − 90 = 1.010 kr. Restgælden bliver 9.000 − 1.010 = 7.990 kr.\n\n" +
        "Læg mærke til, at rentebeløbet faldt fra 100 til 90 kr., fordi restgælden faldt. Da ydelsen er den samme (1.100 kr.) begge måneder, blev afdraget derfor større, fra 1.000 til 1.010 kr.",
    },
    reasoningCheck: {
      promptDa: "I måned 2 beregner vi renten som 9.000 · 0,01 = 90 kr. — ikke 10.000 · 0,01 = 100 kr. Hvorfor bruger vi 9.000 og ikke det oprindelige lånebeløb 10.000?",
      options: [
        {
          id: "interest-on-current-balance",
          textDa: "Renten er prisen for at have lånt det beløb, der STADIG skyldes — og efter måned 1's betaling er restgælden faldet til 9.000 kr., så det er DET beløb, renten for måned 2 skal beregnes af",
          isCorrect: true,
        },
        { id: "interest-always-on-original-loan", textDa: "Renten skal altid beregnes af det oprindelige lånebeløb (10.000 kr.), uanset hvor mange betalinger der er sket", isCorrect: false },
        { id: "interest-on-average", textDa: "Renten skal beregnes af et gennemsnit af de to restgældsbeløb (10.000 og 9.000 kr.)", isCorrect: false },
      ],
      explanationDa:
        "Renten er prisen for at låne PENGE, DER STADIG SKYLDES — ikke for det beløb, der oprindeligt blev lånt. Efter måned 1's betaling er en del af lånet (afdraget) betalt tilbage, så restgælden er faldet til 9.000 kr. Det er dette REDUCEREDE beløb, banken (eller i dette tilfælde modellen) nu låner ud til dig, og derfor er det også dette beløb, renten for den følgende periode skal beregnes af. At bruge det oprindelige lånebeløb hver gang ville ignorere, at en del af lånet allerede er betalt tilbage.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-24-03",
    familyId: "annuity.savings-future-value.v1",
    generatorVersion: "annuity-savings-future-value-v1",
    workedExample: {
      problemDa: "Der indbetales 1.000 kr. ved slutningen af hvert af 3 år på en opsparing med 5 % rente pr. år, ingen startkapital. Find opsparingens samlede værdi efter 3 år.",
      bodyDa:
        "Indbetaling 1 (ved slutningen af år 1) får rente i 2 år (indtil slutningen af år 3): 1.000 · 1,05² = 1.102,50 kr.\n\n" +
        "Indbetaling 2 (ved slutningen af år 2) får rente i kun 1 år: 1.000 · 1,05 = 1.050 kr.\n\n" +
        "Indbetaling 3 (ved slutningen af år 3) sker PRÆCIS, da vi evaluerer opsparingen — den har endnu ikke fået rente: stadig 1.000 kr.\n\n" +
        "Summen af alle tre fremskrevne indbetalinger er 1.102,50 + 1.050 + 1.000 = 3.152,50 kr. Det samme resultat fås direkte med annuitetsformlen: 1.000 · (1,05³−1)/0,05 = 3.152,50 kr.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor har den TREDJE indbetaling (ved slutningen af år 3) stadig den fulde værdi 1.000 kr., mens den FØRSTE indbetaling (ved slutningen af år 1) er vokset til 1.102,50 kr.?",
      options: [
        {
          id: "different-time-earning-interest",
          textDa: "Fordi hver indbetaling kun får rente FRA det tidspunkt, den sker, TIL det tidspunkt, opsparingen evalueres — den første indbetaling har 2 hele år til at vokse i, mens den tredje indbetaling sker samtidig med evalueringen og derfor ikke har haft tid til at få rente endnu",
          isCorrect: true,
        },
        { id: "third-deposit-is-smaller", textDa: "Fordi den tredje indbetaling faktisk er et mindre beløb end de to første", isCorrect: false },
        { id: "interest-only-on-first-deposit", textDa: "Fordi kun den FØRSTE indbetaling nogensinde får rente i en annuitetsopsparing", isCorrect: false },
      ],
      explanationDa:
        "Alle tre indbetalinger er lige store (1.000 kr.), men de sker på FORSKELLIGE tidspunkter, og rente beregnes kun for den tid, pengene faktisk STÅR på kontoen. Den første indbetaling sker ved slutningen af år 1 og står derefter på kontoen i 2 hele år (år 2 og år 3), så den får rente i 2 år. Den tredje indbetaling sker ved slutningen af år 3 — SAMME tidspunkt, som vi evaluerer opsparingens værdi — så den har 0 år til at vokse i, og forbliver 1.000 kr. Dette er selve pointen med en annuitetsopsparing: hver indbetaling får rente i et forskelligt antal perioder, afhængigt af hvornår den blev indbetalt.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-24-04",
    familyId: "annuity.loan-payment.v1",
    generatorVersion: "annuity-loan-payment-v1",
    workedExample: {
      problemDa: "Et annuitetslån på 10.000 kr. skal betales tilbage over 3 år med 5 % rente pr. år og en fast årlig ydelse. Beregn ydelsen, og følg restgælden i en amortisationstabel.",
      bodyDa:
        "Ydelsen beregnes med formlen y = G·r/(1−(1+r)^−n) = 10.000 · 0,05/(1−1,05^−3) ≈ 3.672,09 kr.\n\n" +
        "År 1: Renten er 10.000 · 0,05 = 500 kr. Afdraget er 3.672,09 − 500 = 3.172,09 kr. Restgælden bliver 10.000 − 3.172,09 ≈ 6.827,91 kr.\n\n" +
        "År 2: Renten beregnes nu af den nye restgæld: 6.827,91 · 0,05 ≈ 341,40 kr. Afdraget er 3.672,09 − 341,40 ≈ 3.330,69 kr. Restgælden bliver ≈ 3.497,22 kr.\n\n" +
        "År 3: Renten er ≈ 174,86 kr. Når den sidste ydelse betales, bliver restgælden (uafrundet gennem hele tabellen) nøjagtig nul — lånet er fuldt afviklet.\n\n" +
        "Ydelsen er den SAMME hvert år, men fordi restgælden falder, falder rentebetalingen, og afdraget bliver tilsvarende større hvert år.",
    },
    reasoningCheck: {
      promptDa: "Ydelsen er 3.672,09 kr. HVERT år, men afdraget stiger fra 3.172,09 kr. (år 1) til 3.330,69 kr. (år 2). Hvordan kan afdraget blive større, når ydelsen er helt fast?",
      options: [
        {
          id: "falling-interest-leaves-more-for-principal",
          textDa: "Fordi renten (den anden del af ydelsen) bliver MINDRE, når restgælden falder — og da ydelsen = rente + afdrag er fast, må afdraget nødvendigvis blive STØRRE, når rentens andel bliver mindre",
          isCorrect: true,
        },
        { id: "payment-actually-increases", textDa: "Ydelsen stiger faktisk også lidt hvert år, selv om det ikke nævnes direkte", isCorrect: false },
        { id: "principal-grows-separately", textDa: "Afdraget beregnes helt uafhængigt af ydelsen, ud fra en separat formel, der automatisk stiger hvert år", isCorrect: false },
      ],
      explanationDa:
        "Ydelsen er summen af rente og afdrag: ydelse = rente + afdrag. Da ydelsen er FAST (3.672,09 kr. hvert år), og renten beregnes af den AKTUELLE restgæld (som falder år for år, fordi noget af lånet allerede er betalt tilbage), må renten blive mindre og mindre. Men da summen (ydelsen) skal blive ved med at være den samme, skal afdraget automatisk kompensere og blive STØRRE, i takt med at renten bliver mindre. Dette er selve mekanismen i et annuitetslån: en stadigt større andel af den samme betaling går til at betale lånet selv af, efterhånden som lånet bliver mindre.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-24-05",
    familyId: "golden-ratio.v1",
    generatorVersion: "golden-ratio-v1",
    workedExample: {
      problemDa: "Et linjestykke deles i en lang del og en kort del, så forholdet mellem hele stykket og den lange del er det samme som forholdet mellem den lange og den korte del. Sæt den korte del til 1, og find den lange del x.",
      bodyDa:
        "Lad den korte del være 1, og den lange del være x. Hele længden er x+1. Ligningen bliver (x+1)/x = x/1 = x.\n\n" +
        "Vi ganger begge sider med x: x+1 = x². Det er en andengradsligning, x²−x−1=0, med to løsninger — en positiv og en negativ.\n\n" +
        "Vi bruger KUN den positive løsning, fordi x repræsenterer en LÆNGDE, og en længde kan ikke være negativ. Den positive løsning er x = (1+√5)/2 ≈ 1,618 — dette tal betegnes ofte φ (phi).\n\n" +
        "Kontrol med de afrundede længder: korte del 1, lange del 1,618, hele længden 2,618. 2,618/1,618 ≈ 1,618, og 1,618/1 = 1,618 — begge forhold er ens, som forventet.",
    },
    reasoningCheck: {
      promptDa: "Andengradsligningen x²−x−1=0 har TO løsninger: en positiv (≈1,618) og en negativ (≈−0,618). Hvorfor bruger vi kun den positive løsning som svaret på det gyldne snit?",
      options: [
        {
          id: "x-represents-a-length",
          textDa: "Fordi x i denne sammenhæng repræsenterer LÆNGDEN af et linjestykke, og en længde kan per definition ikke være negativ — den negative løsning er matematisk korrekt for ligningen, men giver ikke mening i den GEOMETRISKE situation",
          isCorrect: true,
        },
        { id: "negative-solution-is-wrong-math", textDa: "Fordi den negative løsning faktisk ikke opfylder ligningen korrekt — der er en fejl i andengradsformlen for negative rødder", isCorrect: false },
        { id: "always-take-positive-root", textDa: "Fordi man altid skal vælge den positive rod i enhver andengradsligning, uanset kontekst", isCorrect: false },
      ],
      explanationDa:
        "En andengradsligning kan matematisk godt have en negativ løsning, og begge løsninger til x²−x−1=0 er korrekte LIGNINGSLØSNINGER. Men denne ligning blev opstillet til at beskrive en KONKRET geometrisk situation, hvor x er længden af linjestykkets lange del. En længde er altid et ikke-negativt tal — det giver ingen fysisk mening at sige, at et linjestykke har en 'negativ længde'. Derfor forkaster vi den negative løsning som matematisk gyldig, men geometrisk meningsløs i DENNE kontekst, og bruger kun den positive løsning som svaret på det oprindelige spørgsmål.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-24-06",
    familyId: "statistics-basics.describe-dataset.v1",
    generatorVersion: "statistics-basics-describe-dataset-v1",
    workedExample: {
      problemDa: "Otte elever registrerer deres rejsetid til skole, i minutter: 10, 12, 15, 15, 18, 20, 25, 45. Find medianen, middelværdien og variationsbredden, og diskuter, hvad de fortæller.",
      bodyDa:
        "Tallene står allerede sorteret fra mindst til størst. Med 8 observationer er medianen gennemsnittet af de to midterste (nummer 4 og 5): (15+18)/2 = 16,5 minutter.\n\n" +
        "Middelværdien er summen af alle tallene divideret med antallet: (10+12+15+15+18+20+25+45)/8 = 160/8 = 20 minutter.\n\n" +
        "Variationsbredden er den største observation minus den mindste: 45−10 = 35 minutter.\n\n" +
        "Middelværdien (20) er større end medianen (16,5), hvilket hænger sammen med den lange rejsetid på 45 minutter, der trækker gennemsnittet opad. Vi kan ikke sige, at hele klassen (eller skolen) har samme fordeling — de otte deltagere repræsenterer måske ikke alle, og rejsetiden kan variere fra dag til dag.",
    },
    reasoningCheck: {
      promptDa: "Middelværdien (20 minutter) er højere end medianen (16,5 minutter) for dette datasæt. Hvorfor opstår denne forskel her?",
      options: [
        {
          id: "outlier-pulls-mean-up",
          textDa: "Fordi middelværdien, i modsætning til medianen, påvirkes af HVER ENKELT værdis størrelse — og den usædvanligt lange rejsetid på 45 minutter trækker summen (og dermed middelværdien) kraftigt opad, mens medianen kun ser på de MIDTERSTE værdiers placering",
          isCorrect: true,
        },
        { id: "calculation-error", textDa: "Der er en fejl i en af de to beregninger — median og middelværdi burde altid give det samme resultat", isCorrect: false },
        { id: "median-ignores-half-data", textDa: "Fordi medianen simpelthen ignorerer halvdelen af observationerne og derfor altid giver et for lille resultat", isCorrect: false },
      ],
      explanationDa:
        "Medianen afhænger kun af, hvilke værdier der ligger i MIDTEN af det sorterede datasæt — den er uberørt af, hvor ekstreme de yderste værdier er. Middelværdien derimod lægger ALLE værdier sammen, så en enkelt usædvanligt stor (eller lille) observation kan trække resultatet markant i sin retning. Her er 45 minutter mere end dobbelt så stort som de næste højeste observationer, og denne ene værdi trækker summen op, hvilket hæver middelværdien til 20, mens medianen (16,5) forbliver upåvirket af, HVOR stor den største observation er — kun af, at den er størst.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-24-07",
    familyId: "population-model.linear-vs-exponential-forecast.v1",
    generatorVersion: "population-model-linear-vs-exponential-forecast-v1",
    workedExample: {
      problemDa: "En befolkning starter på 10.000 personer. En lineær model antager 200 personer mere pr. år; en eksponentiel model antager 2 % vækst pr. år. Sammenlign de to modeller efter 1, 10 og 30 år.",
      bodyDa:
        "Lineær model: f(x) = 10.000 + 200x. Efter 1 år: f(1) = 10.200. Efter 10 år: f(10) = 12.000. Efter 30 år: f(30) = 16.000.\n\n" +
        "Eksponentiel model: g(x) = 10.000 · 1,02^x. Efter 1 år: g(1) = 10.200 — SAMME værdi som den lineære model. Efter 2 år beregnes 2 % af 10.200 (ikke af det oprindelige 10.000), så g(2) = 10.404, en lille smule mere end den lineære models 10.400.\n\n" +
        "Efter 10 år: g(10) ≈ 12.190, altså ≈190 personer flere end den lineære models 12.000. Efter 30 år: g(30) ≈ 18.114, altså ≈2.114 personer flere end den lineære models 16.000.\n\n" +
        "Forskellen mellem de to modeller VOKSER over tid, fordi den eksponentielle vækst beregnes af et stadig større befolkningstal, mens den lineære model altid lægger det samme faste antal til.",
    },
    reasoningCheck: {
      promptDa: "Efter 1 år giver begge modeller nøjagtigt samme befolkningstal (10.200). Men efter 2 år er den eksponentielle model allerede en smule højere. Hvorfor begynder forskellen at opstå netop fra år 2?",
      options: [
        {
          id: "percentage-applies-to-grown-base",
          textDa: "Fordi den eksponentielle models 2 %-vækst i år 2 beregnes af den NYE befolkning efter år 1 (10.200), som allerede er større end udgangspunktet — mens den lineære model altid lægger det samme faste antal (200) til, uanset hvor stor befolkningen allerede er blevet",
          isCorrect: true,
        },
        { id: "model-formula-changes", textDa: "Fordi den eksponentielle models formel selv ændrer sig fra år 2 og frem", isCorrect: false },
        { id: "linear-model-also-compounds", textDa: "Fordi den lineære model også begynder at 'forrente' sin egen tilvækst fra år 2", isCorrect: false },
      ],
      explanationDa:
        "I år 1 er begge modellers ÆNDRING beregnet af den SAMME startbefolkning (10.000), så de giver samme resultat (10.200). Men fra år 2 ser de to modeller forskelligt på, hvad de 2 % / 200 personer skal regnes AF: den lineære model lægger altid 200 til, uanset befolkningens størrelse, mens den eksponentielle model beregner 2 % af den NYE, allerede VOKSEDE befolkning (10.200), hvilket giver et lidt større tillæg (204 i stedet for 200). Denne lille forskel akkumuleres år for år — og fordi den eksponentielle models tillæg selv bliver større og større i takt med at befolkningen vokser, bliver den samlede forskel mellem de to modeller også større og større over tid.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-24-08",
    familyId: "science-model.period-growth-decay.v1",
    generatorVersion: "science-model-period-growth-decay-v1",
    workedExample: {
      problemDa: "En bakteriekultur starter med 200 bakterier og fordobles hver 3. time. Beregn antallet efter 6 timer, og find, efter hvor mange timer antallet når 3.200.",
      bodyDa:
        "Modellen er f(x) = 200 · 2^(x/3), hvor x er tiden i timer, og x/3 er antallet af fordoblingsperioder, der er gået.\n\n" +
        "Efter 6 timer: eksponenten er 6/3 = 2, så f(6) = 200 · 2² = 200 · 4 = 800 bakterier. Dette passer med tabellen: 200 (x=0) → 400 (x=3) → 800 (x=6).\n\n" +
        "For at finde, hvornår antallet når 3.200, opstiller vi ligningen 200 · 2^(x/3) = 3.200. Vi dividerer begge sider med 200: 2^(x/3) = 16.\n\n" +
        "Da 16 = 2⁴, må eksponenten x/3 være 4. Altså x/3 = 4, så x = 12 timer. Vi kan kontrollere: fra 1.600 (x=9) fordobles det igen til 3.200 ved x=12.",
    },
    reasoningCheck: {
      promptDa: "Modellen er f(x) = 200 · 2^(x/3). Hvorfor er eksponenten x/3 og ikke bare x?",
      options: [
        {
          id: "exponent-counts-doubling-periods",
          textDa: "Fordi faktoren 2 kun bruges ÉN gang for hver 3-timers periode, der er gået — eksponenten skal derfor tælle ANTALLET AF 3-TIMERS-PERIODER (x divideret med 3), ikke antallet af timer selv",
          isCorrect: true,
        },
        { id: "x-divided-for-simplification", textDa: "x/3 er bare en forenkling, der ikke ændrer modellens betydning — man kunne lige så godt skrive 2^x", isCorrect: false },
        { id: "three-is-the-doubling-amount", textDa: "Fordi bakterierne fordobles 3 gange for hver time, der går", isCorrect: false },
      ],
      explanationDa:
        "Bakterieantallet fordobles ikke hver TIME, men hver 3. TIME. Det betyder, at faktoren 2 kun skal 'bruges' (ganges ind) én gang for hver fulde 3-timers periode, der er gået — ikke én gang for hver time. Hvis man brugte 2^x i stedet for 2^(x/3), ville modellen fordoble bakterieantallet HVER time, hvilket ville være en helt anden (og meget hurtigere) vækst end den, forsøget rent faktisk viser. Ved at dividere x med periodelængden (3) omregner vi tiden i timer til et ANTAL FORDOBLINGSPERIODER, som er det, eksponenten faktisk skal tælle.",
    },
  },
];

runFreshLessonSeedBatch(FRESH_SEEDS);
