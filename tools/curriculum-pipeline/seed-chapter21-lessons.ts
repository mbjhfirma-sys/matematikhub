/**
 * "CONTINUED CURRICULUM DEVELOPMENT" directive — chapter 21
 * (Kombinatorik)'s own worked examples and reasoning checks, for the 9
 * computational lessons whose families were built and approved this
 * session (HF-MAT-C-21-03 through 21-09, and 21-11, 21-12). HF-MAT-C-
 * 21-01/21-02/21-10 are content-only — seeded separately via
 * `seed-chapter21-manual.ts`.
 *
 * Every worked-example number below is copied directly from that
 * lesson's own manuscript (Mathhub_Complete_Curriculum_Package/
 * lessons/21.json), not invented.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter21-lessons.ts [--dry-run]
 */
import { runFreshLessonSeedBatch, type FreshLessonSeed } from "./migration-engine";

const FRESH_SEEDS: FreshLessonSeed[] = [
  {
    catalogueCode: "HF-MAT-C-21-03",
    familyId: "combinatorics.counting-principles.v1",
    generatorVersion: "combinatorics-counting-principles-v1",
    workedExample: {
      problemDa: "Et menukort har 4 forskellige salater og 3 forskellige supper. Du må vælge én ret i alt, enten en salat eller en suppe. Hvor mange muligheder har du?",
      bodyDa:
        "De 4 salater og de 3 supper er to adskilte (disjunkte) grupper — du skal IKKE vælge én fra hver, kun én ret i alt, fra enten den ene gruppe eller den anden.\n\n" +
        "Additionsprincippet: m+n, hvor m=4 (salater) og n=3 (supper). 4+3=7 mulige valg.\n\n" +
        "Hvorfor er det vigtigt, at grupperne ikke overlapper? Forestil dig i stedet 4 elever, der spiller fodbold, og 3 elever, der spiller håndbold, hvor én elev spiller BEGGE dele. Lægger vi 4+3=7 sammen, tæller vi den fælles elev to gange — der er i virkeligheden kun 6 forskellige elever, der spiller mindst én af sportsgrenene. Den simple regel m+n forudsætter, at mulighederne er forskellige (disjunkte).\n\n" +
        "Havde opgaven i stedet bedt om én salat OG én suppe (begge dele), skulle vi have brugt multiplikationsprincippet: 4·3=12.",
    },
    reasoningCheck: {
      promptDa: "En butik har 5 blå og 6 grønne penalhuse. Du må vælge ét penalhus. En elev regner 5·6=30. En anden regner 5+6=11. Hvem har ret, og hvorfor?",
      options: [
        {
          id: "addition-is-correct",
          textDa: "Den elev, der regnede 5+6=11, har ret — der skal kun vælges ÉT penalhus i alt, fra enten de blå eller de grønne (to disjunkte grupper), og det kalder på additionsprincippet",
          isCorrect: true,
        },
        { id: "multiplication-is-correct", textDa: "Den elev, der regnede 5·6=30, har ret — man skal altid gange antallet af muligheder for hver farve sammen", isCorrect: false },
        { id: "both-wrong-should-subtract", textDa: "Ingen af dem har ret — det korrekte regnestykke er 6−5=1", isCorrect: false },
      ],
      explanationDa:
        "Opgaven beder om at vælge ÉT penalhus i alt — ikke ét blåt OG ét grønt. De blå og de grønne penalhuse er to disjunkte (ikke-overlappende) grupper, og man vælger fra enten den ene eller den anden. Det er netop additionsprincippets situation: m+n=5+6=11. Multiplikationsprincippet (5·6=30) ville i stedet svare til en situation, hvor man skulle vælge ÉT blåt OG ÉT grønt penalhus samtidig (fx hvis man skulle have to penalhuse, ét i hver farve) — en helt anden opgave end den, der er stillet her.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-21-04",
    familyId: "combinatorics.counting-principles.v1",
    generatorVersion: "combinatorics-counting-principles-v1",
    workedExample: {
      problemDa: "Et menukort har 3 hovedretter og 4 desserter. En menu består af præcis én hovedret og én dessert. Hvor mange forskellige menuer er der? Og hvis der også skal vælges én af 2 drikkevarer til hver menu?",
      bodyDa:
        "Hver af de 3 hovedretter kan kombineres med hver af de 4 desserter (alle kombinationer er tilladt, og antallet af desserter er det SAMME uanset hvilken hovedret, der vælges — det er netop det, multiplikationsprincippet kræver).\n\n" +
        "Multiplikationsprincippet: m·n, hvor m=3 og n=4. 3·4=12 forskellige menuer.\n\n" +
        "Tilføjer vi 2 drikkevarer, der begge kan vælges til alle 12 menuer, ganger vi igen: 3·4·2=24 forskellige menuer i alt.\n\n" +
        "Hvad hvis den første hovedret kun kunne kombineres med 2 af de 4 desserter, mens de to andre hovedretter kunne kombineres med alle 4? Så er antallet af dessertmuligheder IKKE det samme for hver hovedret, og vi kan ikke bruge 3·4. I stedet skal vi lægge de FAKTISKE antal sammen for hver hovedret: 2+4+4=10 — additionsprincippet anvendt gren for gren, fordi multiplikationsprincippets forudsætning (fast antal) ikke er opfyldt.",
    },
    reasoningCheck: {
      promptDa: "En kode består af ét bogstav (A, B eller C) efterfulgt af ét ciffer (0-9). En elev regner 3+10=13 mulige koder. Er det korrekt?",
      options: [
        {
          id: "no-should-multiply",
          textDa: "Nej — en kode skal bestå af BÅDE ét bogstav OG ét ciffer (to delvalg efter hinanden, hvert bogstav kan kombineres med alle 10 cifre), så det kalder på multiplikationsprincippet: 3·10=30, ikke 3+10=13",
          isCorrect: true,
        },
        { id: "yes-13-is-correct", textDa: "Ja, 3+10=13 er korrekt, fordi der er 3+10=13 symboler at vælge imellem i alt", isCorrect: false },
        { id: "no-should-be-10-minus-3", textDa: "Nej, det korrekte regnestykke er i stedet 10−3=7", isCorrect: false },
      ],
      explanationDa:
        "En kode kræver, at man vælger BÅDE et bogstav OG et ciffer — det er to delvalg efter hinanden, og hvert af de 3 bogstaver kan frit kombineres med hvert af de 10 cifre (antallet af cifre er det samme, uanset hvilket bogstav der vælges). Det er netop multiplikationsprincippets situation: 3·10=30 forskellige koder. Additionsprincippet (3+10=13) ville i stedet svare til at vælge ENTEN ét bogstav ELLER ét ciffer, men kun ét symbol i alt — en helt anden opgave.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-21-05",
    familyId: "combinatorics.counting-principles.v1",
    generatorVersion: "combinatorics-counting-principles-v1",
    workedExample: {
      problemDa: "Et menukort har to typer tilbud: en sandwichmenu (én af 3 sandwiches og én af 2 drikkevarer) eller en suppemenu (én af 2 supper og én af 4 slags brød). Du vælger kun én af menutyperne. Hvor mange forskellige menuer er der i alt?",
      bodyDa:
        "Vi deler opgaven i to disjunkte grene: sandwichmenu ELLER suppemenu.\n\n" +
        "Inden i sandwichgrenen bruger vi multiplikationsprincippet: 3 sandwiches · 2 drikkevarer = 6 sandwichmenuer.\n\n" +
        "Inden i suppegrenen bruger vi også multiplikationsprincippet: 2 supper · 4 slags brød = 8 suppemenuer.\n\n" +
        "De to grene er disjunkte (du vælger kun én menutype), så vi lægger grenenes resultater sammen med additionsprincippet: 6+8=14 forskellige menuer i alt.\n\n" +
        "Hele regnestykket kan skrives 3·2+2·4. Regningsarternes hierarki siger, at vi ganger FØR vi lægger sammen: først 6 og 8, derefter 14. Vi ganger IKKE alle fire tal sammen (3·2·2·4=48) — det ville svare til at vælge en sandwich, en drik, en suppe OG et brød på samme tid, hvilket ikke er, hvad opgaven beder om.",
    },
    reasoningCheck: {
      promptDa: "I sandwich/suppe-opgaven (6 sandwichmenuer, 8 suppemenuer) regner en elev 3·2·2·4=48 i stedet for 3·2+2·4=14. Hvad er fejlen i elevens tankegang?",
      options: [
        {
          id: "multiplying-across-disjoint-branches",
          textDa: "Eleven ganger alle fire tal fra BEGGE grene sammen, som om man skulle vælge noget fra begge grene samtidig (en sandwich OG en suppe OG osv.) — men opgaven siger, at man kun vælger ÉN af de to menutyper. De to grenes resultater (6 og 8) skal derfor LÆGGES sammen, ikke ganges",
          isCorrect: true,
        },
        { id: "48-is-correct", textDa: "48 er faktisk det korrekte svar, fordi der er flere delvalg i alt", isCorrect: false },
        { id: "should-add-all-four", textDa: "Fejlen er i stedet, at eleven skulle have lagt alle fire tal sammen: 3+2+2+4=11", isCorrect: false },
      ],
      explanationDa:
        "At gange alle fire tal sammen (3·2·2·4=48) svarer til at vælge én sandwich, én drik, én suppe OG ét brød SAMTIDIG — men opgaven siger udtrykkeligt, at man kun vælger ÉN af de to menutyper (sandwichmenu ELLER suppemenu), ikke begge. Inden i hver gren ganger man rigtignok (multiplikationsprincippet: 3·2=6 og 2·4=8), men da de to grene er disjunkte og man kun vælger fra én af dem, skal deres FÆRDIGE resultater lægges sammen (additionsprincippet): 6+8=14. At blande multiplikation på tværs af disjunkte grene tæller kombinationer op, som slet ikke er mulige ifølge opgavens egne betingelser.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-21-06",
    familyId: "combinatorics.factorial.v1",
    generatorVersion: "combinatorics-factorial-v1",
    workedExample: {
      problemDa: "5 forskellige personer skal stå i en række. Hvor mange forskellige rækkefølger er der?",
      bodyDa:
        "På første plads kan vi vælge mellem alle 5 personer. Når én er valgt, er der 4 tilbage til anden plads, så 3 til tredje, 2 til fjerde, og 1 til sidste plads.\n\n" +
        "Multiplikationsprincippet: 5·4·3·2·1. Vi regner trin for trin: 5·4=20, 20·3=60, 60·2=120, 120·1=120.\n\n" +
        "Dette produkt skrives kort som 5! (5 fakultet). Generelt er n! = n·(n−1)·…·1, produktet af alle positive hele tal fra 1 til n.\n\n" +
        "Med 3 personer A, B, C er 3!=1·2·3=6, og vi kan liste alle 6 rækkefølger: ABC, ACB, BAC, BCA, CAB, CBA — tallet 6 stemmer.\n\n" +
        "1! er 1 (kun én måde at placere én person på én plads). 0! er per definition 1 — det svarer til, at der er præcis én måde at foretage et TOMT valg (placere eller vælge nul elementer).",
    },
    reasoningCheck: {
      promptDa: "En elev spørger: 'Hvorfor er 0! defineret som 1, når der jo ikke er noget at gange sammen?' Hvilket argument begrunder bedst, at 0!=1?",
      options: [
        {
          id: "recursive-consistency-argument",
          textDa: "Fordi n! = n·(n−1)! generelt, og 1!=1·0!. Da vi ved, at 1!=1, må 0! være 1, for at denne sammenhæng stemmer — og det svarer samtidig til, at der er præcis én måde at foretage et tomt valg på",
          isCorrect: true,
        },
        { id: "arbitrary-convention-no-reason", textDa: "Det er en helt vilkårlig konvention uden nogen egentlig begrundelse — matematikere har bare valgt at sige det", isCorrect: false },
        { id: "because-0-times-anything-is-0", textDa: "Fordi 0 gange et hvilket som helst tal giver 0, og derfor må 0! også være 0", isCorrect: false },
      ],
      explanationDa:
        "Fakultet er bygget op af den rekursive sammenhæng n!=n·(n−1)! — fx 5!=5·4!, 4!=4·3!, og så videre. Følger vi denne sammenhæng helt ned, får vi 1!=1·0!. Vi ved allerede, at 1!=1 (der er netop én måde at placere én person på én plads), så for at ligningen 1=1·0! skal stemme, MÅ 0! være 1. Dette passer også godt med den intuitive forklaring: der er præcis én måde at foretage et tomt valg på (at vælge eller placere nul elementer) — nemlig slet ikke at gøre noget. Denne definition er ikke vilkårlig; den er netop det, der gør kombinationsformlen (og andre fakultetsbaserede formler) til at virke korrekt også i randtilfældene r=0 og r=n.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-21-07",
    familyId: "combinatorics.permutation-vs-combination.v1",
    generatorVersion: "combinatorics-permutation-vs-combination-v1",
    workedExample: {
      problemDa: "4 personer: Anna, Bo, Clara, David. Hvor mange måder kan man (a) vælge 2 til et udvalg (samme rolle), og (b) vælge en formand og en næstformand blandt de samme 4?",
      bodyDa:
        "(a) Udvalg: Anna og Bo er samme udvalg som Bo og Anna — rækkefølgen betyder ikke noget. Systematisk optælling giver parrene: (Anna,Bo), (Anna,Clara), (Anna,David), (Bo,Clara), (Bo,David), (Clara,David) — 6 forskellige udvalg.\n\n" +
        "(b) Formand+næstformand: Anna som formand og Bo som næstformand er IKKE det samme som Bo som formand og Anna som næstformand — rollerne gør dem forskellige. Multiplikationsprincippet: 4 muligheder for formand, 3 tilbage for næstformand: 4·3=12.\n\n" +
        "Hvorfor er der dobbelt så mange i (b) som i (a)? Hvert udvalg fra (a) kan tildeles rollerne på 2 måder (enten den ene eller den anden som formand). Når rollerne IKKE betyder noget, tæller vi kun gruppen én gang — derfor er 6 præcis halvdelen af 12: 12/2!=12/2=6.",
    },
    reasoningCheck: {
      promptDa: "Blandt 5 personer skal der findes en vinder af 1.-pladsen og en vinder af 2.-pladsen i en konkurrence (5·4=20 måder). En elev spørger: hvis vi i stedet bare skal vælge 2 af de 5 til en gruppe uden placering, hvorfor dividerer vi 20 med 2 og ikke fx med 4 eller 5?",
      options: [
        {
          id: "divide-by-r-factorial",
          textDa: "Vi dividerer med 2!=2, fordi hver gruppe på netop 2 personer kan ordnes på 2!=2 forskellige måder (fx Anna-først/Bo-anden ELLER Bo-først/Anna-anden) — begge disse ordnede udfald svarer til samme gruppe, så vi skal fjerne netop denne overtælling",
          isCorrect: true,
        },
        { id: "divide-by-total-people", textDa: "Vi dividerer altid med det samlede antal personer (5), uanset hvor mange der skal vælges", isCorrect: false },
        { id: "divide-by-remaining-people", textDa: "Vi dividerer med antallet af personer, der IKKE blev valgt (5−2=3)", isCorrect: false },
      ],
      explanationDa:
        "Antallet, vi dividerer det ordnede antal (20) med, er ALTID r! — fakultetet af antallet, man vælger (her r=2, så 2!=2) — ikke antallet af personer i alt (5), og heller ikke antallet af personer, der ikke blev valgt. Grunden er, at netop en gruppe på r forskellige elementer kan ordnes på PRÆCIS r! forskellige måder, og hver af disse r! ordnede udfald repræsenterer samme, egentlige gruppe. Her er r=2, så hver gruppe er talt 2!=2 gange blandt de 20 ordnede valg — derfor 20/2=10 egentlige grupper (uden rækkefølge).",
    },
  },
  {
    catalogueCode: "HF-MAT-C-21-08",
    familyId: "combinatorics.combination-formula.v1",
    generatorVersion: "combinatorics-combination-formula-v1",
    workedExample: {
      problemDa: "5 kort med bogstaverne A, B, C, D, E. Vælg 2 forskellige kort til en gruppe, hvor rækkefølgen ikke betyder noget. Find K(5,2) ved systematisk optælling.",
      bodyDa:
        "Vi holder A fast og kombinerer med de øvrige: AB, AC, AD, AE — 4 muligheder.\n\n" +
        "A og B er allerede talt, så vi går videre til B og kombinerer kun med de RESTERENDE: BC, BD, BE — 3 nye muligheder.\n\n" +
        "C kombineres med de resterende: CD, CE — 2 muligheder. D kombineres med E: DE — 1 mulighed.\n\n" +
        "Vi lægger sammen: 4+3+2+1=10. Der er altså 10 forskellige kombinationer — vi skriver det K(5,2)=10.\n\n" +
        "Bemærk: havde opgaven i stedet bedt om at vælge en formand OG en næstformand blandt 5 personer (forskellige roller), ville vi IKKE kunne bruge K(5,2) direkte — det er en helt anden situation, hvor rækkefølgen/rollen betyder noget.",
    },
    reasoningCheck: {
      promptDa: "Et udvalg med 8 personer skal vælge 3 til en gruppe med SAMME rolle. En elev bruger K(8,3). En anden opgave beder om at vælge en formand, en næstformand og en kasserer blandt de samme 8 personer. Kan den anden elev også bruge K(8,3) her?",
      options: [
        {
          id: "no-different-roles-need-ordered-count",
          textDa: "Nej — når de tre valgte personer får FORSKELLIGE roller (formand, næstformand, kasserer), betyder rækkefølgen/rollen noget, og man skal i stedet bruge et ORDNET antal, ikke K(8,3)",
          isCorrect: true,
        },
        { id: "yes-same-formula-both-cases", textDa: "Ja, K(n,r) kan altid bruges, uanset om de valgte elementer får samme eller forskellige roller", isCorrect: false },
        { id: "no-should-use-addition-instead", textDa: "Nej, men den rigtige metode her er i stedet additionsprincippet", isCorrect: false },
      ],
      explanationDa:
        "K(n,r) gælder KUN, når de valgte elementer har SAMME rolle, så rækkefølgen af valget er ligegyldig — det er netop definitionen af en kombination. Når de tre valgte personer i stedet får tre FORSKELLIGE, navngivne roller (formand, næstformand, kasserer), bliver et bytte mellem to personer til en ny, forskellig fordeling — rækkefølgen/rollen betyder altså noget her. Denne situation kræver i stedet et ORDNET antal (multiplikationsprincippet: 8·7·6=336), ikke kombinationsformlen K(8,3)=56. At forveksle de to er netop den fejl, HF-MAT-C-21-07 advarer imod.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-21-09",
    familyId: "combinatorics.combination-formula.v1",
    generatorVersion: "combinatorics-combination-formula-v1",
    workedExample: {
      problemDa: "6 personer skal danne et udvalg på 3, hvor alle har samme rolle. Brug kombinationsformlen K(n,r)=n!/(r!(n−r)!) til at finde antallet af mulige udvalg.",
      bodyDa:
        "Her er n=6 (det samlede antal) og r=3 (antallet, vi vælger). Vi sætter ind: K(6,3) = 6!/(3!·(6−3)!) = 6!/(3!·3!).\n\n" +
        "Vi regner parentesen først: 6−3=3, så nævneren er 3!·3!.\n\n" +
        "I stedet for at udregne alle tre fakulteter fuldt ud, skriver vi 6! som 6·5·4·3·2·1, og forkorter det ene 3! (=3·2·1) i nævneren væk mod de sidste tre faktorer i tælleren. Tilbage står: (6·5·4)/(3·2·1).\n\n" +
        "6·5·4=120. Nævneren 3·2·1=6. 120/6=20. Der er altså 20 forskellige udvalg.\n\n" +
        "Kontrol af randtilfældene: K(6,6)=1 (kun én måde at vælge alle 6), og K(6,0)=1 (det tomme valg) — begge bruger netop 0!=1.",
    },
    reasoningCheck: {
      promptDa: "En elev skal beregne K(7,0) og K(7,7) og er i tvivl, om begge virkelig giver samme svar. Hvad er det korrekte svar på begge, og hvorfor?",
      options: [
        {
          id: "both-equal-1",
          textDa: "Begge giver 1. K(7,0)=7!/(0!·7!)=1 (nul! = én, og 7! forkortes helt væk), og K(7,7)=7!/(7!·0!)=1 — der er netop én måde at vælge INGEN elementer, og én måde at vælge ALLE elementer",
          isCorrect: true,
        },
        { id: "k70-is-0-k77-is-1", textDa: "K(7,0)=0 (man vælger jo ingenting), mens K(7,7)=1", isCorrect: false },
        { id: "both-equal-7", textDa: "Begge giver 7, fordi der er 7 personer at vælge imellem", isCorrect: false },
      ],
      explanationDa:
        "Begge udtryk reducerer til 1, netop fordi 0!=1. K(7,0)=7!/(0!·7!): 7! forkortes helt væk mellem tæller og nævner, og tilbage står 1/0!=1/1=1 — der er præcis én måde at foretage et TOMT valg (vælge ingen af de 7). K(7,7)=7!/(7!·0!): samme forkortning, samme resultat — der er præcis én måde at vælge ALLE 7. Begge randtilfælde er netop grunden til, at 0! defineres som 1 (jf. HF-MAT-C-21-06): uden den definition ville formlen ikke give det rigtige, intuitive svar (1) i disse to yderpunkter.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-21-11",
    familyId: "combinatorics.pascals-triangle.v1",
    generatorVersion: "combinatorics-pascals-triangle-v1",
    workedExample: {
      problemDa: "Række 3 i Pascals trekant er 1, 3, 3, 1. Byg række 4, og forklar hvorfor additionsreglen giver det korrekte kombinationstal K(4,2).",
      bodyDa:
        "Yderst i række 4 står altid 1. Det første indre tal er summen af de to tal skråt ovenover: 1+3=4. Det næste: 3+3=6. Række 4 er altså 1, 4, 6, 4, 1.\n\n" +
        "Række n (talt fra 0) indeholder netop K(n,0), K(n,1), …, K(n,n). Række 4's tredje tal (position 2, talt fra 0) er derfor K(4,2)=6.\n\n" +
        "Kontrol via formlen: K(4,2)=4!/(2!·2!)=24/4=6 — stemmer.\n\n" +
        "Hvorfor virker additionsreglen? Forestil dig, at vi skal vælge 2 ud af 4 personer, og vi kigger på én bestemt, fjerde person. Enten er personen MED i de 2 valgte (så skal vi vælge 1 mere blandt de resterende 3: K(3,1)=3), eller personen er IKKE med (så skal vi vælge 2 blandt de resterende 3: K(3,2)=3). De to muligheder overlapper ikke, så vi lægger dem sammen: 3+3=6 — netop additionsreglen, nu begrundet, ikke blot observeret.",
    },
    reasoningCheck: {
      promptDa: "En elev undrer sig: 'Hvorfor er K(n,r)=K(n−1,r−1)+K(n−1,r) sandt? Det virker som et tilfælde.' Hvilken forklaring begrunder reglen, uden blot at pege på, at tallene passer?",
      options: [
        {
          id: "split-on-one-specific-element",
          textDa: "Opdel valget af r blandt n efter, om ét bestemt, udpeget element er med i det valgte sæt eller ej: er det med, mangler der at vælges r−1 blandt de resterende n−1 (K(n−1,r−1) måder); er det ikke med, mangler der at vælges r blandt de resterende n−1 (K(n−1,r) måder). De to tilfælde udelukker hinanden, så deres antal lægges sammen",
          isCorrect: true,
        },
        { id: "just-a-numerical-coincidence", textDa: "Der er ingen dybere begrundelse — det er en talmæssig tilfældighed, som bare viser sig at stemme hver gang", isCorrect: false },
        { id: "because-pascal-proved-it-by-induction-only", textDa: "Reglen kan kun begrundes ved fuldstændig induktion, ikke ved et direkte kombinatorisk argument", isCorrect: false },
      ],
      explanationDa:
        "Reglen har et direkte, kombinatorisk argument, ikke blot en observeret talmæssig sammenhæng: udpeg ét bestemt element blandt de n, og opdel ALLE mulige valg af r elementer efter, om dette udpegede element er med eller ej. Er det MED, skal de resterende r−1 vælges blandt de andre n−1 elementer: K(n−1,r−1) måder. Er det IKKE med, skal alle r vælges blandt de andre n−1: K(n−1,r) måder. Disse to tilfælde er gensidigt udelukkende (et element er enten med eller ej) og dækker ALLE muligheder tilsammen — additionsprincippet giver derfor direkte K(n,r)=K(n−1,r−1)+K(n−1,r).",
    },
  },
  {
    catalogueCode: "HF-MAT-C-21-12",
    familyId: "combinatorics.mixed-word-problems.v1",
    generatorVersion: "combinatorics-mixed-word-problems-v1",
    workedExample: {
      problemDa: "Fire små opgaver: (1) en café med 4 hovedretter og 3 desserter, én menu = én af hver; (2) 7 elever, vælg 2 til et udvalg (samme rolle); (3) 5 deltagere konkurrerer om guld og sølv (højst én medalje hver); (4) vælg ét kort, enten ét af 4 esser eller ét af 4 konger. Afgør metoden for hver, og beregn svaret.",
      bodyDa:
        "(1) Café-menu: to delvalg efter hinanden (hovedret, dessert), alle kombinationer mulige → multiplikationsprincippet: 4·3=12.\n\n" +
        "(2) Udvalg: de 2 valgte elever har SAMME rolle, rækkefølgen er ligegyldig → kombinationsformlen: K(7,2)=7!/(2!·5!)=21.\n\n" +
        "(3) Medaljer: guld og sølv er FORSKELLIGE, navngivne roller — en bytte giver et nyt resultat → ordnet antal (multiplikationsprincippet): 5·4=20.\n\n" +
        "(4) Kort: ét kort i alt, enten fra gruppen af esser ELLER fra gruppen af konger (disjunkte grupper) → additionsprincippet: 4+4=8.\n\n" +
        "Fælles fremgangsmåde for alle fire: spørg først, hvor mange valg der skal foretages, om grupperne er adskilte, og om rækkefølgen/rollen betyder noget — vælg DEREFTER den tilsvarende metode, og afslut med at forklare, hvad det beregnede tal rent faktisk tæller.",
    },
    reasoningCheck: {
      promptDa: "En elev skal vælge metode til opgaven 'Et hold på 2 anførere (anfører og viceanfører, forskellige roller) skal vælges blandt 6 spillere.' Eleven bruger kombinationsformlen K(6,2)=15. Er det korrekt?",
      options: [
        {
          id: "no-roles-differ-need-ordered-count",
          textDa: "Nej — anfører og viceanfører er FORSKELLIGE, navngivne roller, så et bytte mellem to spillere giver et nyt resultat. Det kræver et ORDNET antal (multiplikationsprincippet): 6·5=30, ikke kombinationsformlen K(6,2)=15",
          isCorrect: true,
        },
        { id: "yes-15-is-correct", textDa: "Ja, K(6,2)=15 er korrekt, fordi der stadig kun vælges 2 spillere blandt 6", isCorrect: false },
        { id: "no-should-use-addition", textDa: "Nej, men den rigtige metode er i stedet additionsprincippet: 6+2=8", isCorrect: false },
      ],
      explanationDa:
        "Kombinationsformlen K(n,r) gælder kun, når de valgte elementer har SAMME rolle — men her har de to valgte spillere udtrykkeligt FORSKELLIGE roller (anfører og viceanfører). At bytte om på, hvem der er anfører, og hvem der er viceanfører, giver et andet, nyt resultat — rækkefølgen/rollen betyder altså noget. Den korrekte metode er derfor et ORDNET antal via multiplikationsprincippet: 6 muligheder for anfører, 5 tilbage for viceanfører, 6·5=30 — ikke K(6,2)=15, som ville have talt hvert par (anfører,viceanfører) og (viceanfører,anfører) som ét og samme udfald.",
    },
  },
];

runFreshLessonSeedBatch(FRESH_SEEDS);
