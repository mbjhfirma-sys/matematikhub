/**
 * "CONTINUED CURRICULUM DEVELOPMENT" directive — chapter 14 (Grundlæggende
 * geometri)'s own worked examples and reasoning checks, for the 12
 * lessons whose families were built and approved this session and which
 * were fresh "video-only" lessons (HF-MAT-C-14-02 through 14-05, 14-07
 * through 14-15, confirmed via each `FreshLessonSeed`'s own
 * `checkFreshLesson` guard at run time, never assumed). HF-MAT-C-14-06
 * is content-only (seeded separately via `seed-chapter14-06-manual.ts`).
 * HF-MAT-C-14-01 and HF-MAT-C-14-13 are NOT here — direct DB inspection
 * found both already carry the OLD legacy "Løst eksempel" +
 * "Selvstændig opgave 1-6" structured-task template (the same shape
 * `migrate-batch-g1.ts` through `g6.ts` already migrate), not a
 * video-only lesson — they go through the real `LessonFix`/
 * `runMigrationBatch` path instead, in `migrate-chapter14-geometry.ts`,
 * which converts the existing worked example and deletes the now-
 * redundant static practice blocks rather than inserting a second,
 * duplicate worked example.
 *
 * Every worked-example number below is copied directly from that
 * lesson's own `workedExamples` field in its lesson-context file
 * (src/lib/exercise-generation/lesson-contexts/hf-mat-c-14-*.ts), which
 * in turn is extracted from that lesson's real manuscript.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter14-lessons.ts [--dry-run]
 */
import { runFreshLessonSeedBatch, type FreshLessonSeed } from "./migration-engine";

