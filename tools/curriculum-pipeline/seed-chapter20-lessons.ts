/**
 * "CONTINUED CURRICULUM DEVELOPMENT" directive — chapter 20 (Grupperet
 * statistik)'s own worked examples and reasoning checks, for the 12
 * computational lessons whose families were built and approved this
 * session (HF-MAT-C-20-02 through 20-08, and 20-11 through 20-15;
 * HF-MAT-C-20-01/09/10/16 are content-only — seeded separately via
 * `seed-chapter20-manual.ts`).
 *
 * Every worked-example number below is copied directly from that
 * lesson's own manuscript (Mathhub_Complete_Curriculum_Package/
 * lessons/20.json), not invented.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter20-lessons.ts [--dry-run]
 */
import { runFreshLessonSeedBatch, type FreshLessonSeed } from "./migration-engine";

const FRESH_SEEDS: FreshLessonSeed[] = [
  {
    catalogueCode: "HF-MAT-C-20-02",
    familyId: "grouped-stats.interval-basics.v1",
    generatorVersion: "grouped-stats-interval-basics-v1",
    workedExample: {
      problemDa: "En tallinje har mærkerne 0, 10, 20 og 30, der danner intervallerne [0;10[, [10;20[ og [20;30[. Hvilket interval hører tallet 19,5 til? Og hvilket interval hører tallet 20 til?",
      bodyDa:
        "Notationen [0;10[ betyder venstrelukket, højreåbent: 0 ER med i intervallet, men 10 er IKKE med. Vi kan også skrive det som uligheden 0≤x<10.\n\n" +
        "Tallet 19,5 opfylder 10≤19,5<20, så det hører til intervallet [10;20[.\n\n" +
        "Tallet 20 opfylder IKKE 10≤20<20 (20 er ikke mindre end 20), men det opfylder 20≤20<30 — så 20 hører til det NÆSTE interval, [20;30[, ikke til [10;20[. Et tal må aldrig placeres i to intervaller.\n\n" +
        "Intervalbredden er afstanden mellem grænserne: for [0;10[ er bredden 10−0=10. For et interval fra 10 til 25 ville bredden i stedet være 25−10=15 — bredden fortæller, hvor langt intervallet strækker sig, ikke hvor mange observationer der ligger i det.\n\n" +
        "Nogle opgaver bruger den modsatte konvention (højrelukket, venstreåben) — man skal altid læse den notation, der faktisk står i den konkrete opgave.",
    },
    reasoningCheck: {
      promptDa: "Et datasæt er inddelt i intervallerne [0;10[ og [10;20[. En elev skal placere observationen 10. Eleven er i tvivl, om 10 hører til begge intervaller, fordi det er grænseværdien mellem dem. Hvad er korrekt?",
      options: [
        {
          id: "belongs-only-to-second-interval",
          textDa: "10 hører KUN til intervallet [10;20[, fordi den venstre grænse (10) er med i det interval, hvor den netop ER den nedre grænse. Intervallet [0;10[ har 10 som sin ØVRE (ikke-medtagne) grænse, så 10 hører ikke til dette interval",
          isCorrect: true,
        },
        { id: "belongs-to-both", textDa: "10 hører til begge intervaller, fordi det ligger lige på grænsen mellem dem", isCorrect: false },
        { id: "belongs-to-neither", textDa: "10 hører hverken til det ene eller det andet interval", isCorrect: false },
      ],
      explanationDa:
        "Den venstrelukket/højreåbne konvention [a;b[ sikrer netop, at hver observation hører til NETOP ét interval, aldrig flere eller nul. For intervallet [0;10[ er 10 den ØVRE grænse, som udtrykkeligt IKKE er med (det er derfor parentesen vender udad ved 10). For intervallet [10;20[ er 10 den NEDRE grænse, som ER med. Observationen 10 hører derfor entydigt til [10;20[ — det er netop pointen med denne konvention, at der aldrig opstår tvivl eller dobbelt-placering ved en grænseværdi.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-20-03",
    familyId: "grouped-stats.interval-table.v1",
    generatorVersion: "grouped-stats-interval-table-v1",
    workedExample: {
      problemDa: "Ti ventetider i minutter: 2, 7, 9, 10, 12, 17, 19, 20, 24, 27. Opstil en grupperet hyppighedstabel med intervallerne [0;10[, [10;20[ og [20;30[.",
      bodyDa:
        "Vi placerer hver observation i det rigtige interval: 2, 7, 9 hører til [0;10[ (3 observationer). 10, 12, 17, 19 hører til [10;20[ (bemærk, at 10 hører HER, ikke i det forrige interval) — 4 observationer. 20, 24, 27 hører til [20;30[ (3 observationer).\n\n" +
        "Intervalhyppighederne er altså 3, 4 og 3. Kontrol: 3+4+3=10, som stemmer med det oprindelige antal observationer.\n\n" +
        "Vi kan nu læse tabellen uden at kigge på de enkelte observationer igen: hvor mange har ventet mindst 10, men under 20 minutter? Vi finder rækken for [10;20[ og læser 4. Hvor mange har ventet under 20 minutter? Vi lægger de to første hyppigheder sammen: 3+4=7.\n\n" +
        "Kan vi se, hvor mange der har ventet PRÆCIS 12 minutter? Nej — den grupperede tabel fortæller kun, at 4 observationer ligger i intervallet [10;20[, ikke hvilke konkrete værdier de har.",
    },
    reasoningCheck: {
      promptDa: "Ved en fejl placerer en elev observationen 10 i BÅDE intervallet [0;10[ OG intervallet [10;20[, 'for at være sikker'. Hvad bliver konsekvensen for kontrolsummen?",
      options: [
        {
          id: "sum-exceeds-total-count",
          textDa: "Summen af intervalhyppighederne bliver ÉN STØRRE end det faktiske antal observationer — her 11 i stedet for 10 — fordi observationen 10 nu er talt med to gange. Det er netop derfor, kontrolsummen er en vigtig fejlfinder",
          isCorrect: true,
        },
        { id: "sum-stays-correct", textDa: "Summen forbliver korrekt, fordi 10 reelt hører til begge intervaller", isCorrect: false },
        { id: "sum-becomes-too-small", textDa: "Summen bliver én MINDRE end det faktiske antal, fordi intervallerne nu overlapper", isCorrect: false },
      ],
      explanationDa:
        "Hver observation skal placeres i NETOP ét interval — venstrelukket/højreåben-konventionen sikrer netop dette (10 hører kun til [10;20[, ikke til [0;10[, fordi 10 er den sidstnævnte intervals øvre, ikke-medtagne grænse). Tælles en observation med i to intervaller, bliver summen af intervalhyppighederne større end det faktiske antal observationer — her 11 i stedet for de korrekte 10. Det er netop derfor, man altid kontrollerer, at hyppighederne tilsammen giver det rigtige antal: en afvigelse afslører en dobbelttælling (eller en overset observation).",
    },
  },
  {
    catalogueCode: "HF-MAT-C-20-04",
    familyId: "grouped-stats.interval-table.v1",
    generatorVersion: "grouped-stats-interval-table-v1",
    workedExample: {
      problemDa: "40 personers ventetider er grupperet: 4 i [0;10[, 16 i [10;20[, 12 i [20;30[, 8 i [30;40[. Beregn intervalfrekvensen for hvert interval.",
      bodyDa:
        "Intervalfrekvens = intervalhyppighed divideret med det samlede antal observationer. Kontrol af totalen: 4+16+12+8=40.\n\n" +
        "[0;10[: 4/40=0,1=10%. [10;20[: 16/40=0,4=40%. [20;30[: 12/40=0,3=30%. [30;40[: 8/40=0,2=20%.\n\n" +
        "Kontrol: 10%+40%+30%+20%=100%, som stemmer, fordi alle 40 personer er talt med præcis én gang.\n\n" +
        "Hvilket interval har den største frekvens? [10;20[ med 40%. Det betyder IKKE, at den typiske ventetid er præcis 15 minutter (intervallets midtpunkt) — kun, at denne andel observationer ligger et sted i intervallet.\n\n" +
        "Kunne vi sammenligne med en anden gruppe på 80 personer, hvor 32 har ventet fra 10 til 20 minutter? Ja: 32/80=0,4=40% — samme frekvens som vores gruppe, selvom det rå antal (32 mod 16) er forskelligt. Frekvens gør grupper af forskellig størrelse sammenlignelige.",
    },
    reasoningCheck: {
      promptDa: "Intervallet [10;20[ har den største intervalfrekvens (40%) i en gruppe. En elev konkluderer: 'Så må den typiske ventetid være præcis 15 minutter (intervallets midtpunkt).' Er den konklusion korrekt?",
      options: [
        {
          id: "no-frequency-says-nothing-about-exact-value",
          textDa: "Nej — at intervallet har den største frekvens betyder kun, at den STØRSTE ANDEL observationer ligger ET STED i det interval. Det fortæller intet om, hvor PRÆCIST inden for intervallet de faktiske observationer befinder sig — og slet ikke, at midtpunktet er en typisk værdi",
          isCorrect: true,
        },
        { id: "yes-midpoint-is-typical", textDa: "Ja, intervallets midtpunkt er altid den mest typiske værdi, når intervallet har den største frekvens", isCorrect: false },
        { id: "no-should-use-smallest-frequency", textDa: "Nej, den typiske ventetid findes i stedet i intervallet med den MINDSTE frekvens", isCorrect: false },
      ],
      explanationDa:
        "En intervalfrekvens fortæller udelukkende, hvor stor en ANDEL af observationerne der ligger ET STED inden for det pågældende interval — den grupperede tabel indeholder ingen oplysning om, HVOR i intervallet de konkrete observationer rent faktisk befinder sig. At intervallet [10;20[ har den største frekvens (40%) betyder derfor kun, at flest observationer ligger et sted mellem 10 og 20 — det siger intet om, hvorvidt de klumper sig omkring midtpunktet (15), eller ligger spredt tæt på den ene eller anden grænse.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-20-05",
    familyId: "grouped-stats.interval-table.v1",
    generatorVersion: "grouped-stats-interval-table-v1",
    workedExample: {
      problemDa: "40 personers ventetider har intervalfrekvenserne 10%, 40%, 30% og 20% i intervallerne [0;10[, [10;20[, [20;30[ og [30;40[. Find den kumulerede frekvens ved hver intervalgrænse, og brug den til at finde andelen, der har ventet mindst 20 minutter.",
      bodyDa:
        "Vi lægger frekvenserne sammen i stigende rækkefølge af grænse. Ved 0 minutter (den nederste grænse i hele opdelingen): 0%. Ved 10 minutter: 10%. Ved 20 minutter: 10+40=50%. Ved 30 minutter: 50+30=80%. Ved 40 minutter (den øverste grænse): 80+20=100%.\n\n" +
        "Den kumulerede frekvens ved 20 minutter (50%) fortæller, at halvdelen af personerne har ventet UNDER 20 minutter.\n\n" +
        "For at finde andelen, der har ventet MINDST 20 minutter, trækker vi fra 100%: 100−50=50%.\n\n" +
        "Bemærk forskellen mellem den almindelige frekvens for [20;30[ (30%, kun dette interval) og den kumulerede frekvens ved 30 minutter (80%, ALLE foregående intervaller inklusive dette).\n\n" +
        "Kan vi finde andelen under PRÆCIS 25 minutter? Nej, ikke nøjagtigt ud fra denne tabel alene — 25 ligger midt i et interval, og tabellen fortæller kun om andele VED intervalgrænserne. En sumkurve (en senere lektion) kan give en tilnærmelse.",
    },
    reasoningCheck: {
      promptDa: "Den kumulerede frekvens ved 30 minutter er 80%, og intervalfrekvensen for [20;30[ er 30%. En elev forveksler de to og siger: 'Så har 80% ventet mellem 20 og 30 minutter.' Hvad er fejlen?",
      options: [
        {
          id: "cumulative-includes-all-prior-intervals",
          textDa: "80% er den KUMULEREDE frekvens ved 30 minutter — den inkluderer ALLE observationer fra 0 OG OP TIL 30 minutter, ikke kun dem i intervallet [20;30[. Andelen, der ligger PRÆCIS i [20;30[, er derimod den almindelige intervalfrekvens, 30%",
          isCorrect: true,
        },
        { id: "yes-80-percent-correct", textDa: "Ja, 80% er korrekt andelen, der ligger mellem 20 og 30 minutter", isCorrect: false },
        { id: "no-should-be-50-percent", textDa: "Nej, den rigtige andel for intervallet [20;30[ er i stedet 50% (den kumulerede frekvens ved 20 minutter)", isCorrect: false },
      ],
      explanationDa:
        "Den kumulerede frekvens ved en grænse (her 80% ved 30 minutter) svarer til spørgsmålet 'hvor stor en andel har ventet UNDER denne grænse' — den medregner ALLE foregående intervaller, ikke kun det sidste. Andelen, der ligger PRÆCIS i intervallet [20;30[, er derimod den almindelige intervalfrekvens for netop dette interval, 30% — eller, udregnet via de kumulerede tal, forskellen mellem den kumulerede frekvens ved 30 minutter (80%) og ved 20 minutter (50%): 80−50=30%, hvilket bekræfter, at de to begreber hænger sammen, men ikke er det samme tal.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-20-06",
    familyId: "grouped-stats.interval-basics.v1",
    generatorVersion: "grouped-stats-interval-basics-v1",
    workedExample: {
      problemDa: "Et interval går fra 20 til 30 centimeter. Find intervalmidtpunktet, og brug det til at skønne den samlede højde af fem planter, der ligger i intervallet.",
      bodyDa:
        "Intervalmidtpunktet er gennemsnittet af de to grænser: (20+30)/2=25 centimeter.\n\n" +
        "Vi kan også finde det ved at lægge halvdelen af intervalbredden til den nedre grænse: bredden er 30−20=10, og halvdelen er 5, så 20+5=25 — samme svar.\n\n" +
        "Hvis vi ikke kender de fem planters præcise højder, kan vi som et skøn regne, som om alle fem lå ved midtpunktet 25: samlet højde ≈ 5·25=125 centimeter.\n\n" +
        "Sammenlign med de faktiske højder 21, 22, 25, 27, 28 — deres virkelige sum er 123 centimeter. Skønnet (125) er tæt på, men ikke identisk med den faktiske sum — midtpunktet er en REPRÆSENTATIV værdi, ikke en garanteret præcis en.\n\n" +
        "Ligger alle fem planter i stedet tæt på 20, bliver skønnet for stort; ligger de tæt på 30, bliver det for lille.",
    },
    reasoningCheck: {
      promptDa: "Fem observationer ligger alle meget tæt på den NEDRE grænse af et interval (fx alle omkring 21 i intervallet [20;30[). Vil et skøn baseret på intervalmidtpunktet (25) give et resultat, der er for STORT eller for LILLE i forhold til den faktiske sum?",
      options: [
        {
          id: "too-large-estimate",
          textDa: "For stort — midtpunktet (25) er større end de faktiske værdier (omkring 21), så at bruge midtpunktet som skøn for hver observation overvurderer deres faktiske størrelse, og dermed også deres samlede sum",
          isCorrect: true,
        },
        { id: "too-small-estimate", textDa: "For lille — midtpunktet undervurderer altid observationer nær den nedre grænse", isCorrect: false },
        { id: "always-exact", textDa: "Skønnet rammer altid præcist, uanset hvor i intervallet observationerne faktisk ligger", isCorrect: false },
      ],
      explanationDa:
        "Intervalmidtpunktet er et FAST tal (her 25), uanset hvor i intervallet de faktiske observationer ligger. Ligger observationerne tæt på den NEDRE grænse (fx omkring 21), er deres faktiske værdier MINDRE end midtpunktet — at bruge midtpunktet (25) som en repræsentativ værdi for hver af dem giver derfor et skøn, der er for STORT i forhold til deres virkelige sum. Det er netop derfor, manuskriptet selv understreger, at midtpunktsskønnet kan blive for stort eller for lille afhængigt af, hvor observationerne reelt ligger inden for intervallet — det er en tilnærmelse, ikke en garanteret præcis værdi.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-20-07",
    familyId: "grouped-stats.interval-table.v1",
    generatorVersion: "grouped-stats-interval-table-v1",
    workedExample: {
      problemDa: "En grupperet tabel over ventetider har intervallerne [0;10[, [10;20[ og [20;30[ med hyppighederne 2, 5 og 3 (ti observationer i alt). Beregn en tilnærmet middelværdi.",
      bodyDa:
        "Vi bruger intervalmidtpunkterne som repræsentative værdier: midtpunktet af [0;10[ er 5, af [10;20[ er 15, og af [20;30[ er 25.\n\n" +
        "Vi ganger hvert midtpunkt med sin egen hyppighed: 2·5=10, 5·15=75, 3·25=75. Vi lægger produkterne sammen: 10+75+75=160 — den anslåede sum af alle ti ventetider.\n\n" +
        "Vi dividerer med det samlede antal observationer (2+5+3=10): 160/10=16. Den tilnærmede middelværdi er 16 minutter.\n\n" +
        "Hvorfor TILNÆRMET? Fordi vi ikke ved, om de to observationer i det første interval begge faktisk var 5 minutter — de kunne have været fx 2 og 9 minutter. Midtpunkterne giver et skøn, der kan være mere eller mindre præcist.\n\n" +
        "Vi kan også bruge frekvenser (0,2; 0,5; 0,3) i stedet for hyppigheder: 5·0,2+15·0,5+25·0,3=1+7,5+7,5=16 — samme svar, fordi frekvenserne allerede er andele, så vi skal IKKE dividere med 10 en ekstra gang.",
    },
    reasoningCheck: {
      promptDa: "En elev beregner en tilnærmet middelværdi via intervalmidtpunkter og får 16 minutter. Eleven spørger: 'Betyder det, at mindst én observation faktisk har værdien 16?' Hvad er svaret?",
      options: [
        {
          id: "no-estimate-need-not-match-any-observation",
          textDa: "Nej — den tilnærmede middelværdi er et beregnet skøn baseret på intervalmidtpunkter, ikke en af de faktiske, oprindelige observationsværdier. Ligesom en almindelig (ugrupperet) middelværdi behøver den IKKE at matche nogen konkret observation",
          isCorrect: true,
        },
        { id: "yes-must-match-an-observation", textDa: "Ja, en korrekt beregnet tilnærmet middelværdi skal altid svare til mindst én af de faktiske observationer", isCorrect: false },
        { id: "only-if-grouped-data", textDa: "Ja, men kun fordi det er grupperede data — ved ugrupperede data gælder det ikke", isCorrect: false },
      ],
      explanationDa:
        "Den tilnærmede middelværdi for grupperede data er en beregnet TILNÆRMELSE til, hvad den faktiske middelværdi ville være, hvis man kendte de enkelte observationer — den er bygget på intervalmidtpunkterne, som i sig selv kun er repræsentative STEDFORTRÆDERE, ikke virkelige observationer. Ligesom den almindelige (ugrupperede) middelværdi (jf. HF-MAT-C-19-07's egen pointe) behøver resultatet derfor ikke matche nogen af de faktiske, bagvedliggende observationsværdier — hverken ved ugrupperede eller grupperede data.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-20-08",
    familyId: "grouped-stats.histogram-read.v1",
    generatorVersion: "grouped-stats-histogram-read-v1",
    workedExample: {
      problemDa: "Et histogram over ventetider viser intervallerne [0;10[, [10;20[, [20;30[ og [30;40[ minutter med frekvenserne 10%, 40%, 30% og 20%. Hvilket interval har flest observationer? Hvor stor en andel har ventet i de to sidste intervaller?",
      bodyDa:
        "Alle fire intervaller har samme bredde (ti minutter), så blokkenes HØJDE svarer direkte til intervalfrekvensen.\n\n" +
        "Vi sammenligner de fire frekvenser: 10%, 40%, 30%, 20%. Den højeste blok er [10;20[ med 40%.\n\n" +
        "For de to sidste intervaller lægger vi frekvenserne sammen: [20;30[ (30%) + [30;40[ (20%) = 50%.\n\n" +
        "Kan vi se, hvor mange der har ventet præcis 15 minutter? Nej — blokken [10;20[ fortæller kun, at 40% af observationerne ligger ET STED i intervallet, ikke hvor inden for det de enkelte observationer befinder sig.\n\n" +
        "Havde den lodrette akse i stedet vist ANTAL personer (ikke procent), skulle vi læse højderne som intervalhyppigheder, ikke frekvenser — man skal altid tjekke aksens enhed, før man aflæser en blokhøjde.",
    },
    reasoningCheck: {
      promptDa: "Et histogram har lige brede intervaller. En elev sammenligner to blokke og siger: 'Blokken ved [10;20[ er dobbelt så høj som blokken ved [30;40[, så der er dobbelt så mange observationer i det første interval.' Er denne slutning gyldig?",
      options: [
        {
          id: "yes-valid-with-equal-widths",
          textDa: "Ja — når alle intervaller har SAMME bredde, svarer blokkenes højder direkte til frekvenserne (eller hyppighederne), så en dobbelt så høj blok betyder reelt dobbelt så mange observationer (eller dobbelt så stor en andel)",
          isCorrect: true,
        },
        { id: "no-need-area-not-height", textDa: "Nej, man skal altid sammenligne blokkenes AREAL, ikke deres højde, uanset intervalbredden", isCorrect: false },
        { id: "no-cannot-compare-blocks-directly", textDa: "Nej, blokkes højder i et histogram kan aldrig sammenlignes direkte med hinanden", isCorrect: false },
      ],
      explanationDa:
        "Manuskriptet er eksplicit om dette: når alle intervaller i et histogram har SAMME bredde, svarer blokkenes højder direkte til intervalfrekvenserne (eller -hyppighederne) — og en direkte sammenligning af højder er derfor gyldig. Det er KUN, når intervallerne har FORSKELLIG bredde, at man i stedet skal se på blokkenes AREAL for at få et korrekt billede af fordelingen — en anden situation, som denne lektion udtrykkeligt ikke dækker ('Vi blander ikke de to situationer sammen').",
    },
  },
  {
    catalogueCode: "HF-MAT-C-20-11",
    familyId: "grouped-stats.sumkurve-interpolate.v1",
    generatorVersion: "grouped-stats-sumkurve-interpolate-v1",
    workedExample: {
      problemDa: "En sumkurve over ventetider går gennem punkterne (10,10%) og (20,60%). Find medianen (50-procent-fraktilen) ved lineær interpolation.",
      bodyDa:
        "Medianen for grupperede observationer er 50-procent-fraktilen: den x-værdi, hvor sumkurven når 50% kumuleret frekvens.\n\n" +
        "50% ligger mellem de to kendte punkter (10,10%) og (20,60%). Vi starter ved den KENDTE procent (50%) på den lodrette akse — ikke ved tallet 50 på den vandrette akse.\n\n" +
        "Stigningen fra 10% til 50% er 40 procentpoint. Hele linjestykkets stigning (fra 10% til 60%) er 60−10=50 procentpoint. Vi skal altså 40/50=4/5 af vejen gennem x-intervallet.\n\n" +
        "Intervallet er 20−10=10 minutter bredt. 4/5 af 10 er 8. Vi lægger det til den nedre grænse: 10+8=18 minutter.\n\n" +
        "Medianen er altså cirka 18 minutter. Dette er en tilnærmelse, fordi vi antager, at observationerne fordeler sig jævnt inden for intervallet — den faktiske median i det oprindelige, ugrupperede datasæt kan afvige lidt.",
    },
    reasoningCheck: {
      promptDa: "En elev skal finde medianen (50%) på en sumkurve og starter i stedet ved tallet 50 på den VANDRETTE (x-)akse, går lodret op til kurven, og aflæser en procent. Hvad går der galt?",
      options: [
        {
          id: "wrong-starting-axis",
          textDa: "Eleven starter på den forkerte akse — man skal starte ved den KENDTE procent (50%) på den LODRETTE akse og finde den TILSVARENDE x-værdi, ikke omvendt. At starte ved x=50 forudsætter fejlagtigt, at den søgte median allerede er 50, hvilket er selve det, man leder efter",
          isCorrect: true,
        },
        { id: "no-error-both-directions-equivalent", textDa: "Der er ingen fejl — det er ligegyldigt, hvilken akse man starter ved, så længe man ender med at aflæse det modsatte tal", isCorrect: false },
        { id: "should-start-at-zero", textDa: "Fejlen er, at eleven skal starte ved 0 på x-aksen i stedet for ved 50", isCorrect: false },
      ],
      explanationDa:
        "Vi KENDER procenten, vi leder efter (50%, per definition af medianen), og vi SØGER den tilsvarende x-værdi (observationsværdien) — derfor skal man starte ved 50% på den LODRETTE akse, gå vandret til kurven, og derefter lodret ned til x-aksen for at aflæse svaret. At i stedet starte ved x=50 på den vandrette akse forudsætter fejlagtigt, at 50 allerede ER den søgte median (eller en anden kendt x-værdi) — men x=50 har ingen særlig betydning her; det er den PROCENT 50, der er medianens definition, ikke en bestemt observationsværdi.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-20-12",
    familyId: "grouped-stats.sumkurve-interpolate.v1",
    generatorVersion: "grouped-stats-sumkurve-interpolate-v1",
    workedExample: {
      problemDa: "En sumkurve over højder har den kumulerede frekvens 0% ved 150 cm, 25% ved 160 cm, 50% ved 170 cm, 75% ved 180 cm og 100% ved 190 cm. Find kvartilsættet (Q1, median, Q3).",
      bodyDa:
        "Ved grupperede observationer aflæses kvartilerne direkte ved 25%, 50% og 75% på sumkurven.\n\n" +
        "Nedre kvartil Q1: vi finder 25% på den lodrette akse, går vandret til kurven, og lodret ned til x-aksen. Her rammer vi netop et kendt punkt: 160 centimeter.\n\n" +
        "Medianen: samme fremgangsmåde ved 50% — vi rammer punktet 170 centimeter.\n\n" +
        "Øvre kvartil Q3: ved 75% rammer vi punktet 180 centimeter.\n\n" +
        "Kvartilsættet skrives i parentes: (160, 170, 180). Kvartilbredden er Q3−Q1=180−160=20 centimeter.\n\n" +
        "I dette eksempel rammer hver aflæsning netop et kendt punkt på kurven (ingen interpolation nødvendig), men ofte vil 25%, 50% eller 75% ligge MELLEM to kendte punkter — så skal man interpolere, præcis som ved medianen i forrige lektion.",
    },
    reasoningCheck: {
      promptDa: "På en sumkurve ligger 75% ikke præcis på et kendt punkt, men et sted mellem to kendte punkter, fx (170,65%) og (180,85%). Kan man stadig finde øvre kvartil (Q3) præcist?",
      options: [
        {
          id: "yes-use-linear-interpolation",
          textDa: "Ja — man bruger lineær interpolation mellem de to kendte punkter, præcis som ved medianen: find, hvor stor en andel af vejen 75% udgør mellem punkternes y-værdier (65% og 85%), og gå samme andel af vejen gennem x-intervallet (170 til 180)",
          isCorrect: true,
        },
        { id: "no-must-round-to-nearest-point", textDa: "Nej, man må i stedet afrunde til det nærmeste kendte punkt på kurven", isCorrect: false },
        { id: "no-cannot-find-between-points", textDa: "Nej, kvartiler kan kun findes, hvis de rammer et kendt punkt præcist", isCorrect: false },
      ],
      explanationDa:
        "Lineær interpolation er netop den metode, der gør det muligt at finde en x-værdi for ENHVER procent mellem 0 og 100, ikke kun dem, der tilfældigvis rammer et allerede kendt punkt på sumkurven. Her ligger 75% 10 procentpoint inde i et linjestykke, der samlet stiger 20 procentpoint (fra 65% til 85%) over et x-interval på 10 (fra 170 til 180) — vi går derfor 10/20=0,5 af vejen gennem x-intervallet: 170+0,5·10=175. Dette er den samme fremgangsmåde, der bruges til at finde medianen, blot anvendt på en anden procent.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-20-13",
    familyId: "grouped-stats.sumkurve-interpolate.v1",
    generatorVersion: "grouped-stats-sumkurve-interpolate-v1",
    workedExample: {
      problemDa: "En sumkurve over ventetider viser, at 10-procent-fraktilen er 6 minutter, og 90-procent-fraktilen er 34 minutter. Hvad fortæller disse to tal, og hvor stor en andel ligger mellem dem?",
      bodyDa:
        "En p-procent-fraktil er den observationsværdi, der svarer til p procent kumuleret frekvens. Medianen (50%) og kvartilerne (25% og 75%) er blot særlige eksempler på fraktiler.\n\n" +
        "10-procent-fraktilen på 6 minutter betyder, at omkring 10% af ventetiderne ligger frem til 6 minutter, ifølge den grupperede model. Omkring 90% ligger derfor på den anden side.\n\n" +
        "90-procent-fraktilen på 34 minutter betyder, at omkring 90% af ventetiderne ligger frem til 34 minutter — og dermed, at omkring 10% ligger derover.\n\n" +
        "Andelen MELLEM de to fraktiler findes ved at trække procenterne fra hinanden: 90%−10%=80 procentpoint.\n\n" +
        "Bemærk: fraktilen selv er en OBSERVATIONSVÆRDI (her målt i minutter) — ikke selve procenttallet. Man må ikke forveksle de to.",
    },
    reasoningCheck: {
      promptDa: "En sumkurve viser, at 95-procent-fraktilen for en gruppes ventetider er 42 minutter. En elev konkluderer: 'Så er den maksimale ventetid i gruppen 42 minutter.' Er den konklusion korrekt?",
      options: [
        {
          id: "no-5-percent-can-exceed-this",
          textDa: "Nej — 95-procent-fraktilen betyder, at omkring 95% af observationerne ligger frem til 42 minutter, men de resterende omkring 5% kan ligge HØJERE. Fraktilen er ikke det samme som den absolutte maksimumsværdi",
          isCorrect: true,
        },
        { id: "yes-95-percent-fractile-is-max", textDa: "Ja, en 95-procent-fraktil svarer altid til datasættets maksimumsværdi", isCorrect: false },
        { id: "no-should-be-5-minutes", textDa: "Nej, den korrekte maksimale ventetid er i stedet 5 minutter (100−95)", isCorrect: false },
      ],
      explanationDa:
        "En p-procent-fraktil fortæller, hvilken observationsværdi der svarer til p procent kumuleret frekvens — ved en 95-procent-fraktil betyder det, at cirka 95% af observationerne ligger FREM TIL denne værdi, men de resterende cirka 5% ligger netop DEROVER. Kun 100-procent-fraktilen (eller datasættets faktiske maksimum) svarer til den absolutte øvre grænse. At forveksle en høj fraktil (som 95%) med selve maksimumsværdien er en typisk fejlslutning — der kan sagtens findes observationer over fraktilen, så længe den ikke er netop 100%.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-20-14",
    familyId: "grouped-stats.sumkurve-interpolate.v1",
    generatorVersion: "grouped-stats-sumkurve-interpolate-v1",
    workedExample: {
      problemDa: "En sumkurve over højder viser, at den kumulerede frekvens ved 170 centimeter er cirka 60%. Hvor stor en andel ligger over 170 centimeter?",
      bodyDa:
        "Denne gang kender vi en OBSERVATIONSVÆRDI (170 cm) og søger en PROCENT — den modsatte retning af fraktilaflæsning. Vi starter derfor ved 170 på den VANDRETTE akse, går lodret op til sumkurven, og derefter vandret ind til den lodrette akse. Her aflæser vi cirka 60%.\n\n" +
        "Det betyder, at omkring 60% af observationerne ligger FREM TIL (under) 170 centimeter.\n\n" +
        "Den resterende andel (dem over 170 cm) findes ved at trække fra 100%: 100−60=40%.\n\n" +
        "En god kontrol: farver man området op til 170 i én farve og resten i en anden, skal de to andele tilsammen give 100%.\n\n" +
        "Kender vi det samlede antal observationer (fx 200 personer), kan vi omregne: 40% af 200 er 0,4·200=80 personer. Men da procenten er aflæst (eller interpoleret) grafisk, er dette antal også et skøn, ikke et eksakt tal.",
    },
    reasoningCheck: {
      promptDa: "En elev skal finde den kumulerede frekvens ved en KENDT højde (170 cm) og starter i stedet ved 60% på den LODRETTE akse (gættende på svaret) i stedet for ved 170 på den vandrette akse. Hvorfor er dette den forkerte fremgangsmåde her?",
      options: [
        {
          id: "known-and-unknown-are-swapped",
          textDa: "Fordi den kendte størrelse her er en OBSERVATIONSVÆRDI (170 cm på x-aksen), og den søgte er en PROCENT (på y-aksen) — man skal altid starte ved den akse, hvor man kender værdien, og aflæse svaret på den ANDEN akse. At starte ved 60% forudsætter fejlagtigt, at man allerede kender svaret",
          isCorrect: true,
        },
        { id: "no-either-axis-works", textDa: "Det er ligegyldigt, hvilken akse man starter ved, så længe man ender med at aflæse det modsatte tal korrekt", isCorrect: false },
        { id: "should-always-start-at-y-axis", textDa: "Man skal altid starte ved den lodrette (y-)akse, uanset hvad der er kendt i opgaven", isCorrect: false },
      ],
      explanationDa:
        "Hvilken akse man starter ved, afhænger af, HVAD der er kendt i den konkrete opgave: kender man en procent og søger en observationsværdi (fraktilaflæsning, som i HF-MAT-C-20-11 til 20-13), starter man på y-aksen. Kender man en observationsværdi og søger en procent (som her), starter man på x-aksen. At starte ved en gættet procent på y-aksen, når man rent faktisk søger netop den procent, er cirkulært — man kan ikke bruge svaret som udgangspunkt for at finde svaret.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-20-15",
    familyId: "grouped-stats.sumkurve-interpolate.v1",
    generatorVersion: "grouped-stats-sumkurve-interpolate-v1",
    workedExample: {
      problemDa: "En sumkurve over ventetider viser, at den kumulerede frekvens er 15% ved 10 minutter og 80% ved 30 minutter. Hvor stor en andel ligger MELLEM 10 og 30 minutter?",
      bodyDa:
        "Vi har to grænser, ikke kun én. Vi aflæser (eller interpolerer) den kumulerede frekvens ved BEGGE grænser hver for sig: 15% ved 10 minutter og 80% ved 30 minutter.\n\n" +
        "De 80% ved 30 minutter omfatter OGSÅ de første 15% frem til 10 minutter. For at finde andelen MELLEM de to grænser skal vi derfor trække den nederste kumulerede frekvens fra den øverste, IKKE lægge dem sammen.\n\n" +
        "80%−15%=65 procentpoint. Andelen mellem 10 og 30 minutter er altså cirka 65%.\n\n" +
        "Havde vi i stedet lagt 15% og 80% sammen (95%), ville vi have talt observationerne under 10 minutter med TO gange — én gang som en del af de 15%, og én gang som en del af de 80%.\n\n" +
        "Kender vi det samlede antal observationer (fx 400), kan vi omregne: 65% af 400 er 0,65·400=260 observationer — igen et skøn, da procenterne er aflæst/interpoleret grafisk.",
    },
    reasoningCheck: {
      promptDa: "For at finde andelen mellem to værdier på en sumkurve, lægger en elev de to aflæste kumulerede frekvenser sammen (fx 15%+80%=95%) i stedet for at trække dem fra hinanden. Hvad går der galt?",
      options: [
        {
          id: "double-counts-lower-portion",
          textDa: "Observationerne under den NEDERSTE grænse (her under 10 minutter, de første 15%) bliver talt med TO GANGE — én gang i de 15% og én gang som en del af de 80% (der jo allerede inkluderer dem). Den korrekte andel findes ved at TRÆKKE den laveste kumulerede frekvens fra den højeste, ikke ved at lægge dem sammen",
          isCorrect: true,
        },
        { id: "no-addition-is-correct", textDa: "Der er ingen fejl — at lægge de to procenter sammen giver den korrekte andel mellem grænserne", isCorrect: false },
        { id: "should-multiply-instead", textDa: "Fejlen er, at eleven skulle have ganget de to procenter sammen i stedet for at lægge dem sammen", isCorrect: false },
      ],
      explanationDa:
        "Den kumulerede frekvens ved den øverste grænse (80% ved 30 minutter) medregner ALLEREDE alle observationer fra bunden og op til denne grænse — inklusive dem under den nederste grænse (de første 15% frem til 10 minutter). Lægger man de to procenter sammen (15%+80%=95%), tælles disse første 15% derfor med to gange. Den korrekte fremgangsmåde er at TRÆKKE den laveste kumulerede frekvens fra den højeste (80%−15%=65%), hvilket netop fjerner den dobbelttalte del og giver andelen, der ligger PRÆCIS mellem de to grænser.",
    },
  },
];

runFreshLessonSeedBatch(FRESH_SEEDS);
