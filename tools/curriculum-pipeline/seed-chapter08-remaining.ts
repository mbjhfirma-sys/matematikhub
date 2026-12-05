/**
 * "CONTINUED CURRICULUM DEVELOPMENT" directive, priority 1: chapter 08
 * (Rentesregning), same situation as chapter 07 — 10/10 lesson contexts
 * and 10/10 approved families already exist (only HF-MAT-C-08-02 was
 * seeded before this batch); these 9 lessons only ever had a `video`
 * block (confirmed directly, zero completions). Pure content authorship,
 * no new family work. Every worked-example number below is copied
 * directly from that lesson's own `workedExamples` field in its
 * lesson-context file (hf-mat-c-08-*.ts).
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter08-remaining.ts [--dry-run]
 */
import { runFreshLessonSeedBatch, type FreshLessonSeed } from "./migration-engine";

const SEEDS: FreshLessonSeed[] = [
  {
    catalogueCode: "HF-MAT-C-08-01",
    familyId: "interest-basics.compute-interest.v1",
    generatorVersion: "interest-basics-compute-interest-v1",
    workedExample: {
      problemDa: "Du indsætter 1000 kr. til 5 % rente pr. år. Hvor stor er slutkapitalen efter én rentetilskrivning?",
      bodyDa:
        "Rentetilskrivningen (selve rentebeløbet) er 5 % af 1000 kr. = 50 kr. Slutkapitalen er startkapital + rente: 1000+50=1050 kr.\n\n" +
        "Man kan også bruge fremskrivningsfaktoren direkte: 1000·1,05=1050 kr. — samme resultat.\n\n" +
        "Et andet eksempel viser, at samme RENTE (i procent) godt kan give forskellige RENTEBELØB (i kroner): 500 kr. med 2 % kvartalsvis rente giver 510 kr. efter første kvartal (rentebeløb 10 kr.), men 520,20 kr. efter andet kvartal (rentebeløb 10,20 kr.) — selvom renten stadig er 2 %, er grundlaget (510 kr. i stedet for 500 kr.) blevet større, så 2 % af det giver et større kronebeløb.",
    },
    reasoningCheck: {
      promptDa: "500 kr. får 2 % rente to kvartaler i træk. Første kvartal giver 10 kr. i rente. Giver andet kvartal også eksakt 10 kr.?",
      options: [
        {
          id: "no-bigger-base",
          textDa: "Nej — andet kvartals rente beregnes af 510 kr. (det nye, større grundlag), ikke de oprindelige 500 kr., så rentebeløbet bliver 10,20 kr., selvom procentsatsen (2 %) er uændret",
          isCorrect: true,
        },
        { id: "yes-same-amount", textDa: "Ja, samme rentesats giver altid samme kronebeløb", isCorrect: false },
        { id: "only-under-5", textDa: "Ja, men kun hvis renten er under 5 %", isCorrect: false },
      ],
      explanationDa:
        "Rentebeløbet beregnes altid som en procentdel af den AKTUELLE kapital — ikke af den oprindelige startkapital. Når kapitalen vokser fra 500 til 510 kr., beregnes den næste rentetilskrivning af 510 kr., så 2 % af 510=10,20 kr., ikke 10 kr. Samme procentsats giver altid et stigende kronebeløb, når grundlaget vokser.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-08-03",
    familyId: "interest-formula.capital-growth.v1",
    generatorVersion: "interest-formula-capital-growth-v1",
    workedExample: {
      problemDa: "2000 kr. indsættes til 5 % rente pr. år. Bestem kapitalen efter 3 år.",
      bodyDa:
        "Kapitalfremskrivningsformlen er K=K0·(1+r)^n. Her er K0=2000, r=0,05, n=3: faktor=1,05³=1,157625, så K=2000·1,157625=2315,25 kr.\n\n" +
        "Krydskontrol år for år: 2000→2100 (år 1)→2205 (år 2)→2315,25 (år 3) — samme resultat.\n\n" +
        "BEMÆRK: spørger opgaven i stedet om selve RENTEGEVINSTEN (ikke slutkapitalen), skal man trække K0 fra: 2315,25-2000=315,25 kr. — det er afgørende at læse, om opgaven spørger om K eller om K-K0.",
    },
    reasoningCheck: {
      promptDa: "En opgave spørger: 'Hvor meget TJENER du i rente over de 3 år?' Er svaret den beregnede slutkapital K?",
      options: [
        {
          id: "no-gain-is-k-minus-k0",
          textDa: "Nej — slutkapitalen K er HELE beløbet (startkapital + rente). Selve rentegevinsten er K-K0, altså slutkapitalen MINUS startkapitalen.",
          isCorrect: true,
        },
        { id: "yes-k-is-earnings", textDa: "Ja, K er altid det, man 'tjener'", isCorrect: false },
        { id: "only-under-10", textDa: "Ja, men kun hvis renten er under 10 %", isCorrect: false },
      ],
      explanationDa:
        "K=K0(1+r)^n giver den FULDE slutkapital, inklusive den oprindelige startkapital. Rentegevinsten (det man reelt har 'tjent') er forskellen K-K0. Forveksling af disse to tal er en hyppig fejl — læs altid opgaven for at se, om den spørger om slutkapitalen i sin helhed eller kun om selve gevinsten.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-08-04",
    familyId: "interest-formula.one-step-rollforward.v1",
    generatorVersion: "interest-formula-one-step-rollforward-v1",
    workedExample: {
      problemDa: "100 kr. indsættes til 10 % rente pr. år. Vis, hvordan kapitalen udvikler sig år for år over 3 år, og forklar hvorfor eksponenten bliver 3, ikke 4.",
      bodyDa:
        "Hvert år multipliceres kapitalen med samme faktor (1+r)=1,10:\nK1=100·1,10=110 kr.\nK2=K1·1,10=110·1,10=121 kr. = 100·1,10²\nK3=K2·1,10=121·1,10=133,10 kr. = 100·1,10³\n\n" +
        "Mønsteret gentager sig: hver gang kapitalen 'rykker et trin frem', ganges med endnu en faktor 1,10. Efter n trin er der ganget med faktoren n gange, så eksponenten er n — IKKE n+1.\n\n" +
        "FORSTÅELSEN af n=0: før nogen rente overhovedet er tilskrevet, er kapitalen stadig K0, og 1,10⁰=1 bekræfter dette (K0·1=K0) — det er netop grunden til, at man starter ved eksponent 0, ikke 1.",
    },
    reasoningCheck: {
      promptDa: "Du har tilskrevet rente præcis 3 gange. Skal eksponenten i formlen K0(1+r)^n så være n=3 eller n=4?",
      options: [
        {
          id: "n-equals-3",
          textDa: "n=3 — eksponenten tæller antallet af GANGE, man rent faktisk har multipliceret med (1+r), og det er sket 3 gange",
          isCorrect: true,
        },
        { id: "n-equals-4", textDa: "n=4, fordi man skal tælle startkapitalen selv som 'den første termin'", isCorrect: false },
        { id: "depends-on-sign", textDa: "Det afhænger af, om renten er positiv eller negativ", isCorrect: false },
      ],
      explanationDa:
        "Eksponenten n tæller, hvor mange gange faktoren (1+r) rent faktisk er blevet multipliceret på. Ved n=0 (ingen rentetilskrivning endnu) er K=K0·(1+r)⁰=K0·1=K0 — kapitalen er uændret, netop fordi der endnu ikke er sket nogen rentetilskrivning. Efter 3 FAKTISKE rentetilskrivninger er faktoren multipliceret på 3 gange, så n=3.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-08-05",
    familyId: "interest-formula.find-starting-capital.v1",
    generatorVersion: "interest-formula-find-starting-capital-v1",
    workedExample: {
      problemDa: "En kapital er vokset til 1210 kr. efter 2 år med 10 % rente pr. år. Bestem startkapitalen.",
      bodyDa:
        "Formlen K0=K/(1+r)^n isolerer startkapitalen. Her: faktor=1,10²=1,21, så K0=1210/1,21=1000 kr.\n\n" +
        "Krydskontrol baglæns, termin for termin: 1210/1,10=1100 kr. (efter at have 'fjernet' ét års rente), og 1100/1,10=1000 kr. (efter at have fjernet endnu et års rente) — samme svar.\n\n" +
        "VIGTIGT: man dividerer med HELE produktet (1+r)^n — man trækker IKKE blot n gange renten fra. Et andet eksempel: K=1157,625 kr. efter 3 år med 5 % rente giver K0=1157,625/1,05³=1157,625/1,157625=1000 kr. — ikke 1157,625 minus 3·5 %=15 % af beløbet (hvilket ville give et forkert resultat, fordi renten i virkeligheden beregnes sammensat, ikke lineært).",
    },
    reasoningCheck: {
      promptDa: "Du skal finde startkapitalen for en kapital, der er vokset over 3 terminer med 5 % rente pr. termin. Kan du bare trække 3·5 %=15 % fra slutkapitalen?",
      options: [
        {
          id: "no-divide-whole-factor",
          textDa: "Nej — man skal dividere slutkapitalen med HELE faktoren (1,05)³=1,157625, ikke trække 15 % fra. De to beregninger giver forskellige resultater, og kun divisionsmetoden er korrekt.",
          isCorrect: true,
        },
        { id: "yes-same-result", textDa: "Ja, det giver samme resultat som at dividere med (1,05)³", isCorrect: false },
        { id: "only-under-10", textDa: "Ja, men kun hvis renten er under 10 %", isCorrect: false },
      ],
      explanationDa:
        "Rente virker MULTIPLIKATIVT over flere terminer (hver termin ganges med samme faktor), ikke additivt. At trække '3 gange 5 %' fra er derfor en forkert, lineær genvej, der ikke modsvarer, hvordan kapitalen reelt voksede. Den korrekte vej tilbage er at dividere med HELE produktet (1+r)^n = 1,05³=1,157625 — den eksakte omvendte operation af den multiplikation, der byggede kapitalen op.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-08-06",
    familyId: "interest-formula.find-rate.v1",
    generatorVersion: "interest-formula-find-rate-v1",
    workedExample: {
      problemDa: "1000 kr. er vokset til 1210 kr. over 2 år med en fast rente pr. år. Bestem renten.",
      bodyDa:
        "Den samlede faktor over 2 år er K/K0=1210/1000=1,21. For at finde faktoren for ÉN termin, skal man tage den 2. rod (kvadratroden): √1,21=1,10. Renten er r=1,10-1=0,10=10 %.\n\n" +
        "Krydskontrol: 1000·1,10=1100 kr. (år 1), 1100·1,10=1210 kr. (år 2) — stemmer.\n\n" +
        "ADVARSEL mod en klassisk fejl: den samlede vækst er 21 %, men man må IKKE dividere 21 % med 2 for at få 10,5 % — det rigtige svar (10 %) findes kun ved at tage roden af FAKTOREN, ikke ved at dele PROCENTEN.\n\n" +
        "Metoden virker også ved fald: 800 kr. faldet til 648 kr. over 2 terminer giver faktor 648/800=0,81, kvadratrod(0,81)=0,9, så r=0,9-1=-0,10=-10 % pr. termin (ikke -19 %/2=-9,5 %).",
    },
    reasoningCheck: {
      promptDa: "En kapital er vokset 21 % over 2 år med samme rente hvert år. En elev konkluderer, at den årlige rente må være 21 %/2=10,5 %. Er det korrekt?",
      options: [
        {
          id: "no-sqrt-of-factor",
          textDa: "Nej — man skal tage kvadratroden af den samlede FAKTOR (1,21), ikke dividere procenten (21 %) med 2. Den rigtige rente er 10 %, ikke 10,5 %.",
          isCorrect: true,
        },
        { id: "yes-even-split", textDa: "Ja, en jævn deling af den samlede procent er altid korrekt", isCorrect: false },
        { id: "only-if-falling", textDa: "Ja, men kun hvis kapitalen falder i stedet for at vokse", isCorrect: false },
      ],
      explanationDa:
        "Rente sammensættes multiplikativt, ikke additivt — derfor kan man ikke bare dele den samlede PROCENT jævnt over antallet af terminer. Den korrekte metode er at finde den samlede FAKTOR (1+0,21=1,21), tage den n-te rod af den (her kvadratroden, da n=2), og DEREFTER trække 1 fra for at få renten: √1,21-1=1,10-1=0,10=10 %. Den lineære genvej (21 %/2) giver et tæt, men forkert, svar.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-08-07",
    familyId: "interest-formula.find-periods.v1",
    generatorVersion: "interest-formula-find-periods-v1",
    workedExample: {
      problemDa: "1000 kr. indsættes til 10 % rente pr. år. Hvor mange hele år tager det, før kapitalen når mindst 1300 kr.?",
      bodyDa:
        "Ligningen er 1000·1,10^n=1300, altså 1,10^n=1,3. Løst digitalt eller via titalslogaritmen (n=log(1,3)/log(1,10)) giver n≈2,75.\n\n" +
        "Men n skal være et HELT antal terminer (renten tilskrives kun ved hele terminer) — 2,75 terminer giver ikke mening i praksis. Man undersøger derfor de hele tal omkring 2,75:\n" +
        "Efter 2 år: 1000·1,10²=1210 kr. (IKKE nok — under 1300 kr.)\nEfter 3 år: 1000·1,10³=1331 kr. (nok — over 1300 kr.)\n\n" +
        "Svaret er derfor 3 år — det FØRSTE hele antal terminer, hvor betingelsen ('mindst 1300 kr.') er opfyldt. Bemærk: man runder IKKE blot 2,75 til nærmeste heltal — den rigtige metode er altid at TJEKKE betingelsen ved de hele terminer, ikke bare at runde det beregnede n.",
    },
    reasoningCheck: {
      promptDa: "Du løser en ligning og får n≈2,75 terminer. Runder du blot til nærmeste heltal (n=3) som svaret?",
      options: [
        {
          id: "no-check-condition",
          textDa: "Nej — man skal TJEKKE kapitalen ved de hele terminer omkring 2,75 (altså 2 og 3) og vælge det FØRSTE hele antal, der faktisk opfylder opgavens betingelse, ikke blot runde matematisk",
          isCorrect: true,
        },
        { id: "yes-round-to-nearest", textDa: "Ja, almindelig afrunding til nærmeste heltal giver altid det rigtige svar", isCorrect: false },
        { id: "always-round-down", textDa: "Ja, man runder altid ned, aldrig op", isCorrect: false },
      ],
      explanationDa:
        "Rentetilskrivning sker kun ved hele terminer — et 'halvt' n giver ingen praktisk mening. Den korrekte metode er derfor at beregne kapitalen ved HELE terminer omkring det fundne, ikke-heltallige n, og vælge det første hele antal, der opfylder opgavens konkrete betingelse (f.eks. 'mindst X kr.'). Almindelig matematisk afrunding kan tilfældigvis give det samme svar, men det er ikke den begrundelse, man skal bruge — nogle opgaver kræver, at man runder OP selv når den matematiske værdi er tæt på det lavere heltal, fordi betingelsen først er opfyldt ved det højere.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-08-08",
    familyId: "interest-rate.convert-periods.v1",
    generatorVersion: "interest-rate-convert-periods-v1",
    workedExample: {
      problemDa: "En opsparing giver 1 % rente hver måned. Hvad er den samlede (effektive) årlige rente?",
      bodyDa:
        "Den samlede vækstrate over n terminer er R=(1+r)^n-1. Her er r=0,01 (månedlig) og n=12: (1,01)^12≈1,126825, så R≈0,126825≈12,68 % årligt.\n\n" +
        "BEMÆRK: man kan IKKE bare gange den månedlige rente med 12 (1 %·12=12 %) — den effektive årlige rente (12,68 %) er lidt HØJERE, fordi rentes-rente-effekten gør, at hver måneds rente også selv forrentes resten af året.\n\n" +
        "Omregning den anden vej: er den effektive årlige rente R=12 % kendt, og man vil finde den månedlige rente r, tager man den 12. rod: r=(1+0,12)^(1/12)-1≈0,949 %/måned — altså LIDT MINDRE end 1 %, fordi en direkte division (12 %/12=1 %) ville overvurdere den månedlige rente (den ignorerer, at renten selv forrentes).",
    },
    reasoningCheck: {
      promptDa: "En opsparing har en effektiv årlig rente på 12 %, tilskrevet månedligt. En elev beregner den månedlige rente som 12 %/12=1 %. Er det korrekt?",
      options: [
        {
          id: "no-twelfth-root",
          textDa: "Nej — den korrekte månedlige rente er den 12. rod af 1,12 minus 1 (≈0,949 %), lidt MINDRE end 1 %. En simpel division ignorerer, at renten selv forrentes måned for måned (rentes rente).",
          isCorrect: true,
        },
        { id: "yes-even-division", textDa: "Ja, man kan altid dividere den årlige rente jævnt med antal terminer", isCorrect: false },
        { id: "only-under-5-annual", textDa: "Ja, men kun hvis renten er under 5 % årligt", isCorrect: false },
      ],
      explanationDa:
        "Rente sammensættes multiplikativt — hver måneds rentetilskrivning forrentes selv i de følgende måneder. Derfor er den KORREKTE omregning mellem en periodisk og en samlet/effektiv rente altid via potenser/rødder (R=(1+r)^n-1, eller omvendt r=(1+R)^(1/n)-1), ALDRIG via simpel multiplikation eller division af procentsatserne direkte. En simpel division (12 %/12=1 %) ville her give en LIDT for høj månedlig rente.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-08-09",
    familyId: "interest-rate.negative-rate.v1",
    generatorVersion: "interest-rate-negative-rate-v1",
    workedExample: {
      problemDa: "En kapital på 1000 kr. falder med 5 % om året. Bestem kapitalen efter 2 år, og forklar hvorfor faldet i kroner mindskes fra år til år.",
      bodyDa:
        "Modellen er stadig K(n)=K0·(1+r)^n, men nu med en NEGATIV rente r=-0,05, så fremskrivningsfaktoren er F=1+(-0,05)=0,95 (mellem 0 og 1).\n\n" +
        "År 1: 1000·0,95=950 kr. (fald på 50 kr.)\nÅr 2: 950·0,95=902,50 kr. (fald på kun 47,50 kr.)\n\n" +
        "Faldet i KRONER mindskes fra år til år, selvom procentsatsen (5 %) er konstant — det er fordi 5 % beregnes af et stadig MINDRE grundlag. Kapitalen forbliver altid positiv (går aldrig under 0 eller negativ) ved gentagen multiplikation med en faktor mellem 0 og 1, men den kommer tættere og tættere på 0 uden nogensinde at nå det helt.",
    },
    reasoningCheck: {
      promptDa: "En kapital falder 5 % om året i flere år i træk. Er faldet i KRONER det samme hvert år?",
      options: [
        {
          id: "no-decreasing-base",
          textDa: "Nej — faldet i kroner mindskes år for år, fordi de 5 % hver gang beregnes af et mindre og mindre grundlag (den nuværende kapital, ikke den oprindelige)",
          isCorrect: true,
        },
        { id: "yes-constant-kr", textDa: "Ja, en konstant procentsats giver altid et konstant kronebeløb", isCorrect: false },
        { id: "only-first-3-years", textDa: "Ja, men kun i de første 3 år", isCorrect: false },
      ],
      explanationDa:
        "Selvom procentsatsen (5 %) er konstant hvert år, beregnes den af den AKTUELLE kapital, som selv bliver mindre efter hvert fald. 5 % af et mindre beløb er et mindre kronebeløb. Derfor mindskes selve faldet i kroner fra termin til termin, selvom den procentvise ændring er uændret — kapitalen nærmer sig 0 asymptotisk, men bliver aldrig negativ.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-08-10",
    familyId: "interest-compare.two-accounts.v1",
    generatorVersion: "interest-compare-two-accounts-v1",
    workedExample: {
      problemDa: "Konto A starter med 1000 kr. til 5 % rente pr. år. Konto B starter med 900 kr. til 10 % rente pr. år. Hvilken konto er størst efter 3 år, og hvornår overhaler B A?",
      bodyDa:
        "To kapitalfunktioner: A(n)=1000·1,05^n og B(n)=900·1,10^n.\n\n" +
        "Efter år 2: A(2)=1102,50 kr., B(2)=1089 kr. — A er stadig størst.\nEfter år 3: A(3)=1157,63 kr., B(3)=1197,90 kr. — B er nu størst.\n\n" +
        "Det matematiske (kontinuerlige) skæringspunkt, fundet ved at løse 1000·1,05^n=900·1,10^n digitalt, ligger ved n≈2,26 — men det er IKKE et gyldigt svar i sig selv, fordi rentetilskrivning kun sker ved hele terminer. Det relevante svar er det FØRSTE hele terminstidspunkt, hvor B reelt har overhalet A, hvilket her er efter 3 år.\n\n" +
        "På lang sigt vil B (med den højeste fremskrivningsfaktor, 1,10>1,05) uundgåeligt blive størst og forblive størst, uanset at den startede lavere.",
    },
    reasoningCheck: {
      promptDa: "To konti har et matematisk skæringspunkt ved n≈2,26 terminer. Er det meningsfuldt at sige, at kontiene er lige store efter 2,26 terminer?",
      options: [
        {
          id: "no-check-whole-periods",
          textDa: "Nej — rentetilskrivning sker kun ved HELE terminer, så 2,26 har ingen praktisk betydning. Man skal undersøge de hele terminer omkring punktet (her 2 og 3) for at finde, hvornår den ene konto FAKTISK overhaler den anden.",
          isCorrect: true,
        },
        { id: "yes-continuous-point-is-answer", textDa: "Ja, det matematiske skæringspunkt er altid det eneste relevante svar", isCorrect: false },
        { id: "only-if-same-start", textDa: "Ja, men kun hvis begge konti har samme startkapital", isCorrect: false },
      ],
      explanationDa:
        "Det kontinuerlige matematiske skæringspunkt (n≈2,26) er en nyttig antydning af, OMKRING hvilke hele terminer overhalingen sker, men det er ikke selv et gyldigt svar, fordi penge kun tilskrives rente ved HELE terminer. Den korrekte metode er at beregne og sammenligne begge kontis værdi ved de hele terminer omkring det matematiske punkt (her 2 og 3 år) og finde det første hele tidspunkt, hvor rækkefølgen reelt er skiftet.",
    },
  },
];

runFreshLessonSeedBatch(SEEDS);
