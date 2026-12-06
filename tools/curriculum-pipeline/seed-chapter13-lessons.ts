/**
 * "CONTINUED CURRICULUM DEVELOPMENT" directive — chapter 13 (Regression
 * og matematisk modellering)'s own worked examples and reasoning
 * checks, for the 12 lessons whose families were built/reused and
 * approved this session (HF-MAT-C-13-01 through 13-12; HF-MAT-C-13-13
 * is content-only with no real exercise family, seeded separately via
 * `seed-chapter13-13-manual.ts`). All 12 are fresh "video-only" lessons
 * (confirmed via each `FreshLessonSeed`'s own `checkFreshLesson` guard
 * at run time, never assumed).
 *
 * Every worked-example number below is copied directly from that
 * lesson's own `workedExamples` field in its lesson-context file
 * (src/lib/exercise-generation/lesson-contexts/hf-mat-c-13-*.ts), which
 * in turn is extracted from that lesson's real manuscript.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter13-lessons.ts [--dry-run]
 */
import { runFreshLessonSeedBatch, type FreshLessonSeed } from "./migration-engine";

const FRESH_SEEDS: FreshLessonSeed[] = [
  {
    catalogueCode: "HF-MAT-C-13-01",
    familyId: "linear-function.model-from-context.v1",
    generatorVersion: "linear-function-model-from-context-v1",
    workedExample: {
      problemDa: "En cykeludlejning koster 40 kr. i startpris plus 15 kr. pr. time. Opstil en model for prisen, og beregn prisen for en leje på 3 timer.",
      bodyDa:
        "Lad x være antal timer (variablen — den størrelse, der kan ændre sig). Modellen er f(x)=15x+40, hvor 15 og 40 er modellens PARAMETRE: 15 er timeprisen, 40 er startprisen — begge holdes faste, mens x varierer.\n\n" +
        "For 3 timer: f(3)=15·3+40=45+40=85 kr. Det er x, der er blevet 3 — selve modellen (parametrene 15 og 40) er ikke ændret.\n\n" +
        "Hæver udlejeren i stedet startprisen til 50 kr., er det en ÆNDRING AF MODELLEN SELV (parameteren 40→50), ikke en ny beregning med den gamle model — hele grafens placering flytter sig.\n\n" +
        "Modellen er en forenkling: den antager, at timeprisen er konstant uden ekstra gebyrer. Matematisk kan man indsætte et negativt x, men en negativ lejetid giver ikke mening i virkeligheden.",
    },
    reasoningCheck: {
      promptDa: "I modellen f(x)=15x+40 for cykeludlejning ændrer en kunde sin leje fra 2 til 5 timer. Er det x eller en af parametrene (15 eller 40), der ændres?",
      options: [
        {
          id: "x-changes",
          textDa: "Det er x (variablen) — kunden foretager et nyt VALG af lejetid, men selve prisreglen (15 kr./time, 40 kr. i startpris) er den samme",
          isCorrect: true,
        },
        { id: "parameters-change", textDa: "Det er parametrene 15 og 40, der ændres, fordi prisen bliver et andet tal", isCorrect: false },
        { id: "both-change", textDa: "Både x og parametrene ændres på samme tid", isCorrect: false },
      ],
      explanationDa:
        "At gå fra 2 til 5 timer er et nyt valg af VARIABLEN x — modellens egne PARAMETRE (timeprisen 15 og startprisen 40) forbliver uændrede. At prisen (f(x)) bliver et andet tal er en FØLGE af, at x er anderledes, ikke af, at modellen selv er blevet ændret. Parametrene ville kun ændre sig, hvis udlejeren selv satte en ny timepris eller startpris.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-13-02",
    familyId: "regression.data-table-point.v1",
    generatorVersion: "regression-data-table-point-v1",
    workedExample: {
      problemDa: "En butik registrerer sit sandwichsalg i 5 dage: dag 0-4 giver 10, 13, 12, 16 og 19 solgte sandwich. Vis data som et punktplot, og undersøg udviklingen.",
      bodyDa:
        "Hver kolonne i tabellen giver ét punkt: (0,10), (1,13), (2,12), (3,16), (4,19). X-aksen viser antal dage, y-aksen antal solgte sandwich — begge akser skal navngives, så tallene giver mening.\n\n" +
        "Et passende grafvindue viser mindst x fra 0 til 4 og y fra 0 til omkring 20 — et for stort vindue (fx y fra 0 til 1000) ville gøre punkterne svære at skelne fra hinanden.\n\n" +
        "Punkterne forbindes IKKE med streger — der er kun registreret salg på de fem bestemte dage, ikke ved alle tidspunkter mellem dem.\n\n" +
        "Udviklingen: punkterne ligger generelt højere mod højre (salget stiger over perioden), men IKKE hver eneste dag — fra dag 1 til dag 2 falder salget faktisk fra 13 til 12.",
    },
    reasoningCheck: {
      promptDa: "Et punktplot viser 5 observationer. Bør man forbinde punkterne med rette linjestykker, så man kan 'se grafen' mellem dem?",
      options: [
        {
          id: "no-only-observed-points",
          textDa: "Nej — man har kun observationer på de bestemte tidspunkter, der er målt på. At forbinde punkterne ville antyde en kendt udvikling MELLEM målingerne, som man rent faktisk ikke kender",
          isCorrect: true,
        },
        { id: "yes-always-connect", textDa: "Ja, man skal altid forbinde punkterne i et punktplot for at vise udviklingen tydeligt", isCorrect: false },
        { id: "only-if-increasing", textDa: "Kun hvis punkterne er stigende hele vejen igennem", isCorrect: false },
      ],
      explanationDa:
        "Et punktplot viser netop kun det, man faktisk har OBSERVERET — hver observation er ét isoleret punkt. At forbinde punkterne med streger ville give det fejlagtige indtryk, at man kender den nøjagtige udvikling MELLEM målingerne, hvilket man ikke gør. Det er netop regressionens opgave (en senere lektion) at foreslå en model for denne udvikling — punktplottet selv viser kun de rå data.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-13-03",
    familyId: "regression.sum-squared-deviations.v1",
    generatorVersion: "regression-sum-squared-deviations-v1",
    workedExample: {
      problemDa: "En plante måles til 11 cm (uge 0), 13 cm (uge 1) og 21 cm (uge 2). Sammenlign, hvor godt regressionslinjen f(x)=5x+10 og en linje gennem yderpunkterne, f(x)=5x+11, passer til data.",
      bodyDa:
        "Regressionslinjen f(x)=5x+10: afvigelserne er 11−10=+1, 13−15=−2, 21−20=+1. Summen af kvadraterne er 1²+(−2)²+1²=1+4+1=6.\n\n" +
        "Linjen gennem yderpunkterne f(x)=5x+11 (går nøjagtigt gennem (0,11) og (2,21)): afvigelserne er 11−11=0, 13−16=−3, 21−21=0. Summen af kvadraterne er 0²+(−3)²+0²=0+9+0=9.\n\n" +
        "Selvom linjen gennem yderpunkterne rammer PRÆCIS to af de tre punkter, giver den en STØRRE sum af kvadrerede afvigelser (9) end regressionslinjen (6) — regressionslinjen er den bedre tilpasning efter dette kriterium, netop fordi den samlet set ligger tættere på ALLE tre punkter.\n\n" +
        "Vi behøver ikke selv udlede regressionsmetoden — det digitale værktøj finder automatisk den linje, der minimerer denne sum.",
    },
    reasoningCheck: {
      promptDa: "En linje rammer to ud af tre datapunkter PRÆCIST, men har en større sum af kvadrerede afvigelser end den rigtige regressionslinje (som ikke rammer noget punkt præcist). Er den første linje alligevel den bedste model?",
      options: [
        {
          id: "no-sum-decides",
          textDa: "Nej — regressionens eget tilpasningskriterium er summen af de KVADREREDE afvigelser for ALLE punkterne, ikke hvor mange punkter linjen rammer præcist. En mindre sum er en bedre tilpasning efter dette kriterium, uanset hvor få eller mange punkter linjen rammer eksakt",
          isCorrect: true,
        },
        { id: "yes-hitting-points-matters", textDa: "Ja, en linje, der rammer flere punkter præcist, er altid den bedste model", isCorrect: false },
        { id: "cannot-compare", textDa: "De to linjer kan ikke sammenlignes uden at kende flere data", isCorrect: false },
      ],
      explanationDa:
        "Regression vælger linjen efter ÉT bestemt kriterium: den mindste sum af kvadrerede afvigelser over ALLE punkterne samlet — ikke hvor mange enkelte punkter linjen rammer nøjagtigt. En linje kan ramme nogle punkter perfekt og alligevel ligge dårligere i forhold til resten af datasættet, hvilket giver en større samlet sum. Det er netop dette, der gør regressionslinjen til den bedst tilpassede model efter det matematiske kriterium, selv når den ikke rammer noget enkelt punkt præcist.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-13-04",
    familyId: "regression.linear-fit.v1",
    generatorVersion: "regression-linear-fit-v1",
    workedExample: {
      problemDa: "Et bibliotek har 31, 35, 41 og 49 besøgende i uge 0-3. Gennemfør lineær regression, og brug modellen til at beregne antallet efter uge 2 og uge 4.",
      bodyDa:
        "Regressionen (digitalt værktøj) giver a=6 og b=30, altså f(x)=6x+30.\n\n" +
        "Fortolkning: a=6 er modellens KONSTANTE stigning (6 flere besøgende pr. uge ifølge modellen — ikke nødvendigvis hver enkelt faktiske ugeændring). b=30 er modellens begyndelsesværdi — bemærk, at den FØRSTE måling var 31, ikke 30; regressionen giver ikke nødvendigvis den første observation som begyndelsesværdi.\n\n" +
        "f(2)=6·2+30=42 besøgende. Den faktiske observation var 41 — modellen ligger kun 1 besøgende over, en god tilpasning.\n\n" +
        "f(4)=6·4+30=54 besøgende — det er en FREMSKRIVNING (ingen måling findes endnu for uge 4), ikke en ny observation. Vi ved først, om den passer, når en måling fra uge 4 findes.",
    },
    reasoningCheck: {
      promptDa: "En lineær regression på bibliotek-dataene giver b=30, men den FØRSTE observerede værdi var 31. Er det en fejl i regressionen?",
      options: [
        {
          id: "no-model-not-first-observation",
          textDa: "Nej — b er modellens BEREGNEDE begyndelsesværdi (den linje, der passer bedst til ALLE punkterne samlet), ikke nødvendigvis identisk med den første enkelte observation",
          isCorrect: true,
        },
        { id: "yes-b-must-equal-first", textDa: "Ja, b skal altid være lig med den første observerede værdi i datasættet", isCorrect: false },
        { id: "only-if-noninteger", textDa: "Det er kun en fejl, hvis b ikke er et helt tal", isCorrect: false },
      ],
      explanationDa:
        "Regressionslinjen f(x)=ax+b er den linje, der passer BEDST til HELE datasættet efter tilpasningskriteriet (mindste sum af kvadrerede afvigelser) — den går ikke nødvendigvis gennem noget enkelt datapunkt, inklusive det første. At b=30 afviger en smule fra den første måling (31) er derfor helt forventet og ikke en fejl; det er netop pointen med regression, at linjen beskriver den SAMLEDE udvikling bedst muligt, ikke at den skal matche hver enkelt måling eksakt.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-13-05",
    familyId: "regression.exponential-fit.v1",
    generatorVersion: "regression-exponential-fit-v1",
    workedExample: {
      problemDa: "En celletælling giver 100, 121, 143, 174 og 208 celler ved timerne 0-4. Gennemfør eksponentiel regression, fortolk fremskrivningsfaktoren som procent, og fremskriv til time 5.",
      bodyDa:
        "Forholdet mellem observationer én time fra hinanden (121/100=1,21; 143/121≈1,18) ligger nogenlunde omkring 1,2 — det peger på eksponentiel vækst (en fast PROCENTVIS ændring pr. time), ikke lineær.\n\n" +
        "Eksponentiel regression (digitalt værktøj, log-linearisering) giver b≈100,13 og a≈1,20057, altså f(x)≈100,13·1,20057^x.\n\n" +
        "Fortolkning: ved x=0 er a^0=1, så begyndelsesværdien er ≈100 celler. Procentvis ændring: (a−1)·100≈(1,20057−1)·100≈20,1 % vækst pr. time.\n\n" +
        "Fremskrivning til time 5: f(5)=b·a^5≈250 celler (med de uafrundede tal) — et modelresultat, ikke en ny måling. Havde fremskrivningsfaktoren i stedet været 0,8, ville udviklingen være AFTAGENDE med 20 % pr. time.",
    },
    reasoningCheck: {
      promptDa: "To på hinanden følgende forhold i celletal-dataene er 1,21 og ≈1,18 — ikke præcis ens. Betyder det, at en eksponentiel model slet ikke er relevant her?",
      options: [
        {
          id: "no-approximately-constant-is-enough",
          textDa: "Nej — de to forhold ligger NOGENLUNDE omkring samme værdi (≈1,2), hvilket er nok til at pege på eksponentiel vækst. Ægte data har altid lidt variation; regressionen finder den bedst tilpassede fremskrivningsfaktor på trods af dette",
          isCorrect: true,
        },
        { id: "yes-must-be-exact", textDa: "Ja, forholdene skal være fuldstændig identiske, før en eksponentiel model kan bruges", isCorrect: false },
        { id: "use-linear-instead", textDa: "Nej, det betyder, at en lineær model er mere passende i stedet", isCorrect: false },
      ],
      explanationDa:
        "Rigtige, observerede data har stort set altid en vis variation — det er netop derfor, man bruger REGRESSION i stedet for bare at håbe, at to tal stemmer præcist overens. At forholdene ligger NOGENLUNDE omkring samme værdi (her ≈1,2) er et godt tegn på, at en eksponentiel model er relevant; den eksponentielle regression finder derefter den fremskrivningsfaktor, der samlet set passer bedst til alle observationerne, uden at kræve, at noget enkelt forhold er eksakt.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-13-06",
    familyId: "regression.classify-linear-or-exponential.v1",
    generatorVersion: "regression-classify-linear-or-exponential-v1",
    workedExample: {
      problemDa: "To produktioner udvikler sig over uge 0-3: A giver 100,120,140,160; B giver 100,120,144,173. Hvilken modeltype (lineær eller eksponentiel) passer bedst til hver?",
      bodyDa:
        "Produktion A: differencerne er 120−100=20, 140−120=20, 160−140=20 — KONSTANTE. Det passer til en lineær model: f(x)=20x+100 (tjek: f(3)=20·3+100=160 ✓).\n\n" +
        "Produktion B: differencerne er 20, 24, 29 — IKKE konstante. I stedet undersøges forholdene: 120/100=1,2; 144/120=1,2; 173/144≈1,201 — nogenlunde KONSTANTE. Det peger på en eksponentiel model: g(x)≈100·1,2^x (tjek: g(3)=100·1,2³=172,8 ≈ 173).\n\n" +
        "Metoden kræver lige store x-intervaller mellem målingerne — man kan ikke sammenligne differencer eller forhold direkte, hvis nogle intervaller er længere end andre.\n\n" +
        "I virkelige data er der ofte variation i begge retninger — man kan udføre begge regressioner og sammenligne afvigelserne, samt spørge, hvad der giver mening i situationen (en fast kapacitetsforøgelse peger på lineær, gentagen procentvis vækst på eksponentiel).",
    },
    reasoningCheck: {
      promptDa: "Et datasæts differencer (20, 24, 29) er ikke konstante. Betyder det automatisk, at en lineær model er UDELUKKET, og man bør gå direkte til forholdene?",
      options: [
        {
          id: "check-ratios-next",
          textDa: "Ja — når differencerne ikke er nogenlunde konstante, er det netop signalet til at undersøge FORHOLDENE mellem på hinanden følgende værdier i stedet, for at se om en eksponentiel model passer bedre",
          isCorrect: true,
        },
        { id: "try-random-model", textDa: "Nej, man bør i stedet prøve en helt tilfældig tredje modeltype", isCorrect: false },
        { id: "data-is-unusable", textDa: "Det betyder, at data slet ikke kan beskrives med nogen matematisk model", isCorrect: false },
      ],
      explanationDa:
        "Metoden er en to-trins-undersøgelse: FØRST tjekkes, om differencerne er nogenlunde konstante (peger på lineær). Er de IKKE det, undersøger man I STEDET, om forholdene (kvotienterne) mellem på hinanden følgende værdier er nogenlunde konstante (peger på eksponentiel). At differencerne varierer udelukker ikke, at data kan beskrives godt — det betyder blot, at den lineære model sandsynligvis ikke er den rette, og man skal undersøge den eksponentielle model i stedet.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-13-07",
    familyId: "regression.deviation.v1",
    generatorVersion: "regression-deviation-v1",
    workedExample: {
      problemDa: "Et træningscenter har en model f(x)=10x+100 for antal deltagere, hvor x er antal måneder. I måned 1 er der observeret 113 deltagere. Bestem modelværdien for måned 1, og forklar forskellen til observationen.",
      bodyDa:
        "Modelværdien findes ved y_model=f(x_0), hvor x_0=1 (det lille '0' er et indeks, der markerer DEN BESTEMTE x-værdi, vi undersøger — ikke en besked om, at x selv skal være 0).\n\n" +
        "y_model=f(1)=10·1+100=110.\n\n" +
        "Den observerede værdi var y_obs=113 — et ANDET tal end modelværdien 110. Det er IKKE en regnefejl: modellen beskriver den overordnede udvikling, mens den enkelte observation kan ligge lidt over eller under den.\n\n" +
        "Ved måned 2 (y_obs=119): y_model=f(2)=10·2+100=120 — her ligger observationen i stedet UNDER modelværdien. Man skal altid holde y_obs og y_model klart adskilt i en besvarelse.",
    },
    reasoningCheck: {
      promptDa: "Modellen f(x)=10x+100 giver y_model=110 for måned 1, men den observerede værdi var y_obs=113. Er dette en regnefejl i modellen?",
      options: [
        {
          id: "no-model-describes-overall-trend",
          textDa: "Nej — modellen beskriver den OVERORDNEDE udvikling for hele datasættet, ikke hver enkelt måling eksakt. At en observeret værdi afviger lidt fra modelværdien er helt normalt og forventet",
          isCorrect: true,
        },
        { id: "yes-recalculate", textDa: "Ja, modellen skal justeres, så den passer eksakt til måned 1", isCorrect: false },
        { id: "observation-is-wrong", textDa: "Nej, det betyder, at den observerede værdi 113 må være forkert registreret", isCorrect: false },
      ],
      explanationDa:
        "En matematisk model, fundet ved regression, er netop den funktion, der passer BEDST til HELE datasættet samlet — den er ikke designet til at matche hver enkelt observation perfekt. At y_obs (113) og y_model (110) er forskellige tal for samme måned er derfor en helt normal, forventet situation, ikke en fejl i modellen eller i observationen. Det er netop denne forskel, de følgende lektioner (absolut og relativ afvigelse) lærer at beregne og fortolke.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-13-08",
    familyId: "regression.deviation.v1",
    generatorVersion: "regression-deviation-v1",
    workedExample: {
      problemDa: "En butiksmodel er f(x)=10x+80 (x=antal uger). Ved uge 2 er y_obs=106, og ved uge 3 er y_obs=104. Beregn den absolutte afvigelse Δy for begge uger.",
      bodyDa:
        "Uge 2: y_model=f(2)=10·2+80=100. Δy=y_obs−y_model=106−100=+6. Positivt fortegn: observationen ligger OVER modellens graf.\n\n" +
        "Uge 3: y_model=f(3)=10·3+80=110. Δy=104−110=−6. Negativt fortegn: observationen ligger UNDER modellens graf.\n\n" +
        "Bemærk formelsamlingens egen rækkefølge: Δy=y_obs−y_model, ALDRIG omvendt — og fortegnet skal bevares, ikke automatisk slettes. Ordet 'absolut' her refererer til DENNE definition (med fortegn), ikke den numeriske (ufortegnede) størrelse |Δy|.\n\n" +
        "Er y_obs og y_model ens, er Δy=0 — datapunktet ligger præcis på modelgrafen.",
    },
    reasoningCheck: {
      promptDa: "Formelsamlingens definition er Δy=y_obs−y_model. Hvis man i stedet beregner y_model−y_obs, får man så det samme svar?",
      options: [
        {
          id: "no-opposite-sign",
          textDa: "Nej — man får tallet med det OMVENDTE fortegn. Rækkefølgen i subtraktionen betyder noget, og formelsamlingens egen definition skal følges nøjagtigt (observeret MINUS model)",
          isCorrect: true,
        },
        { id: "yes-same-either-order", textDa: "Ja, subtraktion giver samme resultat uanset rækkefølgen", isCorrect: false },
        { id: "only-same-if-positive", textDa: "Kun hvis afvigelsen i forvejen er positiv", isCorrect: false },
      ],
      explanationDa:
        "Subtraktion er IKKE kommutativ — a−b giver generelt et andet resultat end b−a (nemlig det modsatte fortegn, når a≠b). Formelsamlingens egen definition, Δy=y_obs−y_model, skal derfor følges i netop denne rækkefølge. Bytter man om, får man den samme numeriske størrelse, men med omvendt fortegn — hvilket ville fortolkes forkert (en observation, der faktisk ligger OVER modellen, ville se ud til at ligge UNDER den, og omvendt).",
    },
  },
  {
    catalogueCode: "HF-MAT-C-13-09",
    familyId: "regression.deviation.v1",
    generatorVersion: "regression-deviation-v1",
    workedExample: {
      problemDa: "En model forventer 200 besøgende til et arrangement, men der kommer faktisk 230. Beregn den relative afvigelse r, og omregn til procent.",
      bodyDa:
        "r=y_obs/y_model−1=230/200−1=1,15−1=0,15=15 %. Der kom altså 15 % flere besøgende, end modellen forudsagde.\n\n" +
        "Modsat eksempel: forventet 200, observeret 170: r=170/200−1=0,85−1=−0,15=−15 % (15 % under modelværdien).\n\n" +
        "Man dividerer ALTID med MODELVÆRDIEN (sammenligningsgrundlaget), aldrig med observationen — division med observationen ville besvare et andet spørgsmål.\n\n" +
        "Fordelen ved en relativ afvigelse: en absolut afvigelse på 30 besøgende fylder meget (15 %) ved en modelværdi på 200, men kun lidt (1,5 %) ved en modelværdi på 2.000 — den relative afvigelse viser forskellens STØRRELSE i forhold til det forventede niveau.",
    },
    reasoningCheck: {
      promptDa: "Man skal beregne den relative afvigelse mellem en observation og en modelværdi. Dividerer man den observerede værdi med modelværdien, eller modelværdien med den observerede værdi?",
      options: [
        {
          id: "divide-by-model-value",
          textDa: "Man dividerer den observerede værdi MED modelværdien (y_obs/y_model) — modelværdien er altid sammenligningsgrundlaget, man måler i forhold til",
          isCorrect: true,
        },
        { id: "divide-by-observed", textDa: "Man dividerer modelværdien med den observerede værdi (y_model/y_obs)", isCorrect: false },
        { id: "either-order-fine", textDa: "Det er ligegyldigt, hvilken vej man dividerer", isCorrect: false },
      ],
      explanationDa:
        "Formlen r=y_obs/y_model−1 dividerer altid den observerede værdi MED modelværdien — modelværdien fungerer som sammenligningsgrundlaget ('hvor meget afviger observationen fra DET, VI FORVENTEDE'). Deler man i stedet modelværdien med observationen, besvarer man et andet spørgsmål ('hvor meget afviger det forventede fra det faktiske'), hvilket giver et andet tal og en anden fortolkning.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-13-10",
    familyId: "regression.assess-fit.v1",
    generatorVersion: "regression-assess-fit-v1",
    workedExample: {
      problemDa: "En produktionsmodel er f(x)=25x+90 for uge 0-4. Observationerne er 100,110,130,160,200. Beregn afvigelsen ved hvert punkt, og undersøg mønsteret.",
      bodyDa:
        "Uge 0: y_model=90, Δy=100−90=+10. Uge 1: y_model=115, Δy=110−115=−5. Uge 2: y_model=140, Δy=130−140=−10. Uge 3: y_model=165, Δy=160−165=−5. Uge 4: y_model=190, Δy=200−190=+10.\n\n" +
        "Afvigelserne (+10,−5,−10,−5,+10) viser et SYSTEMATISK mønster: negative i midten, positive i yderpunkterne — selvom deres SUM er 0. Det tyder på, at den rette linje måske ikke beskriver udviklingens FORM særlig godt.\n\n" +
        "Vi kan se det samme direkte i de faktiske tilvækster (10,20,30,40 enheder) — de BLIVER STØRRE, hvilket antyder, at en eksponentiel model kunne være mere relevant at afprøve.\n\n" +
        "En spredt fordeling af afvigelser (små, uden tydeligt mønster, på begge sider af nul) ville normalt have været et bedre tegn end dette systematiske mønster.",
    },
    reasoningCheck: {
      promptDa: "Fem afvigelser for en lineær model er +10, −5, −10, −5, +10. Deres samlede sum er 0. Betyder det, at modellen er en god tilpasning?",
      options: [
        {
          id: "no-check-the-pattern",
          textDa: "Ikke nødvendigvis — selvom summen er 0, viser afvigelserne et SYSTEMATISK mønster (negative i midten, positive i yderpunkterne), hvilket tyder på, at modeltypen ikke passer godt til udviklingens FORM",
          isCorrect: true,
        },
        { id: "yes-sum-zero-means-good", textDa: "Ja, en sum på 0 betyder altid, at modellen er en perfekt god tilpasning", isCorrect: false },
        { id: "need-more-data-always", textDa: "Man kan aldrig vurdere en models kvalitet uden flere observationer end fem", isCorrect: false },
      ],
      explanationDa:
        "At afvigelsernes SUM er 0 betyder kun, at de positive og negative afvigelser opvejer hinanden i gennemsnit — det siger intet om, hvordan de er FORDELT. Et systematisk mønster (fx negative i midten og positive i yderpunkterne, som her) tyder på, at den valgte modeltype ikke fanger udviklingens egentlige FORM særlig godt, selv når den samlede sum ser fin ud. En spredt, mønsterløs fordeling af afvigelser er normalt et bedre tegn, uanset om summen også er omkring 0 der.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-13-11",
    familyId: "regression.interpolate-or-extrapolate.v1",
    generatorVersion: "regression-interpolate-extrapolate-v1",
    workedExample: {
      problemDa: "En model f(x)=5x+40 (x=antal timer) er opstillet fra observationer for x fra 0 til 4 timer. Klassificer beregningerne ved x=1 og x=6 som interpolation eller ekstrapolation.",
      bodyDa:
        "x=1 ligger INDEN I dataområdet [0,4] (selvom der ikke findes en observation netop ved x=1) — det er INTERPOLATION. f(1)=5·1+40=45 varer.\n\n" +
        "x=6 ligger UDEN FOR dataområdet [0,4] (efter den sidste måling ved x=4) — det er EKSTRAPOLATION. f(6)=5·6+40=70 varer.\n\n" +
        "Ekstrapolation kræver ekstra forsigtighed: vi ved kun, hvordan udviklingen så ud i de første 4 timer. Måske ændrer udviklingen sig efter time 4 (fx kan medarbejdere blive trætte) — regnestykket giver stadig 70, men virkeligheden kan blive anderledes.\n\n" +
        "Ekstrapolation kan også gå BAGUD i tid (x under dataområdets minimum), ikke kun fremad — det afgørende er, om x ligger uden for det observerede interval, ikke i hvilken retning.",
    },
    reasoningCheck: {
      promptDa: "Et dataområde går fra x=0 til x=4. En beregning ønskes ved x=−2 (før den første måling). Er dette interpolation eller ekstrapolation?",
      options: [
        {
          id: "extrapolation-backward",
          textDa: "Ekstrapolation — x=−2 ligger UDEN FOR dataområdet [0,4], uanset at det er BAGUD i tid snarere end fremad. Det afgørende er, om x ligger uden for intervallet, ikke i hvilken retning",
          isCorrect: true,
        },
        { id: "interpolation-because-close", textDa: "Interpolation, fordi x=−2 ligger tæt på dataområdets start", isCorrect: false },
        { id: "neither-applies", textDa: "Hverken interpolation eller ekstrapolation gælder for negative x-værdier", isCorrect: false },
      ],
      explanationDa:
        "Ekstrapolation er defineret som at bruge en model UDEN FOR det observerede dataområde — retningen (fremad eller bagud i tid) er irrelevant for selve klassifikationen. x=−2 ligger under dataområdets minimum (0), altså uden for intervallet [0,4], så beregningen er ekstrapolation, præcis som en beregning langt EFTER intervallet ville være.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-13-12",
    familyId: "regression.forecast.v1",
    generatorVersion: "regression-forecast-v1",
    workedExample: {
      problemDa: "En forening har 200 medlemmer og vokser 5 % om året. Beregn det forudsagte antal efter 5 år, og bestem, hvornår antallet når 300.",
      bodyDa:
        "Modellen er f(x)=200·1,05^x (x=antal år). Fremad i tiden: f(5)=200·1,05⁵≈200·1,27628≈255,26, altså cirka 255 medlemmer efter 5 år — en PROGNOSE (et skøn), ikke et løfte om et eksakt resultat.\n\n" +
        "Omvendt spørgsmål (kend målet, find tiden): 200·1,05^x=300. Dividér med 200: 1,05^x=1,5. Tag log på begge sider og brug potensreglen: x·log(1,05)=log(1,5), så x=log(1,5)/log(1,05)≈8,31 år.\n\n" +
        "Ved kun hele års-opgørelser: efter 8 år ≈295,49 (ikke nok), efter 9 år ≈310,27 (nok) — det relevante svar er derfor 9 hele år, IKKE en simpel afrunding af 8,31.\n\n" +
        "Begge svar bygger på samme antagelse: at de 5 % vækst fortsætter uændret. Ændrer vækstraten sig i virkeligheden, ændrer prognosen sig også.",
    },
    reasoningCheck: {
      promptDa: "En kontinuert beregning giver, at en forening når 300 medlemmer efter 8,31 år. Foreningen opgør kun medlemstallet ved hele år. Er det rigtige svar at afrunde 8,31 til 8 år?",
      options: [
        {
          id: "no-check-each-whole-year",
          textDa: "Nej — man skal finde det FØRSTE hele år, hvor modellen når MINDST målværdien, ved at undersøge de faktiske hele år (her: 8 år giver under 300, 9 år giver over 300) — ikke bare afrunde det kontinuerte svar",
          isCorrect: true,
        },
        { id: "yes-round-normally", textDa: "Ja, man afrunder altid det kontinuerte svar efter normale afrundingsregler", isCorrect: false },
        { id: "round-up-always", textDa: "Man runder altid op til 9, uanset hvad en kontrol af de hele år viser", isCorrect: false },
      ],
      explanationDa:
        "Når en grænse kun kan opgøres ved HELE tidsenheder, er det kontinuerte svar (8,31 år) kun et mellemresultat — det reelle, praktiske svar kræver, at man undersøger de FAKTISKE hele år omkring dette tal. Her giver 8 hele år stadig under 300 medlemmer (≈295,49), mens 9 hele år giver over (≈310,27) — det er derfor FØRST efter 9 hele år, at modellen rent faktisk passerer grænsen, ikke efter en simpel (her: nedad) afrunding af 8,31.",
    },
  },
];

runFreshLessonSeedBatch(FRESH_SEEDS);
