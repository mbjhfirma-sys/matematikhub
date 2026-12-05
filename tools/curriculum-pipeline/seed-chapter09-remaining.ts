/**
 * "CONTINUED CURRICULUM DEVELOPMENT" directive, priority 1: chapter 09
 * (Funktionsforståelse) — all 13 lesson contexts and families already
 * existed from an earlier session ("Batch D"); these 11 lessons only ever
 * had a `video` block (confirmed directly, zero completions). Pure
 * content authorship, no new family work. HF-MAT-C-09-01 (already done)
 * and HF-MAT-C-09-02 (seeded separately — see
 * seed-chapter09-02-manual.ts, no dynamic family applies) are not part of
 * this batch. Every worked-example number below is copied directly from
 * that lesson's own `workedExamples` field in its lesson-context file
 * (hf-mat-c-09-*.ts).
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter09-remaining.ts [--dry-run]
 */
import { runFreshLessonSeedBatch, type FreshLessonSeed } from "./migration-engine";

const SEEDS: FreshLessonSeed[] = [
  {
    catalogueCode: "HF-MAT-C-09-03",
    familyId: "function-notation.evaluate.v1",
    generatorVersion: "function-notation-evaluate-v1",
    workedExample: {
      problemDa: "Givet f(x)=2x+3 og g(x)=x²+1. Beregn f(3) og g(3), og forklar hvorfor de to resultater er forskellige.",
      bodyDa:
        "f(3)=2·3+3=9. g(3)=3²+1=10. Selvom begge funktioner får det SAMME input (3), giver de forskellige resultater, fordi det er to forskellige FORSKRIFTER (regler).\n\n" +
        "VIGTIGT: f(x) betyder 'funktionsværdien af f ved input x' — det er IKKE 'f gange x'. I selve forskriften 2x BETYDER '2 gange x', men f(x) er en helt anden notation, der navngiver funktionen f og dens input x.\n\n" +
        "Et tredje eksempel med negativt input: f(-2)=2·(-2)+3=-1 (sæt altid negative tal i parentes, når de indsættes).",
    },
    reasoningCheck: {
      promptDa: "I udtrykket f(x)=2x+3, betyder f(x) det samme som 'f gange x'?",
      options: [
        {
          id: "no-naming-notation",
          textDa: "Nej — f(x) er notation for 'funktionsværdien af f ved input x'. Det er udtrykket '2x' INDE i forskriften, der betyder '2 gange x', ikke f(x) selv.",
          isCorrect: true,
        },
        { id: "yes-always-multiplication", textDa: "Ja, f(x) betyder altid f multipliceret med x", isCorrect: false },
        { id: "depends-on-number", textDa: "Det afhænger af, om f er et tal eller en funktion", isCorrect: false },
      ],
      explanationDa:
        "f(x) er en NAVNGIVNING — den fortæller, at man kigger på funktionen f's værdi, når input er x. Det er en helt anden ting end multiplikation. Forveksling er forståelig, fordi parenteser normalt bruges ved multiplikation andre steder i matematik, men her angiver parentesen i stedet, HVILKET input funktionen anvendes på.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-09-04",
    familyId: "coordinate-system.plot-point.v1",
    generatorVersion: "coordinate-system-plot-point-v1",
    workedExample: {
      problemDa: "Placér punktet A(3,5) i et koordinatsystem, og forklar fremgangsmåden.",
      bodyDa:
        "Koordinaterne (3,5) betyder: gå 3 enheder til HØJRE (x-koordinaten, vandret) fra origo, og derfra 5 enheder OP (y-koordinaten, lodret).\n\n" +
        "Rækkefølgen betyder noget: punktet B(-2,4) ligger 2 til VENSTRE (negativ x) og 4 OP. Punktet C(2,-3) ligger 2 til højre og 3 NED (negativ y).\n\n" +
        "Et punkt direkte på y-aksen (fx ud for 4) har ALTID x-koordinaten 0, altså (0,4) — der er ingen vandret bevægelse, kun lodret.",
    },
    reasoningCheck: {
      promptDa: "Er punkterne (3,5) og (5,3) det samme punkt?",
      options: [
        {
          id: "no-order-matters",
          textDa: "Nej — koordinaternes rækkefølge betyder noget. (3,5) er 3 til højre og 5 op; (5,3) er 5 til højre og 3 op. Det er to forskellige punkter.",
          isCorrect: true,
        },
        { id: "yes-order-irrelevant", textDa: "Ja, rækkefølgen af koordinaterne er ligegyldig", isCorrect: false },
        { id: "only-if-positive", textDa: "Kun hvis begge tal er positive", isCorrect: false },
      ],
      explanationDa:
        "Et punkts koordinater skrives ALTID i en fast rækkefølge: (x,y), hvor x er den vandrette placering og y den lodrette. At bytte om på de to tal flytter punktet til et HELT ANDET sted i koordinatsystemet (med mindre x=y), så (3,5) og (5,3) er to forskellige punkter.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-09-05",
    familyId: "function-values.evaluate.v1",
    generatorVersion: "function-values-evaluate-v1",
    workedExample: {
      problemDa: "En cykeludlejning har prisfunktionen p(t)=20t+30, hvor t er antal timer. Beregn p(3), og forklar hvad resultatet betyder.",
      bodyDa:
        "Indsæt t=3 i forskriften: p(3)=20·3+30=60+30=90 kr.\n\n" +
        "I en praktisk sammenhæng har resultatet en ENHED og en KONKRET betydning: p(3)=90 kr. betyder, at det koster 90 kr. at leje cyklen i 3 timer.\n\n" +
        "Med negativt input (abstrakt, ikke praktisk): for g(x)=x²+7 er g(-2)=(-2)²+7=4+7=11 — bemærk at (-2) sættes i PARENTES, så kvadreringen rammer hele -2 (giver +4), ikke kun 2 (hvilket ville fejlagtigt give et andet resultat, hvis man glemte parentesen og fortegnet).",
    },
    reasoningCheck: {
      promptDa: "Du skal beregne g(-2) for g(x)=x²+7. Er det vigtigt at sætte -2 i parentes, når det indsættes?",
      options: [
        {
          id: "yes-parenthesis-matters",
          textDa: "Ja — (-2)²=4 (et negativt tal i anden er positivt), men uden parentes kunne man fejlagtigt regne -2²=-4 (opfatte minusset som uden for kvadreringen). Parentesen sikrer, at HELE det negative tal kvadreres.",
          isCorrect: true,
        },
        { id: "no-parenthesis-irrelevant", textDa: "Nej, parenteser ændrer ikke resultatet ved kvadrering", isCorrect: false },
        { id: "only-multi-term", textDa: "Kun hvis forskriften har mere end ét led", isCorrect: false },
      ],
      explanationDa:
        "Regningsarternes hierarki siger, at potens udføres før et eventuelt fortegn, der ikke er en del af selve tallet — derfor kan '-2²' fejlagtigt læses som '-(2²)=-4'. Ved at sætte det negative input i PARENTES, (-2)², gøres det klart, at hele -2 (inklusive fortegnet) skal kvadreres, hvilket korrekt giver +4.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-09-06",
    familyId: "function-table.complete.v1",
    generatorVersion: "function-table-complete-v1",
    workedExample: {
      problemDa: "Udfyld en værditabel for f(x)=2x+3 med x=-2,-1,0,1,2, og tilføj derefter kolonnen for x=4.",
      bodyDa:
        "Hver celle beregnes ved at indsætte den pågældende x-værdi i forskriften:\nf(-2)=2·(-2)+3=-1\nf(-1)=2·(-1)+3=1\nf(0)=2·0+3=3\nf(1)=2·1+3=5\nf(2)=2·2+3=7\n\n" +
        "Tabellen bliver: x: -2,-1,0,1,2 → f(x): -1,1,3,5,7.\n\n" +
        "Tilføjer man x=4: f(4)=2·4+3=11 — denne celle beregnes UD FRA FORSKRIFTEN, ikke ved blot at fortsætte mønstret '+2 hver gang' fra de foregående tal. For DENNE forskrift virker det tilfældigvis, fordi ændringen er konstant (+2 for hver +1 i x), men det er fordi f er lineær — for en forskrift som x² er ændringerne IKKE konstante, så man må altid beregne hver celle fra forskriften for at være sikker.",
    },
    reasoningCheck: {
      promptDa: "Du har udfyldt en tabel for f(x)=2x+3 og ser, at f(x) stiger med 2 for hver gang x stiger med 1. Kan du bruge dette mønster til at udfylde den NÆSTE kolonne uden at beregne fra forskriften?",
      options: [
        {
          id: "works-here-not-generally",
          textDa: "Det kan godt stemme for DENNE lineære forskrift, men den sikre metode er altid at beregne fra forskriften — for en anden (ikke-lineær) funktion som x² er ændringen mellem celler IKKE konstant, så et antaget mønster kan give et forkert svar",
          isCorrect: true,
        },
        { id: "always-works", textDa: "Ja, et talmønster kan altid bruges til at udfylde resten af en tabel", isCorrect: false },
        { id: "never-works", textDa: "Nej, man kan aldrig genkende mønstre i en værditabel", isCorrect: false },
      ],
      explanationDa:
        "For en lineær forskrift som f(x)=2x+3 ER ændringen mellem celler faktisk konstant (+2 for hver +1 i x) — men det er en EGENSKAB ved netop denne type forskrift, ikke en generel regel for alle tabeller. Den robuste metode, der altid virker, er at beregne hver celle direkte fra forskriften — for en ikke-lineær forskrift som g(x)=x² er ændringerne mellem celler forskellige, så et antaget konstant mønster ville give forkerte svar.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-09-07",
    familyId: "function-graph.construct.v1",
    generatorVersion: "function-graph-construct-v1",
    workedExample: {
      problemDa: "Tegn grafen for f(x)=x+2 ved at beregne og placere punkterne for x=-2, 0 og 2.",
      bodyDa:
        "Beregn funktionsværdierne: f(-2)=-2+2=0, f(0)=0+2=2, f(2)=2+2=4. Det giver punkterne (-2,0), (0,2) og (2,4).\n\n" +
        "Da f er en LINEÆR forskrift, ligger disse punkter på en RET linje — forbind dem med en lige streg.\n\n" +
        "Sammenlign med g(x)=x²: punkterne (-2,4),(-1,1),(0,0),(1,1),(2,4) ligger IKKE på en ret linje, men på en BUET kurve (en parabel) — man må ALDRIG forbinde punkter på en ikke-lineær graf med rette linjestykker, da det giver et forkert billede af kurvens facon. Flere beregnede punkter giver et mere præcist billede.",
    },
    reasoningCheck: {
      promptDa: "Du har beregnet tre punkter på grafen for g(x)=x². Kan du forbinde dem med rette linjestykker, ligesom man gør for en lineær forskrift?",
      options: [
        {
          id: "no-curved-graph",
          textDa: "Nej — g(x)=x² er IKKE lineær, så dens punkter ligger på en BUET kurve (en parabel). At forbinde dem med rette linjestykker ville give et forkert billede af grafens facon.",
          isCorrect: true,
        },
        { id: "yes-always-straight-lines", textDa: "Ja, alle grafer tegnes ved at forbinde punkter med rette linjestykker", isCorrect: false },
        { id: "only-5-points", textDa: "Kun hvis man har beregnet mindst 5 punkter", isCorrect: false },
      ],
      explanationDa:
        "Kun en LINEÆR forskrift (f(x)=ax+b) giver punkter, der faktisk ligger på en ret linje — her kan man med god grund forbinde dem med en lige streg. En ikke-lineær forskrift som g(x)=x² giver punkter på en kurve, og at forbinde dem med rette linjestykker ville tegne en grov, forkert tilnærmelse, ikke den virkelige, buede graf.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-09-08",
    familyId: "function-graph.read-value.v1",
    generatorVersion: "function-graph-read-value-v1",
    workedExample: {
      problemDa: "På grafen for f(x)=2x+2 skal du aflæse f(4) uden at bruge forskriften.",
      bodyDa:
        "Fremgangsmåden: find x=4 på x-aksen, gå LODRET op til grafen, og læs derfra VANDRET af på y-aksen. For denne graf giver det f(4)=10.\n\n" +
        "Kontrol algebraisk: f(4)=2·4+2=10 — stemmer med aflæsningen.\n\n" +
        "Et punkt, der IKKE falder præcist på et mærke (fx ved x=3, hvor grafen ligger mellem 7 og 8), kan kun aflæses TILNÆRMELSESVIST — man skriver da f(3)≈7,4 med tilnærmelsestegnet, fordi en aflæsning aldrig er lige så præcis som en beregning.\n\n" +
        "Skæringen med y-aksen (ved x=0) aflæses direkte: f(0)=2.",
    },
    reasoningCheck: {
      promptDa: "Du aflæser en funktionsværdi på en graf, og punktet ligger præcist midt mellem to mærker på y-aksen. Skal du skrive svaret med et '=' eller et '≈'?",
      options: [
        {
          id: "use-approx",
          textDa: "Med '≈' (tilnærmelsestegn) — en aflæsning, der ikke falder præcist på et mærke, er altid en tilnærmelse, ikke en eksakt værdi",
          isCorrect: true,
        },
        { id: "use-equals", textDa: "Med '=', fordi grafen viser den eksakte værdi", isCorrect: false },
        { id: "same-meaning", textDa: "Det er ligegyldigt, '=' og '≈' betyder det samme på en graf", isCorrect: false },
      ],
      explanationDa:
        "En graf er et visuelt hjælpemiddel — når et punkt ikke falder nøjagtigt på et af aksens mærker, kan man kun angive en TILNÆRMET værdi ud fra, hvor tæt punktet ligger på de omgivende mærker. Tilnærmelsestegnet (≈) markerer netop denne usikkerhed, og bruges ALTID, når en aflæsning ikke er eksakt — i modsætning til en algebraisk beregning, som altid giver en eksakt værdi (med mindre man selv vælger at runde af).",
    },
  },
  {
    catalogueCode: "HF-MAT-C-09-09",
    familyId: "function-graph.find-input.v1",
    generatorVersion: "function-graph-find-input-v1",
    workedExample: {
      problemDa: "Løs ligningen f(x)=11, når f(x)=2x+3.",
      bodyDa:
        "At løse f(x)=11 betyder at finde den x-værdi, hvis funktionsværdi er NETOP 11 — det er den OMVENDTE opgave af at beregne f(x) for et kendt x.\n\n" +
        "Algebraisk: 2x+3=11 ⟹ 2x=8 ⟹ x=4. Kontrol: f(4)=2·4+3=11 ✓.\n\n" +
        "Grafisk ville man gå fra 11 på y-aksen VANDRET til grafen, og derfra LODRET ned til x-aksen — den modsatte vej af at aflæse f(x).\n\n" +
        "BEMÆRK: en sådan ligning kan have FLERE løsninger for en ikke-lineær forskrift: g(x)=x², løs g(x)=4, giver BÅDE x=-2 og x=2 (to løsninger). Og g(x)=-1 har INGEN reel løsning, fordi et kvadrat aldrig er negativt.",
    },
    reasoningCheck: {
      promptDa: "Er det det samme at 'beregne f(3)' og at 'løse f(x)=3'?",
      options: [
        {
          id: "no-opposite-directions",
          textDa: "Nej — at beregne f(3) betyder at finde OUTPUT for det KENDTE input x=3. At løse f(x)=3 betyder det omvendte: finde det/de INPUT, der giver det kendte OUTPUT 3.",
          isCorrect: true,
        },
        { id: "yes-same-question", textDa: "Ja, det er to måder at skrive det samme spørgsmål", isCorrect: false },
        { id: "no-x-always-3", textDa: "Nej, 'løse f(x)=3' betyder altid at x=3", isCorrect: false },
      ],
      explanationDa:
        "'Beregn f(3)' starter med et KENDT input (x=3) og søger det tilhørende output. 'Løs f(x)=3' starter i stedet med et KENDT output (3) og søger det/de inputs, der giver dette resultat — en helt anden retning i beregningen, der for en ikke-lineær funktion endda kan have flere løsninger eller ingen.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-09-10",
    familyId: "function-values.evaluate.v1",
    generatorVersion: "function-values-evaluate-v1",
    workedExample: {
      problemDa: "En cykeludlejning har en startpris på 20 kr. og koster derudover 15 kr. pr. time. Opstil en funktionsforskrift, og vis sammenhængen med en værditabel og en graf.",
      bodyDa:
        "Sproglig beskrivelse → forskrift: startprisen (20 kr.) er begyndelsesværdien b, og prisen pr. time (15 kr.) er hældningen a. Det giver f(x)=15x+20.\n\n" +
        "Værditabel: x=0,1,2,3 giver f(x)=20,35,50,65.\n\n" +
        "Graf: punkterne (0,20),(1,35),(2,50),(3,65) ligger på en ret linje.\n\n" +
        "Man kan også gå den MODSATTE vej — fra grafen alene tilbage til en sproglig beskrivelse: startprisen (20 kr.) aflæses ved x=0, og stigningen (15 kr. pr. time) findes ved at se, hvor meget y stiger mellem to punkter (fra 35 til 50 kr. mellem 1 og 2 timer er en stigning på 15 kr.). Alle fire repræsentationer (sprog, forskrift, tabel, graf) beskriver den SAMME sammenhæng.",
    },
    reasoningCheck: {
      promptDa: "Du får vist KUN en graf for en cykeludlejnings pris — ingen forskrift, ingen tabel. Kan du stadig finde startprisen og prisen pr. time?",
      options: [
        {
          id: "yes-from-graph-alone",
          textDa: "Ja — startprisen aflæses direkte som grafens værdi ved x=0 (skæring med y-aksen), og prisen pr. time findes ved at se, hvor meget y ændrer sig mellem to punkter på grafen",
          isCorrect: true,
        },
        { id: "no-need-formula", textDa: "Nej, man kan kun finde disse tal fra en forskrift eller tabel", isCorrect: false },
        { id: "only-10-points", textDa: "Kun hvis grafen viser mindst 10 punkter", isCorrect: false },
      ],
      explanationDa:
        "De fire repræsentationer (sproglig beskrivelse, forskrift, tabel, graf) beskriver alle den SAMME matematiske sammenhæng, og man kan altid gå fra én til en anden. En graf alene er nok til at genskabe både startprisen (y-værdien ved x=0) og prisen pr. time (hældningen, fundet som ændringen i y mellem to kendte punkter, divideret med ændringen i x).",
    },
  },
  {
    catalogueCode: "HF-MAT-C-09-11",
    familyId: "function-model.domain-boundary.v1",
    generatorVersion: "function-model-domain-boundary-v1",
    workedExample: {
      problemDa: "En vandtank indeholder 120 liter, og vandet løber ud med 5 liter pr. minut: V(t)=120-5t. Hvor langt frem i tiden er modellen relevant?",
      bodyDa:
        "Modellen er kun relevant, SÅ LÆNGE der er vand i tanken, dvs. V(t)≥0. Grænsen findes ved at løse V(t)=0: 120-5t=0 ⟹ 5t=120 ⟹ t=24. Modellen er altså relevant for t i intervallet [0;24] (minutter).\n\n" +
        "Man KAN matematisk beregne V(30)=120-5·30=120-150=-30 — det er et gyldigt algebraisk udtryk, men giver IKKE mening i modellen (en tank kan ikke indeholde -30 liter vand).\n\n" +
        "Et punkt INDEN for det relevante interval: V(18)=120-5·18=120-90=30 liter — dette giver god mening.",
    },
    reasoningCheck: {
      promptDa: "Du beregner V(30)=-30 for modellen V(t)=120-5t (en vandtank, der tømmes). Er dette et gyldigt svar på, hvor meget vand der er i tanken efter 30 minutter?",
      options: [
        {
          id: "no-outside-domain",
          textDa: "Nej — selvom beregningen -30 er algebraisk korrekt, giver den ikke mening i den praktiske model (en tank kan ikke have negativt vand). t=30 ligger uden for modellens relevante interval [0;24].",
          isCorrect: true,
        },
        { id: "yes-deficit", textDa: "Ja, -30 betyder bare, at tanken er 30 liter 'i underskud'", isCorrect: false },
        { id: "yes-always-valid", textDa: "Ja, fordi modellen altid gælder for alle t", isCorrect: false },
      ],
      explanationDa:
        "En forskrift kan godt beregnes for ETHVERT tal, men det giver kun MENING som en del af modellen, så længe input ligger inden for det relevante interval — her [0;24] minutter, fundet ved at løse V(t)=0. Uden for dette interval (t>24) er tanken allerede tom, og et 'negativt' resultat er et tegn på, at man har brugt modellen uden for dens gyldighedsområde, ikke et meningsfuldt svar.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-09-12",
    familyId: "function-graph.intercepts.v1",
    generatorVersion: "function-graph-intercepts-v1",
    workedExample: {
      problemDa: "Bestem nulpunktet og skæringen med y-aksen for f(x)=2x-6.",
      bodyDa:
        "Nulpunktet er den x-værdi, hvor f(x)=0: 2x-6=0 ⟹ 2x=6 ⟹ x=3. Nulpunktet er altså x=3 (bemærk: nulpunktet er KUN tallet 3, ikke hele punktet — skæringen med x-aksen som et PUNKT er (3,0)).\n\n" +
        "Skæringen med y-aksen findes ved at beregne f(0): f(0)=2·0-6=-6. Skæringspunktet med y-aksen er (0,-6).\n\n" +
        "BEMÆRK forskellen: nulpunktet handler om, hvor OUTPUT er 0 (løs f(x)=0 for x); skæringen med y-aksen handler om, hvad OUTPUT er, når INPUT er 0 (beregn f(0)) — det er to modsatte retninger, og de giver sjældent samme tal.",
    },
    reasoningCheck: {
      promptDa: "Er skæringen med y-aksen (f(0)) det samme som funktionens nulpunkt?",
      options: [
        {
          id: "no-opposite-questions",
          textDa: "Nej — nulpunktet er den x-værdi, hvor f(x)=0 (output er nul). Skæringen med y-aksen er f(0), altså OUTPUT når input er 0 — to modsatte spørgsmål, der normalt giver forskellige tal.",
          isCorrect: true,
        },
        { id: "yes-same-point", textDa: "Ja, begge beskriver det samme punkt", isCorrect: false },
        { id: "only-if-linear", textDa: "Ja, men kun når forskriften er lineær", isCorrect: false },
      ],
      explanationDa:
        "Nulpunktet besvarer spørgsmålet 'for hvilket x er OUTPUT nul?' (løs f(x)=0). Skæringen med y-aksen besvarer det modsatte spørgsmål: 'hvad er OUTPUT, når INPUT er nul?' (beregn f(0)). De to begreber forveksles ofte, fordi begge involverer tallet 0 — men det er 0 i hver sin rolle (output vs. input), og de giver derfor normalt forskellige svar.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-09-13",
    familyId: "function-intersection.find-point.v1",
    generatorVersion: "function-intersection-find-point-v1",
    workedExample: {
      problemDa: "To funktioner er givet ved f(x)=10x+40 og g(x)=5x+70. Bestem skæringspunktet mellem deres grafer.",
      bodyDa:
        "I skæringspunktet er f(x)=g(x): 10x+40=5x+70. Flyt x-led til én side: 10x-5x=70-40, altså 5x=30, så x=6.\n\n" +
        "Indsæt x=6 i én af forskrifterne for at finde y: f(6)=10·6+40=100. Kontrol med g: g(6)=5·6+70=100 ✓ — samme værdi, som den skal være.\n\n" +
        "Skæringspunktet er (6,100) — BÅDE koordinater hører til svaret, ikke kun x.\n\n" +
        "Et andet eksempel viser, at ikke-lineære funktioner også kan skære hinanden flere steder: h(x)=x² og k(x)=4 skærer i TO punkter, (-2,4) og (2,4).",
    },
    reasoningCheck: {
      promptDa: "Du har løst f(x)=g(x) og fundet x=6. Er det hele svaret på 'bestem skæringspunktet'?",
      options: [
        {
          id: "no-need-y-too",
          textDa: "Nej — x=6 er kun x-koordinaten. Skæringspunktet er det FULDE koordinatpar (x,y); man skal indsætte x=6 i én af forskrifterne for at finde y, og med fordel kontrollere med den anden.",
          isCorrect: true,
        },
        { id: "yes-x-is-enough", textDa: "Ja, x-værdien er altid hele svaret på et skæringspunkt", isCorrect: false },
        { id: "need-another-x", textDa: "Nej, man skal finde endnu en x-værdi", isCorrect: false },
      ],
      explanationDa:
        "Et skæringspunkt er et PUNKT — et koordinatpar (x,y), ikke kun ét tal. At løse f(x)=g(x) giver kun x-koordinaten. Man skal derefter indsætte denne x-værdi i én af de to forskrifter (og med fordel kontrollere med den anden) for at finde y-koordinaten og dermed det fulde skæringspunkt.",
    },
  },
];

runFreshLessonSeedBatch(SEEDS);