const FRESH_SEEDS: FreshLessonSeed[] = [
  {
    catalogueCode: "HF-MAT-C-14-02",
    familyId: "angle-basics.classify.v1",
    generatorVersion: "angle-basics-classify-v1",
    workedExample: {
      problemDa: "Tre vinkler måler 25°, 90° og 155°. Klassificer hver af dem som spids, ret eller stump.",
      bodyDa:
        "25° er mindre end 90° — det er derfor en SPIDS vinkel.\n\n" +
        "90° er netop 90° — det er en RET vinkel, markeret med en lille firkant mellem benene.\n\n" +
        "155° ligger mellem 90° og 180° — det er derfor en STUMP vinkel.\n\n" +
        "Vinklens størrelse afhænger kun af, hvor meget benene er drejet i forhold til hinanden — IKKE af, hvor lange benene er tegnet på papiret. Gør man benene dobbelt så lange uden at dreje dem, er vinklen stadig den samme.",
    },
    reasoningCheck: {
      promptDa: "En vinkel tegnes med korte ben på 2 cm. Hvis man tegner den samme vinkel om med dobbelt så lange ben (4 cm), uden at dreje benene, bliver vinklen så større?",
      options: [
        { id: "no-same-angle", textDa: "Nej — vinklen afhænger kun af retningerne på de to ben, ikke af hvor lange de er tegnet", isCorrect: true },
        { id: "yes-bigger", textDa: "Ja, længere ben giver en større åbning og dermed en større vinkel", isCorrect: false },
        { id: "depends", textDa: "Det afhænger af, om vinklen i forvejen er spids eller stump", isCorrect: false },
      ],
      explanationDa:
        "En vinkel er åbningen mellem to bens RETNINGER, ikke en afstand. Gør man begge ben dobbelt så lange uden at dreje dem, peger de stadig i præcis de samme retninger, og vinklen mellem dem er derfor helt uændret. Det, der ændrer en vinkel, er at DREJE et af benene — ikke at forlænge det.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-14-03",
    familyId: "triangle-basics.opposite-side-or-angle.v1",
    generatorVersion: "triangle-basics-opposite-side-or-angle-v1",
    workedExample: {
      problemDa: "I en trekant ABC er siden c=8 cm, siden b=5 cm, og vinkel A=60°. Tegn en skitse ud fra disse oplysninger, og forklar hvilken side der ligger over for hvilket hjørne.",
      bodyDa:
        "Side a ligger over for hjørne A — det er den ENESTE side, der ikke rører A, altså linjestykket BC. Side b (=AC) ligger over for B, og side c (=AB) ligger over for C.\n\n" +
        "Skitsen tegnes så: først AB=c=8 cm. Ved A lægges en vinkel på cirka 60°. Langs det nye vinkelben afsættes C, så AC=b=5 cm. Til sidst forbindes C og B, hvilket giver siden a — den er endnu ikke beregnet, og det behøves heller ikke for selve skitsen.\n\n" +
        "Vinkel A ligger netop MELLEM siderne b og c — det er nyttigt at kunne se, når man senere skal vælge en geometrisk løsningsmetode.\n\n" +
        "Drejes hele trekanten på skærmen, ændrer det intet ved notationen: side a ligger STADIG over for A, uanset om trekanten vises øverst, nederst eller på skrå.",
    },
    reasoningCheck: {
      promptDa: "En trekant ABC drejes 90° på skærmen. Side a lå før over for hjørne A. Ligger den stadig over for A efter drejningen?",
      options: [
        { id: "yes-notation-fixed", textDa: "Ja — notationen afhænger kun af, hvilket hjørne siden ikke rører, ikke af hvordan figuren er placeret eller drejet på tegningen", isCorrect: true },
        { id: "no-now-different", textDa: "Nej, efter drejningen ligger en anden side over for A", isCorrect: false },
        { id: "cannot-tell", textDa: "Det kan man ikke vide uden at måle vinklerne igen", isCorrect: false },
      ],
      explanationDa:
        "Hvilken side der ligger 'over for' et hjørne, er en egenskab ved selve trekantens STRUKTUR (hvilke to hjørner en side forbinder) — ikke ved, hvordan trekanten er placeret eller orienteret på en tegning. Side a er og bliver linjestykket BC, og BC rører aldrig A, uanset hvordan hele figuren drejes eller flyttes.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-14-04",
    familyId: "triangle-types.classify.v1",
    generatorVersion: "triangle-types-classify-v1",
    workedExample: {
      problemDa: "En trekant har vinklerne 100°, 40° og 40°. Hvordan klassificeres den efter både vinkler og sidelængder?",
      bodyDa:
        "Efter VINKLER: 100° er større end 90°, altså en stump vinkel — trekanten er derfor STUMPVINKLET. (Til sammenligning: 90°,60°,30° er retvinklet, fordi én vinkel er netop 90°; 50°,60°,70° er spidsvinklet, fordi alle tre er under 90°.)\n\n" +
        "Efter SIDELÆNGDER: de to vinkler på 40° er lige store, og vinklerne over for lige lange sider er selv lige store — så to af siderne må være lige lange. Trekanten er derfor også LIGEBENET. (Til sammenligning: sider 5,5,6 cm er ligebenet; sider 4,4,4 cm er ligesidet, og giver automatisk tre vinkler på 60° hver, fordi 180°÷3=60°.)\n\n" +
        "Betegnelserne kan altså KOMBINERES: denne trekant er både stumpvinklet OG ligebenet på samme tid — de to klassifikationer (efter vinkler, efter sider) er uafhængige af hinanden.",
    },
    reasoningCheck: {
      promptDa: "En trekant har vinklerne 45°, 45° og 90°. Kan den samtidig være retvinklet OG ligebenet?",
      options: [
        {
          id: "yes-both",
          textDa: "Ja — den har én vinkel på 90° (retvinklet) OG to lige store vinkler på 45° (hvis sider over for dem derfor også er lige lange, altså ligebenet). Vinkel- og side-klassifikationen er uafhængige",
          isCorrect: true,
        },
        { id: "no-mutually-exclusive", textDa: "Nej, en trekant kan ikke både være retvinklet og ligebenet samtidig", isCorrect: false },
        { id: "only-one-label", textDa: "Nej, man skal vælge den vigtigste af de to betegnelser", isCorrect: false },
      ],
      explanationDa:
        "Vinkel-klassifikationen (spids/ret/stump) og side-klassifikationen (ligesidet/ligebenet) beskriver to FORSKELLIGE, uafhængige egenskaber ved samme trekant, og betegnelserne kan derfor kombineres frit. En trekant med vinklerne 45°,45°,90° er et konkret eksempel: den har netop én ret vinkel (retvinklet) OG to lige store vinkler, som hører til to lige lange sider (ligebenet) — begge beskrivelser er sande på samme tid.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-14-05",
    familyId: "triangle-basics.angle-sum.v1",
    generatorVersion: "triangle-basics-angle-sum-v1",
    workedExample: {
      problemDa: "En trekant har vinkel A=65° og vinkel B=45°. Find vinkel C. Undersøg også, om en trekant med vinklerne 100° og 90° er mulig.",
      bodyDa:
        "De tre indvendige vinkler i en trekant giver altid 180° tilsammen: A+B+C=180°.\n\n" +
        "65°+45°=110°. Derfor er C=180°−110°=70°. Kontrol: 65+45+70=180 ✓ — og da alle tre vinkler er under 90°, er trekanten spidsvinklet.\n\n" +
        "Men hvis to opgivne vinkler allerede er 100° og 90°, giver de tilsammen 190° — mere end 180°. Der er derfor IKKE plads til en positiv tredje vinkel, og en almindelig (plan) trekant med disse mål kan slet ikke konstrueres.\n\n" +
        "I en retvinklet trekant (hvor en af vinklerne altid er 90°) giver de to andre, spidse vinkler derfor altid 90° tilsammen — fx er 90°+32°=122°, så den sidste vinkel er 180°−122°=58°.",
    },
    reasoningCheck: {
      promptDa: "En elev påstår, at en trekant kan have vinklerne 100°, 90° og 20°. Er det muligt?",
      options: [
        { id: "no-sum-exceeds-180", textDa: "Nej — 100°+90°+20°=210°, hvilket er mere end 180°. En trekants tre vinkler skal give NETOP 180° tilsammen, aldrig mere", isCorrect: true },
        { id: "yes-possible", textDa: "Ja, så længe alle tre tal er positive og mindre end 180°, kan de altid udgøre en trekant", isCorrect: false },
        { id: "only-right-triangle", textDa: "Ja, men kun fordi en af vinklerne (90°) gør den retvinklet", isCorrect: false },
      ],
      explanationDa:
        "Vinkelsumreglen (A+B+C=180°) er ikke blot en nyttig beregningsregel — den er en BETINGELSE, enhver rigtig trekant skal opfylde. 100+90+20=210, hvilket overstiger 180° med 30°, så disse tre vinkler kan aldrig tilsammen udgøre en almindelig, plan trekant, uanset hvordan man forsøger at tegne den.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-14-07",
    familyId: "triangle-basics.perimeter.v1",
    generatorVersion: "triangle-basics-perimeter-v1",
    workedExample: {
      problemDa: "Et blomsterbed formet som en trekant har siderne 5, 4 og 6 meter. Hvor mange meter kant skal der bruges hele vejen rundt? Find også den tredje side, hvis omkredsen i stedet er 24 cm og to af siderne er 7 og 9 cm.",
      bodyDa:
        "Omkredsen O er summen af alle tre sidelængder: O=a+b+c=5+4+6=15 meter.\n\n" +
        "Bemærk måleenheden: svaret er 15 METER, ikke 15 kvadratmeter — vi har målt en LÆNGDE langs kanten, ikke en flades størrelse. To trekanter kan godt have samme omkreds uden at have samme areal.\n\n" +
        "Når omkredsen i stedet er kendt (O=24 cm) sammen med to sider (7 cm og 9 cm), finder vi den tredje ved at regne baglæns: 7+9+c=24, så 16+c=24, og c=24−16=8 cm. Kontrol: 7+9+8=24 ✓.\n\n" +
        "Alle tre sider skal stå i SAMME måleenhed, før de lægges sammen — en side angivet i cm skal først omregnes, hvis de andre står i meter.",
    },
    reasoningCheck: {
      promptDa: "En trekant har omkredsen 20 cm. To af siderne er 6 cm og 7 cm. Hvordan finder man den tredje side?",
      options: [
        { id: "subtract-known-from-total", textDa: "Træk de to kendte sider fra omkredsen: 20−(6+7)=20−13=7 cm", isCorrect: true },
        { id: "add-all-given", textDa: "Læg de to kendte sider og omkredsen sammen: 6+7+20=33 cm", isCorrect: false },
        { id: "divide-by-three", textDa: "Del omkredsen med 3: 20÷3≈6,7 cm", isCorrect: false },
      ],
      explanationDa:
        "Formlen O=a+b+c betyder, at summen af ALLE tre sider giver omkredsen. Når omkredsen og to af siderne allerede er kendt, isoleres den tredje side ved at trække de to kendte sider fra den samlede omkreds — her 20−6−7=7 cm. At dele omkredsen med 3 ville kun give det rigtige svar, hvis alle tre sider i forvejen var lige lange (en ligesidet trekant), hvilket ikke er opgivet her.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-14-08",
    familyId: "triangle-basics.area-and-height.v1",
    generatorVersion: "triangle-basics-area-and-height-v1",
    workedExample: {
      problemDa: "En trekant har grundlinjen g=8 cm og den tilhørende (vinkelrette) højde h=5 cm. Find trekantens areal. Undersøg også en stumpvinklet trekant med g=6 cm, hvor højden (4 cm) falder uden for trekanten.",
      bodyDa:
        "Arealformlen er T=½·g·h. To kopier af samme trekant kan sættes sammen til et parallelogram med samme grundlinje og højde — parallelogrammets areal er g·h, og trekanten udgør netop halvdelen af det.\n\n" +
        "Med g=8 cm og h=5 cm: T=½·8·5=20 cm².\n\n" +
        "I en stumpvinklet trekant kan højden falde UDEN FOR selve trekanten. Så forlænger man grundlinjen med en stiplet linje og finder den vinkelrette afstand ned til forlængelsen — formlen gælder stadig uændret: med g=6 cm og h=4 cm (selvom den ligger udenfor) er T=½·6·4=12 cm².\n\n" +
        "En typisk fejl er at bruge en SKRÅ sidelængde som højde — højden skal altid stå vinkelret (90°) på den valgte grundlinje, markeret med en lille firkant.",
    },
    reasoningCheck: {
      promptDa: "En stumpvinklet trekant har en grundlinje på 6 cm. Den tilhørende højde kan ikke tegnes direkte ned til selve grundlinjen, men kun til dens forlængelse, og måler 4 cm. Gælder arealformlen T=½·g·h stadig?",
      options: [
        {
          id: "yes-formula-still-holds",
          textDa: "Ja — formlen gælder uændret, selv når højden falder uden for trekanten på grundlinjens forlængelse: T=½·6·4=12 cm²",
          isCorrect: true,
        },
        { id: "no-need-different-formula", textDa: "Nej, en stumpvinklet trekant kræver en helt anden arealformel", isCorrect: false },
        { id: "no-area-undefined", textDa: "Nej, arealet kan ikke beregnes, når højden ligger uden for trekanten", isCorrect: false },
      ],
      explanationDa:
        "Arealformlen T=½·g·h bygger på, at to kopier af trekanten altid kan sættes sammen til et parallelogram med samme grundlinje og højde — det argument afhænger ikke af, om trekanten er spids-, ret- eller stumpvinklet. Når højden falder uden for trekanten, forlænger man blot grundlinjens linje og finder den vinkelrette afstand derned; den målte højde (her 4 cm) indsættes i formlen helt som normalt.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-14-09",
    familyId: "triangle-basics.area-and-height.v1",
    generatorVersion: "triangle-basics-area-and-height-v1",
    workedExample: {
      problemDa: "I en trekant ABC er siden BC (=side a) 8 cm, og højden fra A til denne side, hₐ, er 3 cm. Er en skrå linje fra A til B automatisk en højde? Og hvad er trekantens areal?",
      bodyDa:
        "En højde fra et hjørne går VINKELRET (90°) ned til den rette linje, der indeholder den modstående side — en skrå linje fra A til B er IKKE automatisk en højde, kun hvis den rammer i netop 90°.\n\n" +
        "Højden fra A til side a kaldes hₐ (indekset viser, hvilken side den hører til). Skæringspunktet med grundlinjen (eller dens forlængelse) kaldes højdefoden.\n\n" +
        "Med a=BC=8 cm og hₐ=3 cm: T=½·8·3=12 cm².\n\n" +
        "Flyttes hjørnet A, så højdefoden ender uden for selve linjestykket BC, er højden ikke forsvundet — man forlænger blot BC og finder skæringen dér. Er hₐ stadig 3 cm, er arealet stadig 12 cm². En trekant har tre højder i alt, én for hvert valg af grundlinje, og de er normalt forskellige fra hinanden.",
    },
    reasoningCheck: {
      promptDa: "I en trekant ABC tegnes en linje fra hjørne A ned til et punkt på siden BC, men linjen danner en vinkel på 70° med BC, ikke 90°. Er denne linje trekantens højde fra A?",
      options: [
        { id: "no-not-perpendicular", textDa: "Nej — en højde SKAL stå vinkelret (90°) på grundlinjen (eller dens forlængelse); en linje på 70° opfylder ikke det krav, uanset at den går fra hjørnet til siden", isCorrect: true },
        { id: "yes-any-line-from-vertex", textDa: "Ja, enhver linje fra et hjørne ned til den modstående side er en højde", isCorrect: false },
        { id: "depends-on-length", textDa: "Det afgøres af, hvor lang linjen er, ikke af vinklen", isCorrect: false },
      ],
      explanationDa:
        "Definitionen af en højde har to krav: den skal starte i et hjørne, OG den skal møde den modstående sides rette linje i netop 90°. En linje fra A til et punkt på BC, der danner 70°, opfylder kun det første krav — den er derfor ikke en højde, blot en skrå hjælpelinje. Kun en vinkel på netop 90° kvalificerer.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-14-10",
    familyId: "triangle-basics.median-length.v1",
    generatorVersion: "triangle-basics-median-length-v1",
    workedExample: {
      problemDa: "En trekant ABC har B=(0,0), C=(10,0) og A=(2,4) (koordinater i cm). Find medianen fra A til siden BC.",
      bodyDa:
        "En median går fra et hjørne til MIDTPUNKTET på den modstående side — det er forskellen fra højden, som i stedet skal stå vinkelret på siden; medianen behøver ikke stå vinkelret.\n\n" +
        "Midtpunktet M af BC: da B=(0,0) og C=(10,0), er M=(5,0) — halvdelen af 10 er 5.\n\n" +
        "Fra A=(2,4) til M=(5,0) er der 3 cm vandret (5−2) og 4 cm lodret (4−0). Pythagoras giver medianens længde: AM=√(3²+4²)=√(9+16)=√25=5 cm.\n\n" +
        "Flyttes A, B eller C i et dynamisk geometriprogram, følger midtpunktet og medianens længde automatisk med — men medianen rammer stadig ALTID midtpunktet, aldrig et andet punkt på siden.",
    },
    reasoningCheck: {
      promptDa: "En median fra hjørne A og en højde fra hjørne A er tegnet i samme trekant. Rammer de nødvendigvis det samme punkt på den modstående side?",
      options: [
        {
          id: "no-different-targets",
          textDa: "Nej — medianen rammer altid sidens MIDTPUNKT, uanset vinkel, mens højden rammer i en VINKELRET (90°), uanset om det er midtpunktet. De to krav er forskellige og giver generelt forskellige punkter",
          isCorrect: true,
        },
        { id: "yes-always-same", textDa: "Ja, medianen og højden fra samme hjørne er altid identiske", isCorrect: false },
        { id: "only-in-right-triangles", textDa: "De er kun forskellige i retvinklede trekanter", isCorrect: false },
      ],
      explanationDa:
        "En median er defineret ved WHERE den rammer (sidens midtpunkt), mens en højde er defineret ved HVILKEN VINKEL den danner (90°) med siden. Disse to krav er uafhængige af hinanden, så medianen og højden fra samme hjørne rammer generelt FORSKELLIGE punkter på den modstående side. De falder kun sammen i særlige tilfælde, fx fra toppunktet i en ligebenet trekant.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-14-11",
    familyId: "triangle-basics.angle-bisector.v1",
    generatorVersion: "triangle-basics-angle-bisector-v1",
    workedExample: {
      problemDa: "I en trekant ABC er vinklen ved A 80°. En vinkelhalveringslinje tegnes gennem A. Hvor store er de to delvinkler? Prøv også med en vinkel på 115°.",
      bodyDa:
        "En vinkelhalveringslinje går gennem vinklens toppunkt og deler åbningen i to PRÆCIS lige store vinkler.\n\n" +
        "Halvdelen af 80° er 80÷2=40°. De to delvinkler bliver derfor begge 40°, og tilsammen giver de 40+40=80° igen.\n\n" +
        "Med en vinkel på 115° bliver hver delvinkel 115÷2=57,5°.\n\n" +
        "Vinkelhalveringslinjen kan konstrueres med passer og lineal (to buer fra vinklens ben, derefter to buer med samme passeråbning, der skærer hinanden inde i vinklen) — men den er IKKE nødvendigvis en median: den halverer vinklen, men deler ikke automatisk den modstående side i to lige lange stykker, og den står heller ikke nødvendigvis vinkelret på siden, som højden gør.",
    },
    reasoningCheck: {
      promptDa: "En vinkelhalveringslinje deler vinkel A i trekant ABC. Deler den dermed automatisk også den modstående side BC i to lige lange stykker?",
      options: [
        {
          id: "no-not-automatically",
          textDa: "Ikke automatisk — en vinkelhalveringslinje garanterer kun, at vinklen selv deles i to lige store dele; om den også deler siden i to lige lange stykker, afhænger af trekantens øvrige mål",
          isCorrect: true,
        },
        { id: "yes-always-bisects-side", textDa: "Ja, det er netop definitionen på en vinkelhalveringslinje", isCorrect: false },
        { id: "only-if-right-angle", textDa: "Kun hvis vinkel A i forvejen er en ret vinkel", isCorrect: false },
      ],
      explanationDa:
        "Definitionen af en vinkelhalveringslinje handler udelukkende om VINKLEN: den deler åbningen i to lige store dele. Den siger intet om, hvor linjen rammer den modstående side — det er medianens definition (ramme midtpunktet), ikke vinkelhalveringslinjens. I en vilkårlig trekant deler vinkelhalveringslinjen normalt IKKE siden i to lige store stykker.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-14-12",
    familyId: "triangle-basics.perpendicular-bisector-distance.v1",
    generatorVersion: "triangle-basics-perpendicular-bisector-distance-v1",
    workedExample: {
      problemDa: "Linjestykket AB er 8 cm langt. Et punkt P ligger på midtnormalen til AB, 3 cm fra midtpunktet M. Find afstanden fra P til A og til B.",
      bodyDa:
        "Midtnormalen til AB går vinkelret gennem AB's midtpunkt M — her er AM=MB=4 cm (halvdelen af 8 cm).\n\n" +
        "P, M og A danner en retvinklet trekant AMP med kateterne 4 cm (AM) og 3 cm (MP). Pythagoras: PA=√(4²+3²)=√(16+9)=√25=5 cm.\n\n" +
        "Trekant BMP har PRÆCIS de samme to katetelængder (BM=4 cm er samme som AM, og MP=3 cm er fælles for begge trekanter) — derfor er PB også 5 cm.\n\n" +
        "Flyttes P længere op eller ned langs midtnormalen, ændrer afstanden til M sig, men PA og PB bliver stadig ens — det gælder for ETHVERT punkt på midtnormalen, ikke kun dette ene.",
    },
    reasoningCheck: {
      promptDa: "Et punkt Q ligger på midtnormalen til linjestykket CD, men meget tættere på D-enden af figuren end på C-enden. Er afstanden fra Q til C stadig lig med afstanden fra Q til D?",
      options: [
        {
          id: "yes-equidistant-property",
          textDa: "Ja — midtnormalens definerende egenskab er, at ETHVERT punkt på den har samme afstand til begge endepunkter, uanset hvor på linjen punktet ligger (også tæt på en af siderne visuelt)",
          isCorrect: true,
        },
        { id: "no-closer-to-d", textDa: "Nej, Q er tættere på D, så afstanden til D må være kortest", isCorrect: false },
        { id: "only-near-midpoint", textDa: "Kun hvis Q ligger tæt på selve midtpunktet M", isCorrect: false },
      ],
      explanationDa:
        "Midtnormalens egenskab (lige stor afstand til begge endepunkter) gælder for HVERT ENKELT punkt på hele linjen, ikke kun punkter tæt på midtpunktet. At Q visuelt ligger tættere på D-siden af den samlede figur betyder ikke, at Q selv er tættere på D end på C — Q's egen vandrette afstand til M og lodrette afstand langs midtnormalen er netop konstrueret, så PA=PB altid, for ethvert P på linjen.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-14-14",
    familyId: "quadrilateral-basics.area.v1",
    generatorVersion: "quadrilateral-basics-area-v1",
    workedExample: {
      problemDa: "Et parallelogram har grundlinjen 8 cm, en skrå side på 5 cm, og en vinkelret højde på 4 cm. Find arealet. Find også arealet af et trapez med parallelle sider 10 cm og 6 cm og højde 4 cm.",
      bodyDa:
        "Parallelogram: A=h·g=4·8=32 cm². Den SKRÅ side (5 cm) bruges IKKE i formlen — kun grundlinjen og den vinkelrette højde. Det kan ses ved at klippe en trekant af den ene ende og flytte den til den anden, hvilket giver et rektangel med samme grundlinje og højde, uden at ændre arealet.\n\n" +
        "Trapez: A=½·h·(a+b)=½·4·(10+6)=½·4·16=32 cm². To kopier af samme trapez, sat sammen langs en ikke-parallel side, danner et parallelogram med grundlinje (10+6)=16 cm — derfor er trapezets areal halvdelen af 16·4=64, altså 32 cm².\n\n" +
        "Ligger parallelogrammet og trapezet side om side uden at overlappe, er deres SAMLEDE areal simpelthen summen: 32+32=64 cm².",
    },
    reasoningCheck: {
      promptDa: "Et parallelogram har en grundlinje på 10 cm, en skrå side på 7 cm, og en vinkelret højde på 6 cm. Skal man bruge 10·7 eller 10·6 for at finde arealet?",
      options: [
        { id: "use-perpendicular-height", textDa: "10·6 — arealformlen A=h·g bruger grundlinjen gange den VINKELRETTE højde, aldrig en skrå sidelængde", isCorrect: true },
        { id: "use-slant-side", textDa: "10·7, fordi man ganger de to opgivne sidelængder sammen", isCorrect: false },
        { id: "average-both", textDa: "Gennemsnittet af 10·7 og 10·6", isCorrect: false },
      ],
      explanationDa:
        "Et parallelograms areal er grundlinje gange den VINKELRETTE højde (A=h·g) — ikke grundlinje gange en skrå sidelængde. Den skrå side på 7 cm er en ægte sidelængde på figuren, men den indgår ikke i arealformlen; kun højden (6 cm), som står i 90° på grundlinjen, gør. Svaret er derfor 10·6=60 cm², ikke 10·7=70 cm².",
    },
  },
  {
    catalogueCode: "HF-MAT-C-14-15",
    familyId: "solid-basics.volume-and-surface-area.v1",
    generatorVersion: "solid-basics-volume-and-surface-area-v1",
    workedExample: {
      problemDa: "En cylinder har radius r=3 cm og højde h=4 cm. Find rumfanget og den krumme overflade. Find også rumfanget af en kegle og en kugle.",
      bodyDa:
        "Cylinder, rumfang: V=π·r²·h=π·3²·4=9π·4=36π≈113,1 cm³. Krum overflade: man ruller den krumme side ud til et rektangel med siderne 'cirklens omkreds' (6π cm) og højden (4 cm): 2·π·r·h=2·π·3·4=24π≈75,4 cm².\n\n" +
        "Kegle med samme r=3 og h=4: rumfanget er NETOP en TREDJEDEL af cylinderens: V=⅓·π·r²·h=⅓·36π=12π≈37,7 cm³. Keglens sidelinje s hænger sammen med r og h via Pythagoras (her r=3,h=4 giver s=5, et 3-4-5-trippel); krum overflade=π·r·s=π·3·5=15π≈47,1 cm².\n\n" +
        "Kugle med radius r=2 cm: rumfang V=(4/3)·π·r³=(4/3)·π·8=32π/3≈33,5 cm³. Overflade=4·π·r²=4·π·4=16π≈50,3 cm².\n\n" +
        "Husk enhederne: rumfang i kubikenheder (cm³), overflade i kvadratenheder (cm²) — og hvis en opgave oplyser diameteren, skal den først halveres til radius, ligesom ved cirklen.",
    },
    reasoningCheck: {
      promptDa: "En kegle har samme radius og højde som en cylinder. Keglens rumfang er beregnet til at være en tredjedel af cylinderens. Betyder det, at keglens OVERFLADE også automatisk er en tredjedel af cylinderens?",
      options: [
        {
          id: "no-different-formulas",
          textDa: "Nej — rumfangs-forholdet (⅓) følger specifikt af rumfangsformlerne (V_kegle=⅓·π·r²·h mod V_cylinder=π·r²·h); overfladeformlerne er helt anderledes opbygget (keglens bruger sidelinjen s, ikke h), så der er intet generelt grund til, at samme forhold skulle gælde for overfladen",
          isCorrect: true,
        },
        { id: "yes-same-ratio", textDa: "Ja, når rumfanget er en tredjedel, må overfladen også være en tredjedel", isCorrect: false },
        { id: "surface-always-equal", textDa: "Nej, men kun fordi keglens overflade altid er større end cylinderens", isCorrect: false },
      ],
      explanationDa:
        "Rumfangs- og overfladeformlerne for en kegle og en cylinder er to UAFHÆNGIGE formler, bygget forskelligt: rumfanget sammenligner direkte (⅓ kommer fra selve rumfangsformlens opbygning), mens den krumme overflade for keglen afhænger af sidelinjen s (fundet via Pythagoras af r og h), ikke direkte af h som cylinderens gør. Der er derfor ingen generel grund til at forvente, at ét tals-forhold (⅓) automatisk gælder for en helt anden størrelse (overfladen) — hver formel skal beregnes for sig.",
    },
  },
];

runFreshLessonSeedBatch(FRESH_SEEDS);
