/**
 * "CONTINUED CURRICULUM DEVELOPMENT" directive — chapter 18
 * (Konstruktion af vilkårlige trekanter)'s own worked examples and
 * reasoning checks, for the 9 computational lessons whose families were
 * built and approved this session (HF-MAT-C-18-03 through 18-11;
 * HF-MAT-C-18-01/18-02 are content-only — seeded separately via
 * `seed-chapter18-01-02-manual.ts`).
 *
 * Every worked-example number below is copied directly from that
 * lesson's own manuscript (Mathhub_Complete_Curriculum_Package/
 * lessons/18.json), not invented.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter18-lessons.ts [--dry-run]
 */
import { runFreshLessonSeedBatch, type FreshLessonSeed } from "./migration-engine";

const FRESH_SEEDS: FreshLessonSeed[] = [
  {
    catalogueCode: "HF-MAT-C-18-03",
    familyId: "triangle-construction.sss-feasibility.v1",
    generatorVersion: "triangle-construction-sss-feasibility-v1",
    workedExample: {
      problemDa: "En trekant skal have siderne AB=6 cm, AC=5 cm og BC=4 cm. Konstruér trekanten. Kan en trekant altid konstrueres ud fra tre vilkårlige positive sidelængder? Prøv med 2 cm, 3 cm og 6 cm.",
      bodyDa:
        "Vi starter med at konstruere grundlinjen AB med længden 6 cm. Vi ved, at AC skal være 5 cm, så vi konstruerer en cirkel med centrum A og radius 5 — ethvert punkt på denne cirkel ligger netop 5 cm fra A. Vi ved også, at BC skal være 4 cm, så vi konstruerer en cirkel med centrum B og radius 4.\n\n" +
        "Punkt C skal opfylde BEGGE krav samtidig, så C skal ligge, hvor de to cirkler skærer hinanden. Vi vælger skæringspunktet over grundlinjen og forbinder A-C og B-C. Trekanten er færdig, og vi kan måle, at AC=5 og BC=4, som krævet.\n\n" +
        "Kan vi altid gøre dette med tre vilkårlige positive tal? Prøv med 2 cm, 3 cm og 6 cm: vi konstruerer den længste side (6 cm) som grundlinje og tegner cirkler med radius 2 og 3 fra hvert endepunkt. 2+3=5, som er MINDRE end 6 — de to cirkler når slet ikke hinanden, og der findes ingen sådan trekant.\n\n" +
        "Dette er trekantsuligheden: summen af de to korteste sidelængder skal være STØRRE end den længste, for at en trekant kan konstrueres. Er summen præcis lig med den længste side, ligger de tre punkter på en ret linje — det er ikke en egentlig trekant.\n\n" +
        "Til sammenligning: sider på 3 cm, 4 cm og 5 cm giver faktisk en gyldig trekant (3+4=7>5), og den har tilmed en ret vinkel over for siden på 5 cm.",
    },
    reasoningCheck: {
      promptDa: "Tre sidelængder er 5 cm, 5 cm og 10 cm. Summen af de to korteste (5+5=10) er PRÆCIS lig med den længste side. Kan en trekant konstrueres?",
      options: [
        {
          id: "no-degenerate-straight-line",
          textDa: "Nej — når summen af de to korteste sider præcis er lig med den længste, ligger de tre punkter på en ret linje. De to hjælpecirkler rører netop hinanden i ét punkt PÅ grundlinjen, ikke over den, så der opstår ingen egentlig trekant",
          isCorrect: true,
        },
        { id: "yes-boundary-is-valid", textDa: "Ja, så længe summen ikke er MINDRE end den længste side, kan en trekant altid konstrueres", isCorrect: false },
        { id: "yes-gives-right-triangle", textDa: "Ja, og trekanten vil automatisk have en ret vinkel, ligesom 3-4-5-eksemplet", isCorrect: false },
      ],
      explanationDa:
        "Trekantsuligheden kræver, at summen af de to korteste sidelængder er STRENGT STØRRE end den længste — ikke bare lig med eller større. Når summen præcis er lig med den længste side (her 5+5=10), kan de to hjælpecirkler (med centrum i hver ende af grundlinjen) kun røre hinanden i ét punkt, og det punkt ligger PÅ selve grundlinjen — de tre 'hjørner' ligger derfor på en ret linje, ikke i en egentlig trekant med et positivt areal. Det er et andet tilfælde end 3-4-5-eksemplet, hvor summen (3+4=7) er STØRRE end den tredje side (5), og en ægte (retvinklet) trekant opstår.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-18-04",
    familyId: "triangle-construction.svs-find-third-side.v1",
    generatorVersion: "triangle-construction-svs-find-third-side-v1",
    workedExample: {
      problemDa: "En trekant ABC har AB=8 cm, AC=5 cm, og vinkel A (mellem AB og AC) er 60°. Konstruér trekanten, og find BC.",
      bodyDa:
        "Vinkel A ligger MELLEM de to kendte sider AB og AC — det er netop det, der gør dette til trekantstilfældet SVS. Vi konstruerer først AB med længden 8 cm som grundlinje.\n\n" +
        "Dernæst konstruerer vi en stråle fra A, der danner 60° med retningen mod B. Alle mulige placeringer af C, der giver den rigtige vinkel ved A, ligger på denne stråle. Men vi kender også AC, som skal være 5 cm — vi konstruerer derfor en cirkel med centrum A og radius 5. Cirklen skærer strålen i ét punkt i den valgte retning; det punkt er C.\n\n" +
        "Vi forbinder B og C. Måleværktøjet viser, at BC er cirka 7 cm (i dette eksempel faktisk præcis 7).\n\n" +
        "Hvorfor er trekanten entydigt bestemt (for en valgt side af grundlinjen)? AB fastlægger grundlinjen. Vinklen fastlægger RETNINGEN for AC. Længden AC fastlægger derefter PRÆCIS, hvor langt ud ad strålen C skal ligge — der er ikke et andet punkt på den samme stråle, der også opfylder begge betingelser.\n\n" +
        "Havde vinklen i stedet ligget ved B (ikke mellem de to kendte sider AB og AC), ville denne konstruktionsmetode ikke kunne bruges direkte — det er afgørende, at vinklen er netop den MELLEMLIGGENDE.",
    },
    reasoningCheck: {
      promptDa: "En opgave oplyser AB=8 cm, AC=5 cm og vinkel B=60°. En elev bruger straks SVS-metoden fra lektionen (konstruerer en stråle fra A ved 60° og en cirkel om A med radius 5). Er det korrekt?",
      options: [
        {
          id: "no-angle-not-included",
          textDa: "Nej — vinkel B ligger IKKE mellem de to kendte sider AB og AC (den ligger ved B, et af deres endepunkter, ikke mellem dem). SVS-metoden kræver specifikt den MELLEMLIGGENDE vinkel, som her ville være vinkel A, ikke B",
          isCorrect: true,
        },
        { id: "yes-any-angle-works", textDa: "Ja, det er ligegyldigt hvilken vinkel der bruges, så længe to sider er kendt", isCorrect: false },
        { id: "yes-just-relabel", textDa: "Ja, man skal blot bytte om på bogstaverne A og B i konstruktionen", isCorrect: false },
      ],
      explanationDa:
        "Trekantstilfældet SVS kræver specifikt, at den kendte vinkel ligger MELLEM de to kendte sider. Her er de to kendte sider AB og AC, og deres fælles hjørne er A — det er derfor vinkel A, der skal være den mellemliggende, ikke vinkel B (som kun ligger ved ÉN af de to kendte siders endepunkter, side AB). At bruge vinkel B direkte i SVS-konstruktionen for AB og AC ville konstruere en helt anden (forkert) trekant, fordi strålen fra A i så fald peger i den forkerte retning.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-18-05",
    familyId: "triangle-basics.angle-sum.v1",
    generatorVersion: "triangle-basics-angle-sum-v1",
    workedExample: {
      problemDa: "En trekant har AB=10 cm, vinkel A=45° og vinkel B=45° (begge hosliggende til AB). Konstruér trekanten, og find vinkel C og siderne AC, BC.",
      bodyDa:
        "Vi kender én side (AB) og vinklerne ved BEGGE dens endepunkter — det er trekantstilfældet VSV. Vi konstruerer AB med længden 10 cm, derefter en stråle fra A, der danner 45° med AB, og en stråle fra B, der danner 45° med BA (husk: det kendte vinkelben fra B peger mod A, altså modsat retning af AB).\n\n" +
        "De to stråler mødes over grundlinjen i et punkt, vi kalder C. Vi kan kontrollere den sidste vinkel uden at måle: vinkelsummen i en trekant er altid 180°, så C=180°−45°−45°=90°. C er altså en ret vinkel.\n\n" +
        "Fordi vinklerne A og B er lige store, er siderne AC og BC også lige store (symmetri). Vi kan beregne dem med Pythagoras: hvis begge kateter har længden x, er x²+x²=10², altså 2x²=100, x²=50, og x=√50≈7,07 cm.\n\n" +
        "Hvad hvis vinklerne i stedet var 100° og 90°? Deres sum er allerede 190°, hvilket er mere end 180° — der er ikke plads til en positiv tredje vinkel, så en sådan trekant kan slet ikke konstrueres.\n\n" +
        "Prøv selv: vinkler på 30° og 70° ved grundlinjen giver en tredje vinkel på 180−30−70=80°.",
    },
    reasoningCheck: {
      promptDa: "En opgave oplyser, at en trekant skal have vinkler på 100° og 90° ved grundlinjens to endepunkter. En elev begynder straks at konstruere to stråler ud fra disse vinkler. Hvad vil der ske?",
      options: [
        {
          id: "no-triangle-sum-exceeds-180",
          textDa: "De to stråler vil ALDRIG mødes over grundlinjen — 100°+90°=190° er allerede mere end 180°, så der er ikke plads til en positiv tredje vinkel, og ingen sådan trekant findes",
          isCorrect: true,
        },
        { id: "yes-will-construct-fine", textDa: "Konstruktionen vil lykkes fint, og den tredje vinkel bliver negativ", isCorrect: false },
        { id: "yes-but-very-flat", textDa: "Konstruktionen lykkes, men giver en meget flad, næsten degenereret trekant", isCorrect: false },
      ],
      explanationDa:
        "De tre vinkler i enhver trekant skal tilsammen give PRÆCIS 180°. Hvis de to kendte vinkler allerede summer til 190° (mere end 180°), er der intet tilbage til den tredje vinkel — den ville skulle være negativ, hvilket er geometrisk umuligt. De to stråler, konstrueret ved disse vinkler fra hver ende af grundlinjen, vil derfor aldrig mødes på den side, man forventer (eller slet ikke mødes i en gyldig konfiguration) — det er ikke en 'meget flad trekant', men en situation uden nogen gyldig trekant overhovedet.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-18-06",
    familyId: "triangle-basics.angle-sum.v1",
    generatorVersion: "triangle-basics-angle-sum-v1",
    workedExample: {
      problemDa: "En trekant har vinkel A=30°, vinkel C=90°, og siden AB=10 cm. Siden AB ligger IKKE mellem de to kendte vinkler. Konstruér trekanten.",
      bodyDa:
        "Vinkel A er ved et af AB's endepunkter, men vinkel C ligger over for AB, ikke ved et af dens endepunkter — vi kender altså ikke umiddelbart vinklerne ved BÅDE A og B, som VSV-metoden kræver.\n\n" +
        "Løsningen: find den manglende vinkel B ved hjælp af vinkelsummen. B=180°−A−C=180°−30°−90°=180°−120°=60°.\n\n" +
        "Nu kender vi vinklerne ved BEGGE AB's endepunkter (A=30°, B=60°) — opgaven er gjort om til VSV, præcis som i forrige lektion. Vi konstruerer AB=10 cm, en stråle fra A ved 30°, og en stråle fra B ved 60° (husk: fra B's vinkelben, der peger mod A).\n\n" +
        "Strålernes skæringspunkt er C. Vi kan kontrollere, at den oprindeligt oplyste vinkel C faktisk bliver 90° i den færdige konstruktion.\n\n" +
        "De ukendte sider kan nu måles: BC (over for A) er 5 cm, og AC er cirka 8,66 cm. Vi kan kontrollere BC, fordi sinus til 30° er en halv, og hypotenusen AB er 10 — halvdelen af 10 er netop 5.\n\n" +
        "Prøv selv: vinkel A=50°, vinkel C=60°, AB=7 — vinkel B bliver 180−50−60=70°.",
    },
    reasoningCheck: {
      promptDa: "En opgave oplyser vinkel A=30°, vinkel C=90°, og siden AB=10 cm (siden ligger IKKE mellem de to kendte vinkler). Hvorfor kan vi ikke straks konstruere to stråler fra A og B ud fra de oplyste vinkler, som i VSV-metoden?",
      options: [
        {
          id: "need-angle-at-b-first",
          textDa: "Fordi vi endnu ikke kender vinklen ved B — kun ved A og C. VSV kræver, at vi kender vinklerne ved BEGGE endepunkter af den kendte side AB, så vi må først beregne vinkel B via vinkelsummen (180°−30°−90°=60°)",
          isCorrect: true,
        },
        { id: "no-need-just-use-given", textDa: "Vi kan faktisk godt bruge vinkel C direkte i stedet for vinkel B — det giver samme trekant", isCorrect: false },
        { id: "cannot-construct-at-all", textDa: "Denne type opgave kan slet ikke konstrueres, uanset hvad man beregner først", isCorrect: false },
      ],
      explanationDa:
        "VSV-metoden (en stråle fra hvert endepunkt af den kendte side) kræver specifikt, at man kender vinklerne VED DEN KENDTE SIDES to endepunkter — her A og B. Vinkel C ligger et helt andet sted i trekanten (over for AB), så den kan ikke bruges direkte til at konstruere en stråle fra A eller B. Løsningen er at udnytte, at alle tre vinkler i en trekant summerer til 180°, og dermed beregne den manglende vinkel B=180°−A−C FØR konstruktionen — herefter er opgaven omdannet til en almindelig VSV-opgave.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-18-07",
    familyId: "triangle-construction.ssv-count-triangles.v1",
    generatorVersion: "triangle-construction-ssv-count-triangles-v1",
    workedExample: {
      problemDa: "En trekant ABC har AB=8 cm, vinkel A=30°, og BC=5 cm (vinklen ligger IKKE mellem de to kendte sider). Hvor mange forskellige trekanter opfylder disse betingelser?",
      bodyDa:
        "Vi konstruerer AB=8 cm og en stråle fra A ved 30°. Punkt C skal ligge på denne stråle (så vinkel A bliver 30°) OG være 5 cm fra B (så BC=5).\n\n" +
        "Vi tegner derfor en cirkel med centrum B og radius 5. Denne cirkel kan skære strålen fra A i NUL, ÉT eller TO punkter, afhængigt af radius sammenlignet med den vinkelrette afstand h fra B til strålen.\n\n" +
        "Beregn h: h=AB·sin(A)=8·sin(30°)=8·0,5=4 cm.\n\n" +
        "Her er radius (BC=5) STØRRE end h (4), men MINDRE end AB (8) — cirklen skærer derfor strålen i TO punkter, kalder C1 (nærmest A) og C2 (fjernest). Begge giver en gyldig trekant, der opfylder AB=8, vinkel A=30°, BC=5 — men de har forskellig AC. Der findes altså 2 forskellige trekanter.\n\n" +
        "Ændrer vi radius til 4 (præcis lig med h), rører cirklen strålen i netop ét punkt — der er kun 1 trekant, og den har en ret vinkel ved C. Er radius mindre end 4 (fx 3), når cirklen slet ikke strålen — 0 trekanter. Er radius mindst 8 (lig med eller større end AB), ligger kun ét af de to skæringspunkter i den rigtige retning fra A — 1 trekant.",
    },
    reasoningCheck: {
      promptDa: "AB=8 cm, vinkel A=30°, og BC=3 cm. Den vinkelrette afstand h fra B til strålen er 8·sin(30°)=4 cm. Hvor mange trekanter opfylder disse betingelser?",
      options: [
        { id: "zero-bc-less-than-h", textDa: "0 — BC=3 cm er MINDRE end h=4 cm, så cirklen med centrum B og radius 3 når slet ikke hen til strålen fra A", isCorrect: true },
        { id: "two-ambiguous", textDa: "2 — SSV giver altid to trekanter, medmindre vinklen er præcis 90°", isCorrect: false },
        { id: "one-always", textDa: "1 — der findes altid mindst én gyldig trekant, uanset de konkrete tal", isCorrect: false },
      ],
      explanationDa:
        "Den vinkelrette afstand h=4 cm er den KORTESTE mulige afstand fra B til strålen fra A. Er den kendte side BC (her 3 cm) kortere end denne mindsteafstand, kan en cirkel med centrum B og radius BC slet ikke nå frem til strålen — cirklen og strålen har intet fælles punkt. Der findes derfor ingen trekant, der opfylder betingelserne, uanset hvor langt man forlænger strålen. SSV giver IKKE altid to trekanter — antallet (0, 1 eller 2) afhænger netop af, hvordan BC forholder sig til h og til AB.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-18-08",
    familyId: "triangle-construction.right-triangle-remaining-parts.v1",
    generatorVersion: "triangle-construction-right-triangle-remaining-parts-v1",
    workedExample: {
      problemDa: "En trekant er konstrueret med AB=6, AC=8, og vinklen ved A er 90°. Bestem den ukendte side BC og de to ukendte vinkler B og C, uden at ændre konstruktionen.",
      bodyDa:
        "AB og AC er kateterne (de to sider ved den rette vinkel), og BC er hypotenusen. Vi finder BC med Pythagoras: BC=√(AB²+AC²)=√(36+64)=√100=10. Vi kontrollerer, at dette er et eksakt resultat (100 er et kvadrattal), ikke en afrunding.\n\n" +
        "For vinkel B bruger vi invers tangens: set fra B er AC (8) den modstående katete og AB (6) den hosliggende. Vinkel B=tan⁻¹(8/6)≈53,13°.\n\n" +
        "For vinkel C: set fra C er AB (6) den modstående katete og AC (8) den hosliggende. Vinkel C=tan⁻¹(6/8)≈36,87°.\n\n" +
        "Kontrol: de to spidse vinkler B og C skal tilsammen give 90° (fordi den tredje vinkel, A, allerede er 90°, og alle tre skal give 180°). 53,13+36,87=90,00 — det stemmer.\n\n" +
        "Vigtigt: hvis vi måler en vinkel med et geometriprogram, skal vi sikre, at vi klikker punkterne i den rækkefølge, der viser den INDVENDIGE trekantsvinkel, ikke en ydre eller orienteret vinkel.",
    },
    reasoningCheck: {
      promptDa: "En trekant er konstrueret med ret vinkel ved A, AB=6 og AC=8. En elev måler vinkel B til cirka 53,13° med et geometriprogram, men opgaven beder om svaret med én decimal. Skal eleven justere selve konstruktionen, så målingen bliver et 'pænere' tal?",
      options: [
        {
          id: "no-round-the-answer-not-construction",
          textDa: "Nej — man afrunder RESULTATET til den ønskede præcision (53,1°), men ændrer aldrig selve konstruktionen for at få et pænere afrundet tal. Konstruktionens egne mål (AB=6, AC=8, ret vinkel ved A) skal bevares præcis som opgaven krævede",
          isCorrect: true,
        },
        { id: "yes-adjust-for-nice-number", textDa: "Ja, man justerer konstruktionen lidt, så den målte vinkel bliver et helt tal", isCorrect: false },
        { id: "no-measurement-is-wrong", textDa: "Nej, fordi en måling på 53,13° i sig selv er forkert og bør gentages", isCorrect: false },
      ],
      explanationDa:
        "En konstruktion bygger på de OPRINDELIGT givne mål (her AB=6, AC=8, ret vinkel ved A) — de skal bevares nøjagtigt, uanset hvilke tal en efterfølgende måling giver. Afrunding sker udelukkende på RESULTATET af målingen (53,13° afrundes til 53,1°, hvis opgaven beder om én decimal), aldrig ved at pille ved selve konstruktionens egne, givne betingelser for at opnå et 'pænere' tal. At gøre det ville betyde, at konstruktionen ikke længere opfylder opgavens oprindelige krav.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-18-09",
    familyId: "triangle-construction.measure-area-height-median.v1",
    generatorVersion: "triangle-construction-measure-area-height-median-v1",
    workedExample: {
      problemDa: "En trekant ABC har A=(0,0), B=(8,0), og C=(3,4) (koordinater i cm). Find højden fra C, trekantens areal, og medianen fra C.",
      bodyDa:
        "Siden AB ligger langs x-aksen. Højden fra C er den vinkelrette afstand fra C til AB — da AB er vandret, er denne afstand netop den numeriske værdi af C's y-koordinat: højden=4 cm.\n\n" +
        "Arealet er T=½·grundlinje·højde=½·8·4=16 cm².\n\n" +
        "For medianen fra C finder vi først midtpunktet M af AB: M=((0+8)/2, 0)=(4,0). Fra C=(3,4) til M=(4,0) er der 1 cm vandret (|3−4|) og 4 cm lodret. Medianen CM=√(1²+4²)=√17≈4,12 cm.\n\n" +
        "Bemærk, at medianen (≈4,12) er lidt LÆNGERE end højden (4) — det er fordi C's x-koordinat (3) ikke er præcis midt mellem A og B's x-koordinater (midtpunktet har x=4), så medianen går både vandret og lodret, mens højden kun går lodret.\n\n" +
        "Flytter vi C til (4,5) — lodret præcis over midtpunktet M — falder højde og median sammen: begge bliver 5. Arealet bliver da ½·8·5=20 cm².",
    },
    reasoningCheck: {
      promptDa: "En trekant har A=(0,0), B=(8,0), og C=(3,4). En elev siger, at højden og medianen fra C må være den samme linje, fordi de begge går 'fra C ned til AB'. Er det korrekt her?",
      options: [
        {
          id: "no-different-unless-apex-above-midpoint",
          textDa: "Nej — højden er den VINKELRETTE linje fra C til AB (her lodret, længde 4), mens medianen går til AB's MIDTPUNKT (4,0), ikke nødvendigvis vinkelret. De er kun samme linje, hvis C ligger lodret over midtpunktet — her ligger C=(3,4), og midtpunktet er (4,0), så de to linjer er forskellige (medianen≈4,12)",
          isCorrect: true,
        },
        { id: "yes-always-same", textDa: "Ja, højden og medianen fra et hjørne er altid den samme linje i enhver trekant", isCorrect: false },
        { id: "no-height-always-longer", textDa: "Nej, men kun fordi højden altid er længere end medianen", isCorrect: false },
      ],
      explanationDa:
        "Højden fra et hjørne er defineret som den VINKELRETTE afstand til den modstående side, mens medianen forbinder hjørnet med sidens MIDTPUNKT — det er to forskellige geometriske krav, der kun tilfældigvis falder sammen, når hjørnet ligger lodret over midtpunktet (en ligebenet trekant med den modstående side som grundlinje). Her ligger C=(3,4), mens AB's midtpunkt er (4,0) — C ligger IKKE lodret over midtpunktet, så højden (4 cm, lodret ned) og medianen (≈4,12 cm, til (4,0)) er to forskellige linjestykker. Hverken højde eller median er systematisk den længste — det afhænger af den konkrete trekant.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-18-10",
    familyId: "triangle-construction.composite-quadrilateral-area.v1",
    generatorVersion: "triangle-construction-composite-quadrilateral-area-v1",
    workedExample: {
      problemDa: "En firkantet grund ABCD har AB=6 m, BC=8 m, CD=26 m, DA=24 m, og diagonalen AC=10 m. Find grundens samlede areal.",
      bodyDa:
        "Diagonalen AC deler firkanten i to trekanter: ABC (sider 6, 8, 10) og ACD (sider 10, 24, 26). Vi kender alle tre sidelængder i hver trekant — det er SSS-metoden fra tidligere i dette kapitel, nu brugt to gange.\n\n" +
        "Trekant ABC: 6²+8²=36+64=100=10² — trekanten er retvinklet, med den rette vinkel over for den længste side (10). Arealet er derfor ½·6·8=24 m² (de to korteste sider er kateterne).\n\n" +
        "Trekant ACD: 10²+24²=100+576=676=26² — også retvinklet, ret vinkel over for den længste side (26). Arealet er ½·10·24=120 m².\n\n" +
        "Grundens samlede areal er summen: 24+120=144 m². Vi lægger de to arealer sammen, fordi de to trekanter tilsammen dækker hele firkanten uden at overlappe.\n\n" +
        "Vigtigt: når vi konstruerer de to trekanter, skal vi vælge det skæringspunkt for hver trekant, der passer med figurens virkelige form (B og D skal ligge på HVER sin side af diagonalen AC, ikke samme side) — ellers får vi en anden figur, end opgaven beskriver.",
    },
    reasoningCheck: {
      promptDa: "En grund ABCD deles af diagonalen AC i to trekanter, ABC og ACD. En elev konstruerer begge trekanter, men vælger punkterne B og D på SAMME side af diagonalen AC. Hvad går der galt?",
      options: [
        {
          id: "wrong-figure-not-matching-quadrilateral",
          textDa: "Figuren bliver ikke den firkant, opgaven beskriver — B og D skal ligge på HVER sin side af diagonalen AC, for at ABCD danner en sammenhængende firkant uden overlap. Ligger de på samme side, overlapper de to trekanter i stedet for at dække grunden",
          isCorrect: true,
        },
        { id: "no-area-same-either-way", textDa: "Intet går galt — arealet bliver det samme, uanset hvilken side B og D placeres på", isCorrect: false },
        { id: "sides-change", textDa: "Sidelængderne AB, BC, CD og DA bliver forkerte, hvis B og D er på samme side", isCorrect: false },
      ],
      explanationDa:
        "Sidelængderne (AB, BC, CD, DA) forbliver faktisk de samme, uanset hvilket af de to skæringspunkter man vælger for hver trekant — det er netop derfor, man skal bruge figurens egen beskrivelse (en skitse) til at afgøre det rigtige valg. Men placeres B og D på SAMME side af diagonalen AC, overlapper de to trekanter hinanden i stedet for at ligge side om side og tilsammen udgøre firkanten ABCD — resultatet er en helt anden figur end den, opgaven beskriver, selvom de enkelte trekanters sidelængder og arealer stadig er korrekte hver for sig. Det samlede areal 24+120=144 m² gælder kun for den rigtige, ikke-overlappende sammensætning.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-18-11",
    familyId: "triangle-construction.svs-find-third-side.v1",
    generatorVersion: "triangle-construction-svs-find-third-side-v1",
    workedExample: {
      problemDa: "Konstruér en trekant med AB=7 cm, AC=6 cm, og vinkel A (mellem AB og AC)=50°. Bestem BC, og dokumentér løsningen, så en anden person kan følge den.",
      bodyDa:
        "En god besvarelse viser BÅDE de givne mål, hvert konstruktionstrin med sin begrundelse, og det endelige resultat — hverken et bart tal eller et billede uden navne og mål dokumenterer alene, hvordan resultatet er fundet.\n\n" +
        "Trin 1: Konstruér linjestykket AB med længden 7 cm. (Dette er grundlinjen.)\n\n" +
        "Trin 2: Konstruér en vinkel på 50° ved A, med AB som det ene vinkelben — det giver en stråle fra A, der danner den mellemliggende vinkel. (Den mellemliggende vinkel er den, der ligger mellem de to kendte sider AB og AC.)\n\n" +
        "Trin 3: Konstruér en cirkel med centrum A og radius 6. (Alle punkter på denne cirkel ligger 6 cm fra A — det er netop kravet til AC.) Vælg skæringspunktet mellem strålen og cirklen som C, og forbind C med B.\n\n" +
        "Måling: BC måles til cirka 5,57 cm på den konstruerede figur.\n\n" +
        "Kontrol og konklusion: vi kontrollerer, at AB=7, AC=6, og at den indvendige vinkel ved A er 50° — det viser, at konstruktionen rent faktisk opfylder opgavens betingelser, og ikke bare er en tilfældig måling. Konklusionen skrives tydeligt: 'BC er målt til cirka 5,57 cm på den konstruerede trekant.'",
    },
    reasoningCheck: {
      promptDa: "En elev afleverer kun tallet '5,57 cm' som svar på en konstruktionsopgave, uden figur eller forklaring. Dokumenterer dette løsningen tilstrækkeligt?",
      options: [
        {
          id: "no-needs-figure-and-explanation",
          textDa: "Nej — en fuldstændig besvarelse skal vise BÅDE de givne mål, de geometriske konstruktionstrin (med begrundelse for hvert værktøj, der bruges) og det målte resultat. Et bart tal viser ikke, HVORDAN trekanten blev konstrueret eller at betingelserne faktisk er opfyldt",
          isCorrect: true,
        },
        { id: "yes-correct-number-is-enough", textDa: "Ja, så længe tallet er korrekt, er selve besvarelsen tilstrækkelig", isCorrect: false },
        { id: "no-needs-only-picture", textDa: "Nej, men et billede af den konstruerede trekant alene (uden tal eller forklaring) ville være nok", isCorrect: false },
      ],
      explanationDa:
        "En konstruktionsopgave dokumenteres ved kombinationen af forklaring, figur OG resultat — ikke af nogen af delene alene. Et bart tal (uden figur) viser ikke, hvilken metode der blev brugt, eller at konstruktionens betingelser (her AB=7, AC=6, vinkel A=50°) faktisk er opfyldt. Omvendt ville et billede uden navne og mål heller ikke gøre fremgangsmåden tydelig for en læser. Den fulde dokumentation navngiver punkterne, viser hvert konstruktionstrin med dets begrundelse (hvorfor en cirkel, hvorfor netop den vinkel), og afslutter med en tydelig, korrekt afrundet konklusion.",
    },
  },
];

runFreshLessonSeedBatch(FRESH_SEEDS);
