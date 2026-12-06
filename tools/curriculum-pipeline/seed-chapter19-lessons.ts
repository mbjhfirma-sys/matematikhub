/**
 * "CONTINUED CURRICULUM DEVELOPMENT" directive — chapter 19 (Ugrupperet
 * statistik)'s own worked examples and reasoning checks, for the 15
 * computational lessons whose families were built and approved this
 * session (HF-MAT-C-19-02 through 19-20, excluding 19-01/19-11 which
 * already have real content, and 19-06/19-17/19-18/19-21 which are
 * content-only — seeded separately via `seed-chapter19-manual.ts`).
 *
 * Every worked-example number below is copied directly from that
 * lesson's own manuscript (Mathhub_Complete_Curriculum_Package/
 * lessons/19.json), not invented.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter19-lessons.ts [--dry-run]
 */
import { runFreshLessonSeedBatch, type FreshLessonSeed } from "./migration-engine";

const FRESH_SEEDS: FreshLessonSeed[] = [
  {
    catalogueCode: "HF-MAT-C-19-02",
    familyId: "statistics-basics.describe-dataset.v1",
    generatorVersion: "statistics-basics-describe-dataset-v1",
    workedExample: {
      problemDa: "Otte elever har læst henholdsvis 3, 1, 4, 2, 3, 0, 2 og 5 bøger i en måned. Sortér observationerne, og find min, max og antallet af observationer.",
      bodyDa:
        "Sorteret fra mindst til størst: 0, 1, 2, 2, 3, 3, 4, 5. Læg mærke til, at begge observationer med værdien 2 og begge med værdien 3 beholdes — at to elever har læst lige mange bøger betyder ikke, at der kun er én observation.\n\n" +
        "Den mindste observation (min) er 0 — det er en gyldig, rigtig observation ('0 bøger læst'), ikke det samme som en manglende besvarelse. Den største observation (max) er 5.\n\n" +
        "Vi kontrollerer antallet ved at tælle igen: 1,2,3,4,5,6,7,8 — der er stadig 8 observationer, akkurat som før sorteringen. Sortering ændrer kun rækkefølgen, aldrig antallet.\n\n" +
        "Prøv selv: 7, 4, 7, 2, 4 sorteres til 2, 4, 4, 7, 7 — min=2, max=7, antal=5.",
    },
    reasoningCheck: {
      promptDa: "En elev sorterer datasættet 3, 1, 4, 2, 3, 0, 2, 5 og skriver derefter kun de FORSKELLIGE værdier én gang hver: 0, 1, 2, 3, 4, 5 — seks tal i alt. Er det korrekt?",
      options: [
        {
          id: "no-keep-all-repetitions",
          textDa: "Nej — gentagelser skal beholdes. Der er otte observationer i alt (værdierne 2 og 3 optræder hver to gange), ikke seks. At fjerne gentagelser mister information om, hvor mange elever der faktisk gav hvert svar",
          isCorrect: true,
        },
        { id: "yes-unique-values-enough", textDa: "Ja, man behøver kun at vise hver forskellig værdi én gang, når man sorterer et datasæt", isCorrect: false },
        { id: "no-should-remove-zero", textDa: "Nej, men kun fordi observationen 0 slet ikke burde tælles med", isCorrect: false },
      ],
      explanationDa:
        "Sortering betyder at ordne observationerne fra mindst til størst — det betyder IKKE at fjerne gentagelser. Datasættet har otte reelle observationer (otte elever, otte svar), og to af dem har værdien 2, og to har værdien 3. Fjerner man gentagelserne, mister man den oplysning, at flere elever faktisk gav netop det svar — en efterfølgende optælling ville da fejlagtigt give seks i stedet for de korrekte otte observationer.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-19-03",
    familyId: "statistics-basics.frequency-table.v1",
    generatorVersion: "statistics-basics-frequency-table-v1",
    workedExample: {
      problemDa: "Ti husstande har henholdsvis 1, 2, 0, 1, 3, 2, 1, 0, 2 og 1 kæledyr. Opstil en hyppighedstabel, og find hyppigheden af hver værdi.",
      bodyDa:
        "Sorteret: 0, 0, 1, 1, 1, 1, 2, 2, 2, 3. Hyppighedstabel: værdien 0 forekommer 2 gange, værdien 1 forekommer 4 gange, værdien 2 forekommer 3 gange, og værdien 3 forekommer 1 gang.\n\n" +
        "Hyppigheden af 0 er 2 — det betyder, at to husstande ikke har nogen kæledyr. Hyppigheden er altså IKKE 0, bare fordi observationsværdien selv er 0.\n\n" +
        "Kontrol: vi lægger alle hyppighederne sammen. 2+4+3+1=10, hvilket stemmer med det oprindelige antal husstande. Havde vi overset eller dobbelttalt en observation, ville summen ikke passe.\n\n" +
        "Bemærk forskellen til en anden beregning: de fire husstande med 1 kæledyr har tilsammen 4·1=4 kæledyr, mens de tre husstande med 2 kæledyr har tilsammen 3·2=6 kæledyr — det er en helt anden beregning end selve hyppigheden.",
    },
    reasoningCheck: {
      promptDa: "En hyppighedstabel for ti observationer viser værdierne 0,1,2,3 med hyppighederne 2,4,3,1. En elev lægger hyppighederne sammen og får 10, hvilket matcher det oprindelige antal observationer. Hvorfor er denne kontrol nyttig?",
      options: [
        {
          id: "sum-must-equal-total-observations",
          textDa: "Fordi summen af ALLE hyppigheder i en korrekt tabel altid skal være lig med det samlede antal observationer — stemmer summen ikke, har man overset eller dobbelttalt mindst én observation undervejs",
          isCorrect: true,
        },
        { id: "sum-should-equal-largest-value", textDa: "Fordi summen skal være lig med den største observationsværdi i tabellen", isCorrect: false },
        { id: "coincidence-no-general-rule", textDa: "Det er et tilfælde for netop dette datasæt — der er ingen generel regel om, hvad summen skal give", isCorrect: false },
      ],
      explanationDa:
        "Hver observation i det oprindelige datasæt bidrager til PRÆCIS én rækkes hyppighed i tabellen (den værdi, den selv har). Lægger man samtlige hyppigheder sammen, tæller man derfor hver observation netop én gang — summen må derfor altid blive lig med det samlede antal observationer, for enhver korrekt hyppighedstabel, uanset hvilket konkret datasæt der er tale om. Det er netop derfor, denne sum-kontrol er en pålidelig måde at opdage en tælle- eller skrivefejl på.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-19-04",
    familyId: "statistics-basics.frequency-table.v1",
    generatorVersion: "statistics-basics-frequency-table-v1",
    workedExample: {
      problemDa: "20 elever har cyklet til skole i løbet af fem dage. 5 elever cyklede 0 dage, 8 cyklede 3 dage, og 7 cyklede 5 dage. Find frekvensen af hver kategori i procent.",
      bodyDa:
        "Frekvens = hyppighed divideret med det samlede antal observationer. Her er der 20 observationer i alt (20 elever, ét svar hver).\n\n" +
        "Nul cykeldage: hyppighed 5. Frekvens = 5/20 = 0,25 = 25%. Tre cykeldage: hyppighed 8. Frekvens = 8/20 = 0,4 = 40%. Fem cykeldage: hyppighed 7. Frekvens = 7/20 = 0,35 = 35%.\n\n" +
        "Kontrol: 25%+40%+35% = 100%, hvilket giver mening, fordi hver elev tilhører præcis én af de tre kategorier.\n\n" +
        "Hvorfor er frekvenser nyttige, når grupper har forskellig størrelse? En anden klasse med 40 elever, hvoraf 10 ikke cykler, har samme frekvens (10/40=25%) som vores klasse (5/20=25%), selvom det rå ANTAL (hyppigheden) er forskelligt (10 mod 5). Frekvens gør grupper af forskellig størrelse sammenlignelige.\n\n" +
        "Prøv selv: 6 ud af 15 elever har valgt en bestemt aktivitet. 6/15=0,4=40%.",
    },
    reasoningCheck: {
      promptDa: "Klasse A har 5 ud af 20 elever, der ikke cykler til skole (frekvens 25%). Klasse B har 10 ud af 40 elever, der ikke cykler (frekvens også 25%). En elev konkluderer: 'Lige mange elever i de to klasser cykler ikke til skole.' Er det korrekt?",
      options: [
        {
          id: "no-same-frequency-different-count",
          textDa: "Nej — frekvensen (andelen) er ens, 25% i begge klasser, men det RÅ ANTAL (hyppigheden) er forskelligt: 5 elever i klasse A mod 10 elever i klasse B. Samme frekvens betyder ikke samme antal, når klasserne har forskellig størrelse",
          isCorrect: true,
        },
        { id: "yes-same-frequency-same-count", textDa: "Ja, samme frekvens betyder automatisk samme antal elever", isCorrect: false },
        { id: "no-frequencies-cannot-be-compared", textDa: "Nej, og frekvenser fra klasser af forskellig størrelse kan slet ikke sammenlignes meningsfuldt", isCorrect: false },
      ],
      explanationDa:
        "Frekvens er netop designet til at gøre grupper af FORSKELLIG størrelse sammenlignelige ved at se på ANDELEN snarere end det rå antal — men det betyder omvendt, at samme frekvens IKKE garanterer samme antal, når grupperne selv har forskellig størrelse. Her har klasse B dobbelt så mange elever som klasse A (40 mod 20), så selvom andelen, der ikke cykler, er identisk (25%), er det faktiske antal dobbelt så stort i klasse B (10 mod 5). Frekvens besvarer 'hvor stor en ANDEL', ikke 'hvor mange'.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-19-05",
    familyId: "statistics-basics.frequency-table.v1",
    generatorVersion: "statistics-basics-frequency-table-v1",
    workedExample: {
      problemDa: "Ti personer har set henholdsvis 0, 1, 2 eller 3 film på en uge, med frekvenserne 10%, 30%, 40% og 20%. Find den kumulerede frekvens ved hver værdi, og brug den til at finde andelen, der har set MERE end én film.",
      bodyDa:
        "Kumuleret frekvens lægger frekvenserne sammen i stigende rækkefølge af observationsværdi. Ved 0 film: 10% (kun denne værdi indgår endnu). Ved 1 film: 10%+30%=40%. Ved 2 film: 40%+40%=80%. Ved 3 film: 80%+20%=100%.\n\n" +
        "Den kumulerede frekvens ved den STØRSTE observationsværdi er altid 100%, fordi alle observationer nu er talt med.\n\n" +
        "For at finde andelen, der har set MERE end 1 film: aflæs den kumulerede frekvens ved 1 film (40% — det er andelen med HØJST 1 film), og træk fra 100%: 100−40=60%. Det er andelen med 2 eller 3 film.\n\n" +
        "Bemærk forskellen: frekvensen ved 2 film (40%) handler om PRÆCIS 2 film, mens den kumulerede frekvens ved 2 film (80%) handler om HØJST 2 film — de besvarer forskellige spørgsmål.\n\n" +
        "Prøv selv: hvis de to første frekvenser er 15% og 25%, er den kumulerede frekvens ved den anden værdi 15+25=40%.",
    },
    reasoningCheck: {
      promptDa: "En kumuleret frekvenstabel viser 40% ved værdien 1 og 80% ved værdien 2. En elev skal finde andelen, der har set PRÆCIS 2 film, og svarer '80%', fordi det er tallet, der står ud for værdien 2. Er det korrekt?",
      options: [
        {
          id: "no-must-subtract-previous-cumulative",
          textDa: "Nej — 80% er den KUMULEREDE frekvens (andelen med HØJST 2 film). For at finde andelen med PRÆCIS 2 film skal man trække den foregående kumulerede frekvens fra: 80%−40%=40%",
          isCorrect: true,
        },
        { id: "yes-80-percent-is-exact-value", textDa: "Ja, 80% er korrekt, fordi det er tallet i tabellen ud for værdien 2", isCorrect: false },
        { id: "no-should-add-not-subtract", textDa: "Nej, man skal i stedet lægge den foregående kumulerede frekvens til: 80%+40%=120%", isCorrect: false },
      ],
      explanationDa:
        "Den kumulerede frekvens ved en værdi svarer til spørgsmålet 'hvor stor en andel har HØJST denne værdi' — ikke 'præcis denne værdi'. For at finde andelen med PRÆCIS værdien 2, skal man trække den kumulerede frekvens ved den FOREGÅENDE værdi (1 film, 40%) fra den kumulerede frekvens ved værdien selv (2 film, 80%): 80%−40%=40%. Det giver netop den almindelige (ikke-kumulerede) frekvens for værdien 2 — de to typer frekvens besvarer forskellige spørgsmål og må ikke forveksles.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-19-07",
    familyId: "statistics-basics.describe-dataset.v1",
    generatorVersion: "statistics-basics-describe-dataset-v1",
    workedExample: {
      problemDa: "Fem beholdere indeholder 2, 4, 6, 8 og 10 kugler. Find middelværdien (gennemsnittet) — hvor mange kugler ville der være i hver beholder, hvis alle kuglerne blev fordelt helt ligeligt?",
      bodyDa:
        "Vi lægger først alle kuglerne sammen: 2+4+6+8+10=30 kugler i alt. Der er 5 beholdere, så vi dividerer 30 med 5 og får 6. Middelværdien er 6.\n\n" +
        "Fordeler vi faktisk kuglerne ligeligt (flytter fra de mest fyldte til de mindst fyldte beholdere), ender hver beholder netop med 6 kugler — vi har hverken tilføjet eller fjernet kugler, blot fordelt dem.\n\n" +
        "Et andet eksempel: 2, 4, 7, 9 — sum=22, n=4, middelværdi=22/4=5,5. Ingen af de fire observationer er selv 5,5, men det gør ikke noget — middelværdien behøver ikke forekomme i datasættet; den beskriver den ligelige fordeling af summen.\n\n" +
        "Vigtigt: alle observationer tælles med, også nuller. Datasættet 0, 2, 4 har sum 6, og vi dividerer med 3 (ikke 2), så middelværdien er 2.\n\n" +
        "Prøv selv: 3, 5, 7 — sum=15, n=3, middelværdi=5.",
    },
    reasoningCheck: {
      promptDa: "Et datasæt er 2, 4, 7, 9. En elev beregner middelværdien til 5,5 og siger derefter: 'Det kan ikke være rigtigt, for 5,5 står slet ikke i datasættet.' Har eleven ret i, at noget er galt?",
      options: [
        {
          id: "no-mean-need-not-be-in-dataset",
          textDa: "Nej — middelværdien behøver IKKE være en værdi, der faktisk forekommer i datasættet. Den beskriver, hvilken værdi hver observation ville have, hvis summen blev fordelt helt ligeligt, og det kan sagtens give et tal, ingen enkelt observation selv har",
          isCorrect: true,
        },
        { id: "yes-mean-must-be-in-dataset", textDa: "Ja, en korrekt beregnet middelværdi skal altid være én af de observerede værdier", isCorrect: false },
        { id: "no-but-only-for-odd-counts", textDa: "Nej, men kun fordi datasættet her har et lige antal observationer — ved ulige antal skal middelværdien være en af observationerne", isCorrect: false },
      ],
      explanationDa:
        "Middelværdien er summen af observationerne divideret med deres antal — en ren aritmetisk beregning, der intet krav stiller om, at resultatet skal matche en af de konkrete observerede værdier. Her er (2+4+7+9)/4=22/4=5,5, og det er det korrekte, fuldt gyldige svar, selvom ingen af de fire tal 2, 4, 7 eller 9 selv er 5,5. Dette gælder helt uafhængigt af, om datasættet har et lige eller ulige antal observationer.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-19-08",
    familyId: "statistics-basics.frequency-table.v1",
    generatorVersion: "statistics-basics-frequency-table-v1",
    workedExample: {
      problemDa: "En hyppighedstabel viser antal børn i ti familier: 0 børn→1 familie, 1 barn→3 familier, 2 børn→4 familier, 3 børn→2 familier. Beregn det gennemsnitlige antal børn pr. familie direkte fra tabellen.",
      bodyDa:
        "Vi ganger hver observationsværdi med sin egen hyppighed: 0·1=0, 1·3=3, 2·4=8, 3·2=6. Vi lægger produkterne sammen: 0+3+8+6=17 — de ti familier har tilsammen 17 børn.\n\n" +
        "Vi dividerer med SUMMEN AF HYPPIGHEDERNE (1+3+4+2=10 familier, ikke antallet af rækker i tabellen, som er 4): middelværdi = 17/10 = 1,7 børn pr. familie.\n\n" +
        "Det betyder ikke, at én bestemt familie har 1,7 børn — det er den værdi, der ville give samme samlede antal børn, hvis de blev fordelt helt ligeligt på alle ti familier.\n\n" +
        "Advarsel mod en typisk fejl: tager man blot gennemsnittet af de FIRE forskellige værdier (0+1+2+3)/4=1,5, giver det et FORKERT, uvægtet resultat — det ignorerer, at hyppighederne er forskellige (fx vejer værdien 2 fire gange så meget som værdien 0).\n\n" +
        "Prøv selv: to personer har værdien 4, og tre har værdien 6 — (4·2+6·3)/(2+3)=(8+18)/5=26/5=5,2.",
    },
    reasoningCheck: {
      promptDa: "En hyppighedstabel har værdierne 0,1,2,3 med hyppighederne 1,3,4,2. En elev beregner middelværdien som (0+1+2+3)/4=1,5 i stedet for den vægtede metode. Hvad er fejlen?",
      options: [
        {
          id: "unweighted-ignores-frequencies",
          textDa: "Eleven har taget det simple (uvægtede) gennemsnit af de FIRE forskellige værdier, uden at tage hensyn til, hvor mange gange hver værdi faktisk forekommer — den korrekte metode ganger hver værdi med sin egen hyppighed, lægger sammen, og dividerer med SUMMEN af hyppighederne (her 17/10=1,7), ikke med antallet af rækker (4)",
          isCorrect: true,
        },
        { id: "no-1.5-correct", textDa: "Der er ingen fejl — 1,5 er det korrekte gennemsnitlige antal børn pr. familie", isCorrect: false },
        { id: "should-divide-by-sum-of-values", textDa: "Fejlen er, at eleven skulle have divideret summen af hyppighederne med summen af værdierne i stedet", isCorrect: false },
      ],
      explanationDa:
        "Det uvægtede gennemsnit af de fire FORSKELLIGE værdier (0,1,2,3) behandler hver værdi, som om den forekom lige mange gange — men her har værdien 2 hyppighed 4, mens værdien 0 kun har hyppighed 1, så de bør ikke veje lige meget i gennemsnittet. Den korrekte, VÆGTEDE metode ganger hver værdi med sin egen hyppighed (0·1=0, 1·3=3, 2·4=8, 3·2=6), lægger produkterne sammen (17), og dividerer med summen af hyppighederne, altså det samlede antal familier (10) — hvilket giver det korrekte svar 1,7, ikke 1,5.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-19-09",
    familyId: "statistics-basics.describe-dataset.v1",
    generatorVersion: "statistics-basics-describe-dataset-v1",
    workedExample: {
      problemDa: "Find medianen af tallene 9, 3, 11, 1 og 7. Find derefter medianen af 12, 2, 8, 4, 10 og 6.",
      bodyDa:
        "Første datasæt (5 observationer, ulige antal): sorteret 1, 3, 7, 9, 11. Vi fjerner ét kort fra hver ende ad gangen (1 og 11, så 3 og 9) — tilbage i midten er 7. Ved et ULIGE antal observationer er medianen den ene midterste.\n\n" +
        "Andet datasæt (6 observationer, lige antal): sorteret 2, 4, 6, 8, 10, 12. De to midterste (nummer 3 og 4) er 6 og 8. Ved et LIGE antal observationer er medianen gennemsnittet af de to midterste: (6+8)/2=7.\n\n" +
        "Bemærk: i dette andet eksempel forekommer 7 slet ikke i datasættet — medianen kan godt ligge MELLEM to observationsværdier, når antallet er lige.\n\n" +
        "Ved gentagelser (fx 1, 3, 3, 3, 8) fjernes gentagelserne IKKE, før medianen findes — den tredje observation er 3, så medianen er 3.\n\n" +
        "Prøv selv: 5, 9, 2, 6 sorteres til 2, 5, 6, 9 — medianen er (5+6)/2=5,5.",
    },
    reasoningCheck: {
      promptDa: "Et datasæt med gentagelser er 1, 3, 3, 3, 8. En elev fjerner først gentagelserne ('for at gøre det simplere') og får 1, 3, 8, hvorefter medianen bliver 3 (den midterste af disse tre tal). Er fremgangsmåden korrekt, selvom svaret tilfældigvis stemmer?",
      options: [
        {
          id: "no-must-not-remove-duplicates",
          textDa: "Nej — man skal ALDRIG fjerne gentagelser, før man finder medianen. Her gav det tilfældigvis samme svar (3), men generelt ville det ændre, hvilken observation der reelt ligger i midten af den FULDE, sorterede række",
          isCorrect: true,
        },
        { id: "yes-duplicates-never-matter", textDa: "Ja, gentagelser har aldrig betydning for medianen, så man kan altid fjerne dem først", isCorrect: false },
        { id: "yes-but-only-for-odd-counts", textDa: "Ja, det er korrekt metode, men kun når det oprindelige antal observationer er ulige", isCorrect: false },
      ],
      explanationDa:
        "Medianen afhænger af den ENKELTE observations PLACERING i den fulde, sorterede række — gentagelser er reelle, separate observationer, der hver optager deres egen plads i rækken. Her gav det ved et tilfælde samme svar, fordi placeringen af den midterste observation ikke forskød sig efter at have fjernet gentagelserne — men generelt ændrer det ANTALLET af observationer (fra 5 til 3 her) og dermed, hvilken plads der er 'midten', hvilket typisk ville give et forkert resultat for et andet datasæt.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-19-10",
    familyId: "statistics-basics.mean-vs-median.v1",
    generatorVersion: "statistics-basics-mean-vs-median-v1",
    workedExample: {
      problemDa: "Fem månedlige lønninger (tusinde kroner) er 20, 22, 24, 26 og 28. Beregn middelværdi og median. Erstat derefter 28 med 108, og gentag begge beregninger.",
      bodyDa:
        "Oprindeligt datasæt: sum=20+22+24+26+28=120, middelværdi=120/5=24. Medianen (den tredje, midterste observation i den sorterede række) er også 24 — de to mål er ens her.\n\n" +
        "Erstattes 28 med 108: nyt datasæt 20, 22, 24, 26, 108. Ny sum=20+22+24+26+108=200, ny middelværdi=200/5=40 — middelværdien er steget markant, fordi den ekstreme værdi indgår direkte i summen.\n\n" +
        "Medianen derimod: den tredje, midterste observation i den sorterede række er STADIG 24 — uændret. Den ændrede observation var allerede den største, og dens PLACERING sidst i rækken ændrer sig ikke, uanset hvor meget større den bliver.\n\n" +
        "Middelværdien bruger alle tallenes STØRRELSE, mens medianen kun bruger deres PLACERING — det er derfor medianen ofte er mere robust over for ekstreme observationer.\n\n" +
        "Prøv selv: ventetider 4, 5, 6, 7, 28 minutter — medianen er 6, men middelværdien (sum=50, n=5) er 10 — den lange ventetid trækker kun gennemsnittet op.",
    },
    reasoningCheck: {
      promptDa: "Fem lønninger 20,22,24,26,28 (tusinde kr.) har både middelværdi og median lig med 24. Den højeste løn ændres til 500 (de øvrige fire er uændrede). Hvilket af de to mål ændrer sig som følge af denne ene ændring?",
      options: [
        {
          id: "only-mean-changes",
          textDa: "Kun middelværdien ændrer sig (den stiger markant, fordi 500 indgår direkte i summen) — medianen forbliver 24, fordi den ændrede løn stadig blot er den største observation, og dens plads i den sorterede række er uændret",
          isCorrect: true,
        },
        { id: "both-change-equally", textDa: "Begge mål ændrer sig lige meget, fordi begge beskriver det samme datasæt", isCorrect: false },
        { id: "only-median-changes", textDa: "Kun medianen ændrer sig, fordi den altid reagerer på den største observation", isCorrect: false },
      ],
      explanationDa:
        "Middelværdien afhænger af SUMMEN af alle observationer, så enhver ændring i én enkelt værdi (her fra 28 til 500) forplanter sig direkte til middelværdien. Medianen afhænger derimod kun af, HVILKEN PLADS hver observation indtager i den sorterede række — den ændrede løn var allerede den største (sidste plads) før ændringen, og den forbliver den største (stadig sidste plads) efter ændringen, så medianen (den midterste observation, uændret 24) slet ikke påvirkes af, HVOR MEGET større den yderste observation bliver.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-19-12",
    familyId: "statistics-quartiles.quartile-set.v1",
    generatorVersion: "statistics-quartiles-quartile-set-v1",
    workedExample: {
      problemDa: "Ti observationer, allerede sorteret: 1, 2, 4, 4, 6, 8, 9, 11, 13, 14. Find kvartilsættet (Q1, m, Q3).",
      bodyDa:
        "Der er ti observationer (lige antal), så vi deler datasættet i to lige store halvdele på fem observationer hver, uden at udelade nogen: nederste halvdel 1, 2, 4, 4, 6 og øverste halvdel 8, 9, 11, 13, 14.\n\n" +
        "Medianen m er gennemsnittet af de to midterste observationer i hele datasættet (nummer 5 og 6): de to halvdeles egne 'grænse-tal' 6 og 8, så m=(6+8)/2=7.\n\n" +
        "Nedre kvartil Q1 er medianen af den nederste halvdel 1, 2, 4, 4, 6 — fem tal (ulige antal), så Q1 er simpelthen det midterste af dem: Q1=4.\n\n" +
        "Øvre kvartil Q3 er medianen af den øverste halvdel 8, 9, 11, 13, 14 — også fem tal, så Q3 er det midterste: Q3=11.\n\n" +
        "Kvartilsættet skrives i parentes i rækkefølgen (Q1, m, Q3) = (4, 7, 11).\n\n" +
        "Prøv selv: 2, 4, 6, 8, 10, 12 (6 observationer) — m=7, Q1=4, Q3=10 → kvartilsæt (4,7,10).",
    },
    reasoningCheck: {
      promptDa: "Et kvartilsæt skrives som (4, 7, 11). En elev bytter om og skriver i stedet (7, 4, 11), fordi medianen 'er det vigtigste tal og derfor bør stå først'. Er rækkefølgen korrekt?",
      options: [
        {
          id: "no-fixed-order-q1-median-q3",
          textDa: "Nej — kvartilsættets rækkefølge er altid FAST: nedre kvartil (Q1) først, derefter medianen, og til sidst øvre kvartil (Q3). Rækkefølgen følger de tre tals plads i den sorterede fordeling (Q1 ligger lavest, Q3 ligger højst), ikke en vurdering af, hvilket tal der er 'vigtigst'",
          isCorrect: true,
        },
        { id: "yes-order-is-flexible", textDa: "Ja, rækkefølgen er ligegyldig, så længe alle tre tal er med", isCorrect: false },
        { id: "yes-median-always-first", textDa: "Ja, medianen skal altid stå først, fordi den er det centrale mål", isCorrect: false },
      ],
      explanationDa:
        "Kvartilsættets rækkefølge (Q1, m, Q3) er en fast konvention, der afspejler de tre værdiers egen plads i den sorterede fordeling: Q1 ligger lavest (i den nederste fjerdedel), medianen ligger i midten, og Q3 ligger højst (i den øverste fjerdedel). At bytte om på rækkefølgen, uanset begrundelsen, gør notationen tvetydig for en læser, der forventer den faste rækkefølge — selv hvis de rigtige TAL er med, er den skrevne rækkefølge en del af den korrekte notation.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-19-13",
    familyId: "statistics-quartiles.quartile-set.v1",
    generatorVersion: "statistics-quartiles-quartile-set-v1",
    workedExample: {
      problemDa: "Ni ventetider i minutter: 2, 4, 5, 6, 8, 10, 12, 14, 20. Find det udvidede kvartilsæt (min, Q1, m, Q3, max).",
      bodyDa:
        "Mindsteværdien (min) er 2, og størsteværdien (max) er 20 — de to yderpunkter i den sorterede række.\n\n" +
        "Der er ni observationer (ulige antal), så medianen er den femte: 8 minutter.\n\n" +
        "Nederste halvdel (uden den centrale observation 8): 2, 4, 5, 6. Q1 er gennemsnittet af de to midterste: (4+5)/2=4,5.\n\n" +
        "Øverste halvdel: 10, 12, 14, 20. Q3 er gennemsnittet af de to midterste: (12+14)/2=13.\n\n" +
        "Det udvidede kvartilsæt skrives i rækkefølgen (min, Q1, m, Q3, max) = (2; 4,5; 8; 13; 20).\n\n" +
        "Det almindelige kvartilsæt (Q1,m,Q3) indeholder kun de tre MIDTERSTE af disse fem værdier — det udvidede sæt tilføjer min og max, så man også kan beskrive hele spændet i observationerne, ikke kun midten.",
    },
    reasoningCheck: {
      promptDa: "Et udvidet kvartilsæt for ni observationer er (2; 4,5; 8; 13; 20). En elev siger: 'Så er der præcis to observationer, der er mindre end 4,5, og præcis to, der er større end 13.' Er den konklusion sikker ud fra det udvidede kvartilsæt alene?",
      options: [
        {
          id: "no-cannot-determine-exact-counts-from-summary-alone",
          textDa: "Nej — det udvidede kvartilsæt fortæller, HVOR de fem sammenfattende værdier ligger, men ikke nødvendigvis det nøjagtige antal observationer i hvert interval, især hvis der er gentagelser i datasættet. Flere observationer kan ligge præcis på eller tæt ved en kvartilgrænse",
          isCorrect: true,
        },
        { id: "yes-always-exact-counts", textDa: "Ja, det udvidede kvartilsæt garanterer altid et nøjagtigt antal observationer i hvert interval mellem de fem værdier", isCorrect: false },
        { id: "no-cannot-say-anything-about-counts", textDa: "Nej, det udvidede kvartilsæt siger slet ingenting om, hvor mange observationer der ligger i et givet interval", isCorrect: false },
      ],
      explanationDa:
        "Det udvidede kvartilsæt sammenfatter en fordeling i fem tal, men er netop en SAMMENFATNING — det viser ikke de enkelte observationer. Med få observationer eller gentagelser er andelene omkring kvartilerne ikke nødvendigvis præcis de 'forventede' brøkdele (fx 25% under Q1) — det kræver det fulde, oprindelige datasæt at afgøre nøjagtigt, hvor mange observationer der ligger i et givet interval. Kvartilsættet giver en god fornemmelse af fordelingens centrale placeringer og spænd, men ikke en garanteret optælling.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-19-14",
    familyId: "statistics-basics.describe-dataset.v1",
    generatorVersion: "statistics-basics-describe-dataset-v1",
    workedExample: {
      problemDa: "Fem planters højde i centimeter: 18, 12, 21, 16, 15. Find variationsbredden (VB).",
      bodyDa:
        "Sorteret: 12, 15, 16, 18, 21. Den mindste observation (min) er 12, og den største (max) er 21.\n\n" +
        "VB = max − min = 21 − 12 = 9 centimeter.\n\n" +
        "Bemærk: de tre MIDTERSTE observationer (15, 16, 18) bruges slet ikke i beregningen — variationsbredden handler kun om yderpunkterne.\n\n" +
        "Det gør VB simpel at beregne, men også meget følsom: erstattes 21 med 40 (de øvrige fire højder uændrede), bliver den nye VB=40−12=28 — den er blevet 19 centimeter større, selvom kun ÉN observation er ændret.\n\n" +
        "To datasæt kan have samme VB, selvom de midterste observationer ligger helt forskelligt: 1,2,3,4,9 og 1,8,8,8,9 har begge VB=9−1=8, men deres fordelinger er meget forskellige.\n\n" +
        "Ved negative tal (fx temperaturer −4, −1, 2, 5): VB=5−(−4)=5+4=9 — at trække et negativt tal fra svarer til at lægge det tilsvarende positive tal til.",
    },
    reasoningCheck: {
      promptDa: "To datasæt har begge variationsbredde 8: datasæt A er 1,2,3,4,9 og datasæt B er 1,8,8,8,9. En elev konkluderer: 'De to datasæt må være stort set ens, siden variationsbredden er den samme.' Er den konklusion rimelig?",
      options: [
        {
          id: "no-range-ignores-middle-values",
          textDa: "Nej — variationsbredden bruger KUN de to yderpunkter (min og max) og siger intet om, hvordan de midterste observationer er fordelt. Her ligger A's midterste værdier spredt (2,3,4), mens B's midterste værdier er klumpet sammen (8,8,8) — to meget forskellige fordelinger med samme VB",
          isCorrect: true,
        },
        { id: "yes-same-range-same-distribution", textDa: "Ja, samme variationsbredde betyder, at de to datasæt har samme fordeling af observationer", isCorrect: false },
        { id: "no-but-ranges-must-be-wrong", textDa: "Nej, og det betyder, at variationsbredden må være forkert beregnet for mindst ét af datasættene", isCorrect: false },
      ],
      explanationDa:
        "Variationsbredden (VB=max−min) bruger udelukkende de to yderpunkter i et datasæt — den siger intet om, hvor de ØVRIGE observationer ligger imellem dem. Her har A (1,2,3,4,9) observationer spredt nogenlunde jævnt mellem yderpunkterne, mens B (1,8,8,8,9) har tre observationer klumpet tæt ved den øvre ende. De to fordelinger er markant forskellige, selvom begge tilfældigvis giver samme VB (9−1=8). Det er netop derfor, variationsbredden alene 'ikke fortæller hele historien' om en fordeling.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-19-15",
    familyId: "statistics-quartiles.quartile-set.v1",
    generatorVersion: "statistics-quartiles-quartile-set-v1",
    workedExample: {
      problemDa: "Et boksplot over ventetider har Q1=4 og Q3=12 minutter. Find kvartilbredden (KB).",
      bodyDa:
        "KB = Q3 − Q1 = 12 − 4 = 8 minutter.\n\n" +
        "På figuren er dette præcis længden af selve boksen, målt langs tallinjen — kvartilbredden beskriver spredningen blandt de midterste cirka 50% af observationerne, modsat variationsbredden, der beskriver HELE spændet.\n\n" +
        "Sammenlign med et andet boksplot: Q1=6, median=7, Q3=8 — her er KB=8−6=2 minutter. Begge datasæt kan have samme median (7), men det andet har en langt smallere boks — dets centrale observationer ligger tættere sammen.\n\n" +
        "En vigtig pointe: ændres kun den STØRSTE observation markant (fx fra 12 til 100 i et datasæt med Q1=3,5 og Q3=9,5), forbliver Q1 og Q3 UÆNDREDE, så kvartilbredden forbliver den samme (9,5−3,5=6) — selvom variationsbredden ville blive meget større. Det viser, hvorfor kvartilbredden ofte er nyttig ved siden af variationsbredden: den fokuserer på midten af fordelingen, ikke kun yderpunkterne.\n\n" +
        "Prøv selv: Q1=18, Q3=25 — KB=25−18=7. Medianen bruges IKKE i selve KB-beregningen.",
    },
    reasoningCheck: {
      promptDa: "Et datasæt har Q1=3,5 og Q3=9,5, så KB=6. Den største observation ændres fra 12 til 100 (de øvrige observationer, inklusive Q1 og Q3's egne, er uændrede). Ændrer kvartilbredden sig?",
      options: [
        {
          id: "no-kb-unaffected-by-extreme-max",
          textDa: "Nej — kvartilbredden er helt uændret (stadig 6), fordi Q1 og Q3 kun afhænger af de observationer, der ligger i den nederste og øverste fjerdedel, ikke af selve den yderste observations størrelse. Variationsbredden ville derimod ændre sig markant",
          isCorrect: true,
        },
        { id: "yes-kb-increases-with-max", textDa: "Ja, kvartilbredden stiger markant, fordi den største observation indgår direkte i Q3-beregningen", isCorrect: false },
        { id: "yes-but-only-slightly", textDa: "Ja, men kun en smule, fordi Q3 reagerer svagere på ekstreme værdier end variationsbredden gør", isCorrect: false },
      ],
      explanationDa:
        "Q3 er medianen af den ØVERSTE halvdel af observationerne — den afhænger af, HVOR i den sorterede række denne halvdels midterste observation(er) ligger, ikke af, hvor stor den allerstørste observation i hele datasættet er. At gøre den største observation endnu større ændrer ikke dens PLACERING (den er stadig den sidste, største observation), og derfor ændrer det heller ikke Q3 (eller Q1). Kvartilbredden (KB=Q3−Q1) forbliver derfor fuldstændig uændret, selvom variationsbredden (max−min) i samme situation ville stige markant — netop den robusthed, der gør kvartilbredden nyttig som et supplerende spredningsmål.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-19-16",
    familyId: "statistics-quartiles.outlier-classification.v1",
    generatorVersion: "statistics-quartiles-outlier-classification-v1",
    workedExample: {
      problemDa: "Ni ventetider i minutter: 1, 2, 2, 3, 4, 5, 6, 7, 30. Er observationen 30 en outlier, efter formelsamlingens kriterium?",
      bodyDa:
        "Medianen (den femte, midterste observation) er 4. Nederste halvdel: 1, 2, 2, 3 — Q1 er gennemsnittet af de to midterste, (2+2)/2=2. Øverste halvdel: 5, 6, 7, 30 — Q3 er gennemsnittet af de to midterste, (6+7)/2=6,5.\n\n" +
        "Kvartilbredden KB=Q3−Q1=6,5−2=4,5. Vi ganger KB med 1,5: 1,5·4,5=6,75.\n\n" +
        "Nedre outliergrænse = Q1−6,75 = 2−6,75 = −4,75. Øvre outliergrænse = Q3+6,75 = 6,5+6,75 = 13,25.\n\n" +
        "Observationen 30 er STØRRE end den øvre grænse (13,25), så 30 ER en outlier. Alle de øvrige observationer ligger mellem de to grænser og er derfor ikke outliers.\n\n" +
        "Bemærk: en observation PRÆCIS på en grænse er IKKE en outlier efter denne regel — kriteriet bruger 'strengt mindre/større end', ikke 'mindre end eller lig med'. At 30 er en outlier betyder desuden ikke automatisk, at den er en fejlmåling — det kan være en ægte, usædvanlig lang ventetid, som kræver nærmere undersøgelse, ikke automatisk sletning.",
    },
    reasoningCheck: {
      promptDa: "En observation ligger PRÆCIS på den beregnede øvre outliergrænse (Q3+1,5·KB). Er denne observation en outlier efter formelsamlingens regel?",
      options: [
        {
          id: "no-must-be-strictly-beyond",
          textDa: "Nej — reglen kræver, at observationen ligger STRENGT over grænsen (større end, ikke større end eller lig med). En observation præcis på grænsen er derfor ikke en outlier efter dette kriterium",
          isCorrect: true,
        },
        { id: "yes-boundary-counts-as-outlier", textDa: "Ja, en observation præcis på grænsen tæller også som en outlier", isCorrect: false },
        { id: "depends-on-rounding", textDa: "Det afhænger af, hvordan grænseværdien er afrundet", isCorrect: false },
      ],
      explanationDa:
        "Formelsamlingens kriterium er formuleret med en STRENG ulighed: en observation er en outlier, hvis den er MINDRE end den nedre grænse eller STØRRE end den øvre grænse — ikke 'mindre end eller lig med'/'større end eller lig med'. En observation, der lander præcis på en af de to grænser, opfylder derfor ikke betingelsen og klassificeres ikke som en outlier. Det er et bevidst valg i definitionen, ikke en tilfældighed, og det er vigtigt at anvende uligheden strengt, netop ved grænsetilfælde.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-19-19",
    familyId: "statistics-boxplot.read-and-interpret.v1",
    generatorVersion: "statistics-boxplot-read-and-interpret-v1",
    workedExample: {
      problemDa: "Et boksplot over skostørrelser i en klasse viser: min=35, Q1=38, median=40, Q3=42, max=45. Find kvartilbredde og variationsbredde, og vurder påstanden 'mindst halvdelen af eleverne har skostørrelse 40 eller derunder'.",
      bodyDa:
        "Kvartilbredde (KB) = Q3−Q1 = 42−38 = 4 skostørrelser. Variationsbredde (VB) = max−min = 45−35 = 10 skostørrelser.\n\n" +
        "Påstanden 'mindst halvdelen har skostørrelse 40 eller derunder' er SAND, fordi medianen netop er 40, og medianen er per definition den værdi, hvor mindst halvdelen af observationerne ligger på eller under den. Det betyder ikke nødvendigvis, at PRÆCIS halvdelen ligger strengt under 40 — flere elever kan have netop den skostørrelse.\n\n" +
        "En anden, mere forsigtig påstand: 'omkring den centrale halvdel ligger mellem 38 og 42' er en naturlig fortolkning af kvartilerne, men ved gentagne værdier er det ikke nødvendigvis EKSAKT halvdelen, der ligger i dette interval.\n\n" +
        "Hvad kan vi IKKE sige ud fra boksplottet alene? Vi kan ikke afgøre, hvor mange elever der har PRÆCIS størrelse 41, og vi kan ikke aflæse gennemsnittet eller det samlede antal elever direkte — et boksplot er en sammenfatning af fem tal, ikke en liste over alle observationer.",
    },
    reasoningCheck: {
      promptDa: "Et boksplot viser medianen 40 for en klasses skostørrelser. En elev konkluderer: 'Så er der PRÆCIS lige mange elever med skostørrelse under 40 som over 40.' Er den konklusion sikker?",
      options: [
        {
          id: "no-ties-can-break-exact-half",
          textDa: "Nej — medianen garanterer kun, at MINDST halvdelen ligger på eller under den, og mindst halvdelen ligger på eller over den. Har flere elever netop skostørrelse 40, er antallet strengt under og strengt over ikke nødvendigvis lige stort",
          isCorrect: true,
        },
        { id: "yes-median-guarantees-exact-split", textDa: "Ja, medianen garanterer altid en præcis 50/50-fordeling over og under sig selv", isCorrect: false },
        { id: "no-median-says-nothing-about-split", textDa: "Nej, medianen siger slet ingenting om, hvor mange der ligger over eller under den", isCorrect: false },
      ],
      explanationDa:
        "Medianens egentlige garanti er, at MINDST halvdelen af observationerne ligger på eller under den, og MINDST halvdelen ligger på eller over den — det er en svagere påstand end en PRÆCIS 50/50-opdeling. Har flere elever netop skostørrelse 40 (samme værdi som medianen), tæller disse elever hverken rent 'under' eller rent 'over' i en streng forstand, og den faktiske fordeling af elever med skostørrelse strengt under 40 versus strengt over 40 behøver derfor ikke være nøjagtig lige stor.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-19-20",
    familyId: "statistics-boxplot.compare-two.v1",
    generatorVersion: "statistics-boxplot-compare-two-v1",
    workedExample: {
      problemDa: "To klassers rejsetid til skole (minutter): Klasse A har min=5,Q1=10,median=15,Q3=20,max=30. Klasse B har min=8,Q1=18,median=20,Q3=22,max=35. Sammenlign de to klasser.",
      bodyDa:
        "Medianer: A=15, B=20. Klasse B's median er 5 minutter større — den midterste placering i rejsetidsfordelingen ligger højere i B.\n\n" +
        "Kvartilbredder: A har Q3−Q1=20−10=10 minutter. B har Q3−Q1=22−18=4 minutter. Klasse A's boks er bredere — de CENTRALE rejsetider spreder sig mere i A end i B.\n\n" +
        "Variationsbredder: A har max−min=30−5=25 minutter. B har max−min=35−8=27 minutter. Klasse B har faktisk en LIDT STØRRE variationsbredde, selvom dens kvartilbredde er mindre — de to spredningsmål beskriver forskellige dele af fordelingen og kan give modsatrettede svar.\n\n" +
        "Kan vi sige, at ALLE elever i B bruger længere tid end ALLE elever i A? Nej — minimum i B (8) er mindre end maksimum i A (30), så områderne overlapper. En større median betyder ikke, at hver eneste observation er større.\n\n" +
        "Samlet konklusion: B har en højere median, A har størst kvartilbredde, men B har alligevel størst variationsbredde — det er mere præcist end blot at sige, at én klasse har 'større spredning'.",
    },
    reasoningCheck: {
      promptDa: "Klasse A har kvartilbredde 10 minutter, klasse B har kvartilbredde 4 minutter. En elev konkluderer: 'Så må klasse A også have den største variationsbredde.' Er den konklusion sikker?",
      options: [
        {
          id: "no-kb-and-vb-can-disagree",
          textDa: "Nej — kvartilbredde og variationsbredde beskriver forskellige dele af fordelingen (midten mod hele spændet) og kan give MODSATTE svar på, hvilken klasse der har størst spredning. Man skal beregne dem hver for sig, ikke antage, at den ene følger af den anden",
          isCorrect: true,
        },
        { id: "yes-kb-determines-vb", textDa: "Ja, den klasse med størst kvartilbredde har altid også den største variationsbredde", isCorrect: false },
        { id: "no-but-only-rarely-disagree", textDa: "Nej, men i praksis stemmer de to mål næsten altid overens, så det er en rimelig antagelse", isCorrect: false },
      ],
      explanationDa:
        "Kvartilbredde og variationsbredde måler to forskellige ting: kvartilbredden beskriver spredningen blandt de CENTRALE cirka 50% af observationerne (Q3−Q1), mens variationsbredden beskriver HELE spændet (max−min), inklusive de yderste, mest ekstreme observationer. De to mål er beregnet ud fra forskellige dele af den sorterede fordeling og kan derfor sagtens give modsatte svar — netop som i manuskriptets eget eksempel, hvor klasse A har størst kvartilbredde (10 mod 4), men klasse B alligevel har den største variationsbredde (27 mod 25). Man må beregne og sammenligne dem hver for sig, ikke antage, at den ene bestemmer den anden.",
    },
  },
];

runFreshLessonSeedBatch(FRESH_SEEDS);
