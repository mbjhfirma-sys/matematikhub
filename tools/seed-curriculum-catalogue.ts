/**
 * Seeds the full 128-lesson blueprint catalogue as reference metadata:
 * curriculum version, all 8 tracks, all lessons + their (1:1) skills,
 * prerequisite edges, source records, and every track's lesson mapping.
 *
 * Everything here is `draft_requires_educator_review` / publication_status
 * 'draft' — this is a structured map for later phases to build on, not
 * content presented to students. Only tools/seed-a06-lesson.ts actually
 * authors and publishes a lesson.
 */
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import {
  curriculumVersions,
  tracks,
  lessons,
  skills,
  prerequisiteEdges,
  sourceRecords,
  trackLessonMappings,
  type activityKeyEnum,
} from "../src/lib/db/schema";

type ActivityKey = (typeof activityKeyEnum.enumValues)[number];

type LessonSeed = {
  code: string;
  titleDa: string;
  objectiveDa: string;
  category: string;
  activityKey: ActivityKey;
  prereqs: string[];
};

const LESSONS: LessonSeed[] = [
  // Repair pack
  { code: "R01", titleDa: "Brøker og fortegn", objectiveDa: "Regne sikkert med brøker og negative tal.", category: "Reparation", activityKey: "W", prereqs: [] },
  { code: "R02", titleDa: "Parenteser og lighed", objectiveDa: "Ophæve parenteser uden at ændre en lighed.", category: "Reparation", activityKey: "W", prereqs: ["R01"] },
  { code: "R03", titleDa: "Enheder og omregning", objectiveDa: "Omregne enheder og kontrollere dimensioner.", category: "Reparation", activityKey: "M", prereqs: ["R01"] },
  { code: "R04", titleDa: "Koordinater og aflæsning", objectiveDa: "Aflæse koordinater og akser korrekt.", category: "Reparation", activityKey: "G", prereqs: [] },

  // Algebra and numerical fluency
  { code: "A01", titleDa: "Tal og regnehierarki", objectiveDa: "Klassificere tal og beregne udtryk i korrekt rækkefølge.", category: "Algebra", activityKey: "W", prereqs: ["R01"] },
  { code: "A02", titleDa: "Reduktion og formler", objectiveDa: "Reducere udtryk og isolere variable i formler.", category: "Algebra", activityKey: "W", prereqs: ["A01", "R02"] },
  { code: "A03", titleDa: "Potenser og rødder", objectiveDa: "Anvende potens- og rodregler med deres betingelser.", category: "Algebra", activityKey: "W", prereqs: ["A02"] },
  { code: "A04", titleDa: "Procent og vækstfaktor", objectiveDa: "Omsætte procentvise ændringer til vækstfaktorer.", category: "Algebra", activityKey: "M", prereqs: ["A01"] },
  { code: "A05", titleDa: "Rente og gentagen vækst", objectiveDa: "Beregne gentagen procentvis vækst og rente.", category: "Algebra", activityKey: "M", prereqs: ["A03", "A04"] },
  { code: "A06", titleDa: "Ligninger og kontrol", objectiveDa: "Løse ligninger og kontrollere løsningen.", category: "Algebra", activityKey: "W", prereqs: ["A02"] },
  { code: "A07", titleDa: "Grafisk og digital løsning", objectiveDa: "Bestemme skæringer og fortolke numeriske løsninger.", category: "Algebra", activityKey: "G", prereqs: ["F01", "A06"] },
  { code: "A08", titleDa: "To ligninger", objectiveDa: "Løse to lineære ligninger med to ubekendte.", category: "Algebra", activityKey: "W", prereqs: ["A06", "F02"] },
  { code: "A09", titleDa: "Logaritmer", objectiveDa: "Løse eksponentielle ligninger med logaritmer.", category: "Algebra", activityKey: "W", prereqs: ["A03", "F06"] },
  { code: "A10", titleDa: "Mængder og proportionalitet", objectiveDa: "Arbejde med mængder samt direkte og omvendt proportionalitet.", category: "Algebra", activityKey: "M", prereqs: ["A02"] },
  { code: "A11", titleDa: "Faktorisering og numerisk værdi", objectiveDa: "Faktorisere udtryk og fortolke numerisk værdi.", category: "Algebra", activityKey: "W", prereqs: ["A02"] },

  // Functions and models
  { code: "F01", titleDa: "Funktioner og repræsentationer", objectiveDa: "Forbinde forskrift, tabel, graf og sproglig beskrivelse.", category: "Funktioner", activityKey: "G", prereqs: ["R04", "A02"] },
  { code: "F02", titleDa: "Lineære funktioner", objectiveDa: "Fortolke hældning og skæring i en lineær funktion.", category: "Funktioner", activityKey: "G", prereqs: ["F01"] },
  { code: "F03", titleDa: "En model fra to punkter", objectiveDa: "Bestemme en lineær forskrift ud fra observationer.", category: "Funktioner", activityKey: "M", prereqs: ["F02", "A06"] },
  { code: "F04", titleDa: "Definitions- og værdimængde", objectiveDa: "Angive meningsfuld definitions- og værdimængde.", category: "Funktioner", activityKey: "G", prereqs: ["F01"] },
  { code: "F05", titleDa: "Andengradspolynomier", objectiveDa: "Bestemme rødder, toppunkt og parameterbetydning.", category: "Funktioner", activityKey: "G", prereqs: ["F01", "A03", "A06"] },
  { code: "F06", titleDa: "Eksponentiel udvikling", objectiveDa: "Fortolke begyndelsesværdi og vækstfaktor.", category: "Funktioner", activityKey: "M", prereqs: ["F01", "A05"] },
  { code: "F07", titleDa: "Fordobling og halvering", objectiveDa: "Bestemme fordoblings- og halveringstid.", category: "Funktioner", activityKey: "M", prereqs: ["F06", "A09"] },
  { code: "F08", titleDa: "Potensfunktioner", objectiveDa: "Fortolke skalering i potenssammenhænge.", category: "Funktioner", activityKey: "G", prereqs: ["F01", "A03"] },
  { code: "F09", titleDa: "Regression og modelvalg", objectiveDa: "Tilpasse og begrunde en model til data.", category: "Funktioner", activityKey: "D", prereqs: ["F03", "F06"] },
  { code: "F10", titleDa: "Residualer og korrelation", objectiveDa: "Vurdere residualer, korrelation og forklaringsgrad kritisk.", category: "Funktioner", activityKey: "D", prereqs: ["F09"] },
  { code: "F11", titleDa: "Polynomier af højere grad", objectiveDa: "Analysere rødder og grafisk forløb for polynomier.", category: "Funktioner", activityKey: "G", prereqs: ["F05"] },
  { code: "F12", titleDa: "Logaritmefunktioner", objectiveDa: "Fortolke log10 og ln med korrekte definitionsmængder.", category: "Funktioner", activityKey: "G", prereqs: ["A09", "F04"] },
  { code: "F13", titleDa: "Sammensatte funktioner", objectiveDa: "Sammensætte og beregne funktioner.", category: "Funktioner", activityKey: "W", prereqs: ["F04"] },
  { code: "F14", titleDa: "Stykkevise funktioner", objectiveDa: "Vælge korrekt gren og håndtere grænsepunkter.", category: "Funktioner", activityKey: "G", prereqs: ["F04", "F05"] },
  { code: "F15", titleDa: "Omvendt lineær funktion", objectiveDa: "Invertere en lineær sammenhæng med enheder.", category: "Funktioner", activityKey: "M", prereqs: ["F02", "A06"] },
  { code: "F16", titleDa: "Trigonometriske funktioner", objectiveDa: "Fortolke periodiske funktioner og radianer.", category: "Funktioner", activityKey: "G", prereqs: ["F01"] },
  { code: "F17", titleDa: "Harmoniske svingninger", objectiveDa: "Forbinde amplitude, periode, fase og midterlinje.", category: "Funktioner", activityKey: "G", prereqs: ["F16"] },
  { code: "F18", titleDa: "Parallelforskydning", objectiveDa: "Forudsige vandrette og lodrette parallelforskydninger.", category: "Funktioner", activityKey: "G", prereqs: ["F04"] },

  // Geometry and trigonometry
  { code: "G01", titleDa: "Trekanter og ligedannethed", objectiveDa: "Bruge ensliggende sider og målestoksforhold.", category: "Geometri", activityKey: "G", prereqs: ["A06", "R03"] },
  { code: "G02", titleDa: "Pythagoras", objectiveDa: "Vælge og beregne den ukendte side i en retvinklet trekant.", category: "Geometri", activityKey: "G", prereqs: ["G01", "A03"] },
  { code: "G03", titleDa: "Sinus, cosinus og tangens", objectiveDa: "Løse retvinklede trekanter og kontrollere vinkelindstilling.", category: "Geometri", activityKey: "G", prereqs: ["G02"] },
  { code: "G04", titleDa: "Sinusrelationen", objectiveDa: "Anvende sinusrelationen i egnede trekanter.", category: "Geometri", activityKey: "G", prereqs: ["G03"] },
  { code: "G05", titleDa: "Cosinusrelationen", objectiveDa: "Bestemme sider og vinkler med cosinusrelationen.", category: "Geometri", activityKey: "G", prereqs: ["G03"] },
  { code: "G06", titleDa: "Trekantens areal", objectiveDa: "Beregne trekantsareal ud fra sider og vinkel.", category: "Geometri", activityKey: "M", prereqs: ["G03"] },
  { code: "G07", titleDa: "Areal, overflade og rumfang", objectiveDa: "Modellere længde, areal, overflade og rumfang.", category: "Geometri", activityKey: "M", prereqs: ["G02", "R03"] },
  { code: "G08", titleDa: "Afstand mellem punkter", objectiveDa: "Udlede og anvende afstandsformlen.", category: "Geometri", activityKey: "E", prereqs: ["G02", "R04"] },
  { code: "G09", titleDa: "Linjer og skæringer", objectiveDa: "Bestemme linjers ligninger og skæringer.", category: "Geometri", activityKey: "G", prereqs: ["F02", "A08"] },
  { code: "G10", titleDa: "Ortogonalitet og hældningsvinkel", objectiveDa: "Forbinde hældning, vinkel og ortogonalitet.", category: "Geometri", activityKey: "G", prereqs: ["G03", "G09"] },
  { code: "G11", titleDa: "Punkt til linje", objectiveDa: "Bestemme den korteste afstand fra punkt til linje.", category: "Geometri", activityKey: "G", prereqs: ["G08", "G09"] },
  { code: "G12", titleDa: "Cirklens ligning", objectiveDa: "Forbinde en cirkels centrum og radius med dens ligning.", category: "Geometri", activityKey: "G", prereqs: ["G08"] },
  { code: "G13", titleDa: "Linje og cirkel", objectiveDa: "Bestemme skæringer og tangens mellem linje og cirkel.", category: "Geometri", activityKey: "G", prereqs: ["G09", "G12", "F05"] },
  { code: "G14", titleDa: "Parablen i koordinatsystemet", objectiveDa: "Forbinde parabelgeometri med andengradsligninger.", category: "Geometri", activityKey: "G", prereqs: ["F05", "G09"] },
  { code: "G15", titleDa: "Geometriske konstruktioner", objectiveDa: "Konstruere og forklare medianer, halveringslinjer og cirkler.", category: "Geometri", activityKey: "E", prereqs: ["G01"] },

  // Vectors
  { code: "V01", titleDa: "Vektorer og koordinater", objectiveDa: "Beskrive en forskydning med vektorkomponenter.", category: "Vektorer", activityKey: "G", prereqs: ["R04"] },
  { code: "V02", titleDa: "Vektorregning og længde", objectiveDa: "Addere, skalere og beregne længder af vektorer.", category: "Vektorer", activityKey: "G", prereqs: ["V01", "G02"] },
  { code: "V03", titleDa: "Polære koordinater", objectiveDa: "Omsætte mellem polære og kartesiske koordinater.", category: "Vektorer", activityKey: "G", prereqs: ["V02", "G03"] },
  { code: "V04", titleDa: "Skalarprodukt og vinkler", objectiveDa: "Beregne vinkler og teste ortogonalitet med skalarprodukt.", category: "Vektorer", activityKey: "W", prereqs: ["V02", "G03"] },
  { code: "V05", titleDa: "Projektion", objectiveDa: "Projicere en vektor på en retning.", category: "Vektorer", activityKey: "G", prereqs: ["V04"] },
  { code: "V06", titleDa: "Determinant og areal", objectiveDa: "Fortolke determinanten som orienteret areal.", category: "Vektorer", activityKey: "G", prereqs: ["V02"] },
  { code: "V07", titleDa: "Linjer med vektorer", objectiveDa: "Bruge parameter- og normalvektorbeskrivelser af linjer.", category: "Vektorer", activityKey: "G", prereqs: ["V04", "G09"] },
  { code: "V08", titleDa: "Cirklens parameterfremstilling", objectiveDa: "Forbinde en parameter med positionen på en cirkel.", category: "Vektorer", activityKey: "G", prereqs: ["V01", "F16", "G12"] },
  { code: "V09", titleDa: "Vektorer i rummet", objectiveDa: "Beregne længder og skalarprodukter i rummet.", category: "Vektorer", activityKey: "G", prereqs: ["V04"] },
  { code: "V10", titleDa: "Vektorprodukt og planer", objectiveDa: "Konstruere normalvektorer og planers ligninger.", category: "Vektorer", activityKey: "G", prereqs: ["V09"] },
  { code: "V11", titleDa: "Rumlige skæringer og afstande", objectiveDa: "Bestemme skæringer og afstande mellem linjer og planer.", category: "Vektorer", activityKey: "W", prereqs: ["V07", "V10"] },
  { code: "V12", titleDa: "Kugler og rumlige vinkler", objectiveDa: "Analysere kugler og vinkler i rummet.", category: "Vektorer", activityKey: "G", prereqs: ["V09", "V10", "G12"] },
  { code: "V13", titleDa: "Vektorfunktioner", objectiveDa: "Forbinde parameterkurver med en bevægelsesbane.", category: "Vektorer", activityKey: "G", prereqs: ["V01", "F13"] },
  { code: "V14", titleDa: "Hastighed, acceleration og fart", objectiveDa: "Differentiere bevægelse og skelne fart fra hastighed.", category: "Vektorer", activityKey: "G", prereqs: ["V13", "D03", "D05"] },

  // Differentiation
  { code: "D01", titleDa: "Sekant og ændringshastighed", objectiveDa: "Beregne og fortolke gennemsnitlig ændringshastighed.", category: "Differentialregning", activityKey: "G", prereqs: ["F02", "F04"] },
  { code: "D02", titleDa: "Differentialkvotient", objectiveDa: "Forklare lokal ændringshastighed med mindre intervaller.", category: "Differentialregning", activityKey: "G", prereqs: ["D01"] },
  { code: "D03", titleDa: "Polynomiers afledte", objectiveDa: "Differentiere lineære funktioner og polynomier.", category: "Differentialregning", activityKey: "W", prereqs: ["D02", "A03"] },
  { code: "D04", titleDa: "Sum, differens og konstant", objectiveDa: "Kombinere sum-, differens- og konstantregler.", category: "Differentialregning", activityKey: "W", prereqs: ["D03"] },
  { code: "D05", titleDa: "Eksponentialfunktioners afledte", objectiveDa: "Differentiere eksponentielle modeller.", category: "Differentialregning", activityKey: "W", prereqs: ["D02", "F06"] },
  { code: "D06", titleDa: "Tangentens ligning", objectiveDa: "Bestemme tangentens ligning i et punkt.", category: "Differentialregning", activityKey: "G", prereqs: ["D03", "F02"] },
  { code: "D07", titleDa: "Monotoniforhold og ekstrema", objectiveDa: "Begrunde monotoni og ekstrema med fortegnet af den afledede.", category: "Differentialregning", activityKey: "W", prereqs: ["D04", "D06"] },
  { code: "D08", titleDa: "Optimering", objectiveDa: "Optimere en model og kontrollere randpunkter.", category: "Differentialregning", activityKey: "M", prereqs: ["D07", "F04"] },
  { code: "D09", titleDa: "Produktreglen", objectiveDa: "Anvende produktreglen og kontrollere ved omskrivning.", category: "Differentialregning", activityKey: "W", prereqs: ["D04"] },
  { code: "D10", titleDa: "Kædereglen", objectiveDa: "Identificere indre og ydre funktion og bruge kædereglen.", category: "Differentialregning", activityKey: "W", prereqs: ["D04", "F13"] },
  { code: "D11", titleDa: "Potens- og logaritmeafledte", objectiveDa: "Differentiere potens- og logaritmefunktioner med domænekrav.", category: "Differentialregning", activityKey: "W", prereqs: ["D02", "F08", "F12"] },
  { code: "D12", titleDa: "Trigonometriske afledte", objectiveDa: "Differentiere trigonometriske funktioner.", category: "Differentialregning", activityKey: "W", prereqs: ["D02", "F16"] },
  { code: "D13", titleDa: "Grænseværdi og kontinuitet", objectiveDa: "Skelne mellem kontinuitet og differentiabilitet.", category: "Differentialregning", activityKey: "G", prereqs: ["D02", "F04"] },
  { code: "D14", titleDa: "Anden afledede og krumning", objectiveDa: "Fortolke krumning og vendepunkter med anden afledede.", category: "Differentialregning", activityKey: "G", prereqs: ["D07"] },

  // Integration
  { code: "I01", titleDa: "Stamfunktion og integrationsprøve", objectiveDa: "Kontrollere en stamfunktion ved differentiation.", category: "Integralregning", activityKey: "W", prereqs: ["D04"] },
  { code: "I02", titleDa: "Areal under positiv graf", objectiveDa: "Beregne areal under en positiv graf med en stamfunktion.", category: "Integralregning", activityKey: "G", prereqs: ["I01", "F04"] },
  { code: "I03", titleDa: "Ubestemte integraler", objectiveDa: "Bestemme ubestemte integraler med integrationskonstant.", category: "Integralregning", activityKey: "W", prereqs: ["I01"] },
  { code: "I04", titleDa: "Bestemt integral og fortegn", objectiveDa: "Skelne mellem fortegnet integral og geometrisk areal.", category: "Integralregning", activityKey: "G", prereqs: ["I02"] },
  { code: "I05", titleDa: "Integrationsregler", objectiveDa: "Integrere summer, differenser og konstante faktorer.", category: "Integralregning", activityKey: "W", prereqs: ["I03", "D04"] },
  { code: "I06", titleDa: "Flere stamfunktioner", objectiveDa: "Vælge stamfunktioner fra relevante funktionsfamilier.", category: "Integralregning", activityKey: "W", prereqs: ["I05", "D05", "D11"] },
  { code: "I07", titleDa: "Integration ved substitution", objectiveDa: "Vælge substitution og omforme grænser korrekt.", category: "Integralregning", activityKey: "W", prereqs: ["I05", "D10"] },
  { code: "I08", titleDa: "Areal mellem grafer", objectiveDa: "Bestemme skæringer og integrere forskellen mellem grafer.", category: "Integralregning", activityKey: "G", prereqs: ["I04", "A07"] },
  { code: "I09", titleDa: "Rumfang ved integration", objectiveDa: "Beregne rumfang af passende omdrejningslegemer.", category: "Integralregning", activityKey: "M", prereqs: ["I04", "G07"] },
  { code: "I10", titleDa: "Kurvelængde", objectiveDa: "Beregne kurvelængde ved hjælp af den afledede.", category: "Integralregning", activityKey: "N", prereqs: ["I04", "D03"] },

  // Differential equations and numerical/discrete methods
  { code: "E01", titleDa: "Differentialligninger og kontrol", objectiveDa: "Kontrollere en foreslået løsning ved indsættelse.", category: "Differentialligninger", activityKey: "W", prereqs: ["D04", "I01"] },
  { code: "E02", titleDa: "Begyndelsesbetingelser", objectiveDa: "Skelne mellem generel og partikulær løsning.", category: "Differentialligninger", activityKey: "W", prereqs: ["E01", "A06"] },
  { code: "E03", titleDa: "Vækstmodeller", objectiveDa: "Løse og fortolke grundlæggende vækstdifferentialligninger.", category: "Differentialligninger", activityKey: "M", prereqs: ["E02", "I06"] },
  { code: "E04", titleDa: "Logistisk vækst", objectiveDa: "Fortolke logistisk vækst og ligevægte.", category: "Differentialligninger", activityKey: "G", prereqs: ["E03"] },
  { code: "E05", titleDa: "Separation af variable", objectiveDa: "Separere variable, integrere og kontrollere udelukkelser.", category: "Differentialligninger", activityKey: "W", prereqs: ["E02", "I07"] },
  { code: "E06", titleDa: "Hældningsfelter", objectiveDa: "Aflæse lokale hældninger og løsningsforløb.", category: "Differentialligninger", activityKey: "G", prereqs: ["E01", "D06"] },
  { code: "E07", titleDa: "Eulers metode", objectiveDa: "Approksimere en løsning med Euler og sammenligne skridtlængder.", category: "Differentialligninger", activityKey: "N", prereqs: ["E02"] },
  { code: "N01", titleDa: "Newtons metode", objectiveDa: "Iterere rødder med Newtons metode og genkende fejltilfælde.", category: "Numeriske metoder", activityKey: "N", prereqs: ["D06", "A07"] },
  { code: "N02", titleDa: "Talfølger og rekursion", objectiveDa: "Beregne og fortolke led i talfølger.", category: "Numeriske metoder", activityKey: "N", prereqs: ["A02"] },
  { code: "N03", titleDa: "Diskrete modeller", objectiveDa: "Opbygge og vurdere en rekursiv model.", category: "Numeriske metoder", activityKey: "M", prereqs: ["N02", "A04"] },

  // Statistics and probability
  { code: "P01", titleDa: "Data og diagrammer", objectiveDa: "Organisere observationer og vælge egnede diagrammer.", category: "Statistik", activityKey: "D", prereqs: ["R04"] },
  { code: "P02", titleDa: "Statistiske deskriptorer", objectiveDa: "Fortolke centrum og spredning i en kontekst.", category: "Statistik", activityKey: "D", prereqs: ["P01", "A01"] },
  { code: "P03", titleDa: "Grupperede observationer", objectiveDa: "Arbejde med intervaller og grupperede observationer.", category: "Statistik", activityKey: "D", prereqs: ["P02"] },
  { code: "P04", titleDa: "Stikprøver og repræsentativitet", objectiveDa: "Vurdere udvælgelsesbias og stikprøvens begrænsninger.", category: "Statistik", activityKey: "D", prereqs: ["P01"] },
  { code: "P05", titleDa: "Sandsynlighedsfelter", objectiveDa: "Definere udfald og hændelser samt beregne sandsynligheder.", category: "Statistik", activityKey: "D", prereqs: ["A04"] },
  { code: "P06", titleDa: "Kombinatorik", objectiveDa: "Tælle udfald med kombinationer og fakultet.", category: "Statistik", activityKey: "W", prereqs: ["P05", "A01"] },
  { code: "P07", titleDa: "Betinget sandsynlighed", objectiveDa: "Anvende betinget sandsynlighed korrekt.", category: "Statistik", activityKey: "D", prereqs: ["P05"] },
  { code: "P08", titleDa: "Stokastiske variable", objectiveDa: "Fortolke middelværdi og standardafvigelse for stokastiske variable.", category: "Statistik", activityKey: "D", prereqs: ["P05", "P02"] },
  { code: "P09", titleDa: "Binomialfordelingen", objectiveDa: "Kontrollere antagelser og beregne binomialsandsynligheder.", category: "Statistik", activityKey: "D", prereqs: ["P06", "P08"] },
  { code: "P10", titleDa: "Estimation af sandsynlighed", objectiveDa: "Estimere en populationsandel fra observationer.", category: "Statistik", activityKey: "D", prereqs: ["P09"] },
  { code: "P11", titleDa: "Binomialtest", objectiveDa: "Opstille hypoteser og fortolke et forkastelsesområde.", category: "Statistik", activityKey: "D", prereqs: ["P09", "P10"] },
  { code: "P12", titleDa: "Konfidensinterval for andel", objectiveDa: "Konstruere og fortolke et konfidensinterval for en andel.", category: "Statistik", activityKey: "D", prereqs: ["P10"] },
  { code: "P13", titleDa: "Normalfordelingen", objectiveDa: "Beregne og fortolke normalfordelingssandsynligheder.", category: "Statistik", activityKey: "G", prereqs: ["P08"] },
  { code: "P14", titleDa: "Konfidensinterval for middelværdi", objectiveDa: "Estimere en middelværdi med begrundede antagelser.", category: "Statistik", activityKey: "D", prereqs: ["P13", "P04"] },
  { code: "P15", titleDa: "Chi-i-anden: fordeling", objectiveDa: "Sammenligne observerede og forventede hyppigheder.", category: "Statistik", activityKey: "D", prereqs: ["P05", "P04"] },
  { code: "P16", titleDa: "Chi-i-anden: uafhængighed", objectiveDa: "Teste sammenhæng i en krydstabel.", category: "Statistik", activityKey: "D", prereqs: ["P15"] },
  { code: "P17", titleDa: "Usikkerhed på regressionshældning", objectiveDa: "Fortolke et konfidensinterval for en regressionshældning.", category: "Statistik", activityKey: "D", prereqs: ["F10", "P14"] },

  // Finance and two-variable optimization
  { code: "B01", titleDa: "Indekstal", objectiveDa: "Sammenligne indekserede ændringer med et basisår.", category: "Finans", activityKey: "M", prereqs: ["A04"] },
  { code: "B02", titleDa: "Kapitalværdi og terminer", objectiveDa: "Sammenholde pengeværdier på forskellige tidspunkter.", category: "Finans", activityKey: "M", prereqs: ["A05"] },
  { code: "B03", titleDa: "Opsparingsannuitet", objectiveDa: "Beregne slutværdi af regelmæssige indbetalinger.", category: "Finans", activityKey: "M", prereqs: ["B02"] },
  { code: "B04", titleDa: "Låneannuitet", objectiveDa: "Forbinde hovedstol, ydelse, rente og antal terminer.", category: "Finans", activityKey: "M", prereqs: ["B02", "A06"] },
  { code: "B05", titleDa: "Amortisering og restgæld", objectiveDa: "Opstille amortiseringsplan og beregne restgæld.", category: "Finans", activityKey: "D", prereqs: ["B04"] },
  { code: "B06", titleDa: "Effektiv og gennemsnitlig rente", objectiveDa: "Sammenligne renter med ens perioder og betingelser.", category: "Finans", activityKey: "M", prereqs: ["B02", "A09"] },
  { code: "O01", titleDa: "Lineær optimering", objectiveDa: "Optimere en målfunktion under lineære begrænsninger.", category: "Optimering", activityKey: "G", prereqs: ["A08", "F02"] },
  { code: "O02", titleDa: "Følsomhedsanalyse", objectiveDa: "Undersøge hvordan et optimum ændres med forudsætningerne.", category: "Optimering", activityKey: "G", prereqs: ["O01"] },
  { code: "O03", titleDa: "Kvadratisk optimering i to variable", objectiveDa: "Fortolke niveaukurver og bundne optima i to variable.", category: "Optimering", activityKey: "G", prereqs: ["O01", "F05"] },

  // Communication, reasoning and modelling
  { code: "Q01", titleDa: "En matematisk besvarelse", objectiveDa: "Præsentere antagelser, metode, beregning og konklusion.", category: "Kommunikation", activityKey: "E", prereqs: ["A06"] },
  { code: "Q02", titleDa: "Forklaring, eksempel og bevis", objectiveDa: "Skelne et eksempel fra et generelt argument eller bevis.", category: "Kommunikation", activityKey: "E", prereqs: [] },
  { code: "Q03", titleDa: "Mundtlig matematik", objectiveDa: "Forklare et emne mundtligt og svare på opfølgning.", category: "Kommunikation", activityKey: "E", prereqs: [] },
  { code: "Q04", titleDa: "Fra situation til model", objectiveDa: "Definere variable, antagelser og modelbegrænsninger.", category: "Kommunikation", activityKey: "M", prereqs: ["F09"] },
  { code: "Q05", titleDa: "Digitale værktøjer med dokumentation", objectiveDa: "Dokumentere digitale kommandoer, output og egen kontrol.", category: "Kommunikation", activityKey: "W", prereqs: ["A07"] },
  { code: "Q06", titleDa: "Ukendt problem og faglig tekst", objectiveDa: "Udtrække information og overføre en kendt metode til et ukendt problem.", category: "Kommunikation", activityKey: "E", prereqs: [] },
];

const TRACKS = [
  { programme: "stx" as const, level: "c" as const, displayName: "STX C", sourceUrl: "https://uvm.dk/media/1zcfdvxu/240613-matematik-c-stx-august-2024.pdf" },
  { programme: "stx" as const, level: "b" as const, displayName: "STX B", sourceUrl: "https://uvm.dk/media/koupojgn/240613-matematik-b-stx-august-2024.pdf" },
  { programme: "stx" as const, level: "a" as const, displayName: "STX A", sourceUrl: "https://uvm.dk/media/yleizedu/240613-matematik-a-stx-august-2024.pdf" },
  { programme: "hhx" as const, level: "c" as const, displayName: "HHX C", sourceUrl: "https://uvm.dk/media/nfcbjhjn/240613-matematik-c-hhx-august-2024.pdf" },
  { programme: "hhx" as const, level: "b" as const, displayName: "HHX B", sourceUrl: "https://uvm.dk/media/nbzjuwzo/240613-matematik-b-hhx-august-2024.pdf" },
  { programme: "hhx" as const, level: "a" as const, displayName: "HHX A", sourceUrl: "https://uvm.dk/media/k1ihv3vw/240613-matematik-a-hhx-august-2024.pdf" },
  { programme: "htx" as const, level: "b" as const, displayName: "HTX B", sourceUrl: "https://uvm.dk/media/xtzdmyzt/240613-matematik-b-htx-august-2024.pdf" },
  { programme: "htx" as const, level: "a" as const, displayName: "HTX A", sourceUrl: "https://uvm.dk/media/bmxhesaz/240613-matematik-a-htx-august-2024.pdf" },
];

const SOURCE_RECORDS = [
  { code: "S-C", title: "STX C curriculum", url: "https://uvm.dk/media/1zcfdvxu/240613-matematik-c-stx-august-2024.pdf", sectionRef: "§§2.1–2.3" },
  { code: "S-B", title: "STX B curriculum", url: "https://uvm.dk/media/koupojgn/240613-matematik-b-stx-august-2024.pdf", sectionRef: "§§2.1–2.3" },
  { code: "S-A", title: "STX A curriculum", url: "https://uvm.dk/media/yleizedu/240613-matematik-a-stx-august-2024.pdf", sectionRef: "§§2.1–2.3" },
  { code: "H-C", title: "HHX C curriculum", url: "https://uvm.dk/media/nfcbjhjn/240613-matematik-c-hhx-august-2024.pdf", sectionRef: "§§2.1–2.3" },
  { code: "H-B", title: "HHX B curriculum", url: "https://uvm.dk/media/nbzjuwzo/240613-matematik-b-hhx-august-2024.pdf", sectionRef: "§§2.1–2.3" },
  { code: "H-A", title: "HHX A curriculum", url: "https://uvm.dk/media/k1ihv3vw/240613-matematik-a-hhx-august-2024.pdf", sectionRef: "§§2.1–2.3" },
  { code: "T-B", title: "HTX B curriculum", url: "https://uvm.dk/media/xtzdmyzt/240613-matematik-b-htx-august-2024.pdf", sectionRef: "§§2.1–2.3" },
  { code: "T-A", title: "HTX A curriculum", url: "https://uvm.dk/media/bmxhesaz/240613-matematik-a-htx-august-2024.pdf", sectionRef: "§§2.1–2.3" },
  { code: "G-SC", title: "STX C guidance, November 2025", url: "https://uvm.dk/media/jjljyqyj/251124-vejledning-til-laereplan-i-matematik-c-stx-november-2025-v2.pdf", sectionRef: "§2.2.3" },
  { code: "G-SB", title: "STX B guidance, November 2025", url: "https://uvm.dk/media/u0xjgxfu/251124-vejledning-til-laereplan-i-matematik-b-stx-november-2025-v2.pdf", sectionRef: "§2.2.2" },
  { code: "G-SA", title: "STX A guidance, November 2025", url: "https://uvm.dk/media/umtizhv0/251124-vejledning-til-laereplan-i-matematik-a-stx-november-2025-v2.pdf", sectionRef: "introduction" },
  { code: "G-HC", title: "HHX C guidance, 2024", url: "https://uvm.dk/media/4shpi2o2/240904-vejledning-matematik-c-hhx-2024.pdf", sectionRef: "§2.2" },
  { code: "G-HB", title: "HHX B guidance, 2024", url: "https://uvm.dk/media/gdfns3iw/240904-vejledning-matematik-b-hhx-2024.pdf", sectionRef: "§2.2" },
  { code: "G-HA", title: "HHX A guidance, 2024", url: "https://uvm.dk/media/zfkakwat/240904-vejledning-matematik-a-hhx-2024.pdf", sectionRef: "§2.2" },
  { code: "G-TB", title: "HTX B guidance, 2024", url: "https://uvm.dk/media/w0vkbisp/240909-vejledning-matematik-b-htx-2024.pdf", sectionRef: "§2.2" },
  { code: "G-TA", title: "HTX A guidance, 2024", url: "https://uvm.dk/media/m4xfdu3e/240904-vejledning-matematik-a-htx-2024.pdf", sectionRef: "§2.2" },
  { code: "EX-SB", title: "STX B example tasks, March 2025", url: "https://uvm.dk/media/mnafr2tj/250321vejledende-enkeltopgaver-matematik-b-stx-2024-v2.pdf", sectionRef: "preface" },
];

function expandRange(prefix: string, from: number, to: number): string[] {
  // Every catalogue code is 2-digit zero-padded (A01…A11, F01…F18, …).
  const out: string[] = [];
  for (let i = from; i <= to; i++) out.push(`${prefix}${String(i).padStart(2, "0")}`);
  return out;
}

// Each track's own explicit selection (§3) — "plus" chains already expanded.
const TRACK_LESSON_CODES: Record<string, string[]> = {
  "stx-c": [
    ...expandRange("A", 1, 7), "A09",
    ...expandRange("F", 1, 9),
    ...expandRange("G", 1, 6),
    "P01", "P02", "P03", "P05", "P06",
  ],
  "stx-b": [
    ...expandRange("A", 1, 9),
    ...expandRange("F", 1, 13),
    ...expandRange("G", 1, 6), ...expandRange("G", 8, 13),
    ...expandRange("D", 1, 11),
    "P01", "P02", "P03", "P05", "P06", "P08", "P09", "P10", "P11",
  ],
  "stx-a": [], // filled below (SB + additions)
  "hhx-c": [
    "A01", "A02", ...expandRange("A", 4, 7),
    ...expandRange("F", 1, 6), "F09", "F10", "F14",
    ...expandRange("P", 1, 4),
    ...expandRange("B", 1, 6),
  ],
  "hhx-b": [], // filled below (HC + additions)
  "hhx-a": [], // filled below (HB + additions)
  "htx-b": [
    ...expandRange("A", 1, 4), ...expandRange("A", 6, 10),
    ...expandRange("F", 1, 9), "F11", "F12", "F14", "F16", "F17",
    ...expandRange("G", 1, 15),
    ...expandRange("V", 1, 4),
    ...expandRange("D", 1, 8),
    "I01", "I02",
  ],
  "htx-a": [], // filled below (TB + additions)
};

TRACK_LESSON_CODES["stx-a"] = Array.from(new Set([
  ...TRACK_LESSON_CODES["stx-b"],
  "A10", "F16", "F17", "F18",
  "V01", "V02", "V04", "V05", "V06", "V07", "V08", "V09", "V10", "V11", "V12",
  "D12", "D13",
  ...expandRange("I", 1, 9),
  ...expandRange("E", 1, 7),
  "N01", "P13",
]));

TRACK_LESSON_CODES["hhx-b"] = Array.from(new Set([
  ...TRACK_LESSON_CODES["hhx-c"],
  "A03", "A09", "F11", "F15",
  ...expandRange("D", 1, 8),
  "P05", "P06", "P07", "P08", "P09", "P10", "P12", "P15", "P16",
]));

TRACK_LESSON_CODES["hhx-a"] = Array.from(new Set([
  ...TRACK_LESSON_CODES["hhx-b"],
  "F12", "F13", "F16",
  ...expandRange("D", 9, 14),
  ...expandRange("I", 1, 8),
  "E01", "E02",
  "P13", "P14", "P17",
  "O01", "O02", "O03",
]));

TRACK_LESSON_CODES["htx-a"] = Array.from(new Set([
  ...TRACK_LESSON_CODES["htx-b"],
  "A11", "F13",
  "V05", "V07", "V09", "V10", "V11", "V13", "V14",
  ...expandRange("D", 9, 13),
  ...expandRange("I", 3, 10),
  "E01", "E02", "E06", "E07",
  "N01", "N02", "N03",
]));

// Q01–Q06 (communication/reasoning) apply across every track, per the blueprint.
for (const key of Object.keys(TRACK_LESSON_CODES)) {
  TRACK_LESSON_CODES[key] = Array.from(
    new Set([...TRACK_LESSON_CODES[key], "Q01", "Q02", "Q03", "Q04", "Q05", "Q06"]),
  );
}

const TRACK_KEY_TO_SOURCE_CODE: Record<string, string> = {
  "stx-c": "S-C", "stx-b": "S-B", "stx-a": "S-A",
  "hhx-c": "H-C", "hhx-b": "H-B", "hhx-a": "H-A",
  "htx-b": "T-B", "htx-a": "T-A",
};

async function main() {
  const [curriculumVersion] = await db
    .insert(curriculumVersions)
    .values({ label: "2024-08", effectiveFrom: new Date("2024-08-01") })
    .onConflictDoNothing({ target: curriculumVersions.label })
    .returning();

  const cv =
    curriculumVersion ??
    (await db.select().from(curriculumVersions).where(eq(curriculumVersions.label, "2024-08")).limit(1))[0];

  const sourceRecordIdByCode = new Map<string, string>();
  for (const s of SOURCE_RECORDS) {
    const [existing] = await db.select().from(sourceRecords).where(eq(sourceRecords.code, s.code)).limit(1);
    if (existing) {
      sourceRecordIdByCode.set(s.code, existing.id);
      continue;
    }
    const [inserted] = await db
      .insert(sourceRecords)
      .values({ ...s, checkedAt: new Date("2026-09-13") })
      .returning();
    sourceRecordIdByCode.set(s.code, inserted.id);
  }

  const trackIdByKey = new Map<string, string>();
  for (const t of TRACKS) {
    const key = `${t.programme}-${t.level}`;
    const [existing] = await db
      .select()
      .from(tracks)
      .where(eq(tracks.displayName, t.displayName))
      .limit(1);
    if (existing) {
      trackIdByKey.set(key, existing.id);
      continue;
    }
    const [inserted] = await db
      .insert(tracks)
      .values({
        programme: t.programme,
        level: t.level,
        curriculumVersionId: cv.id,
        displayName: t.displayName,
        sourceUrl: t.sourceUrl,
      })
      .returning();
    trackIdByKey.set(key, inserted.id);
  }

  const lessonIdByCode = new Map<string, string>();
  const skillIdByCode = new Map<string, string>();
  let updatedCount = 0;
  for (const l of LESSONS) {
    let [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, l.code)).limit(1);
    if (!lesson) {
      [lesson] = await db
        .insert(lessons)
        .values({
          catalogueCode: l.code,
          titleDa: l.titleDa,
          objectiveDa: l.objectiveDa,
          category: l.category,
          activityKey: l.activityKey,
        })
        .returning();
    } else if (
      lesson.titleDa !== l.titleDa ||
      lesson.objectiveDa !== l.objectiveDa ||
      lesson.category !== l.category ||
      lesson.activityKey !== l.activityKey
    ) {
      // Catalogue metadata (title/objective/category/activity) is owned by
      // this seed and kept in sync on every run. Authored content — status,
      // video, explanation, worked example, GeoGebra/written-practice config
      // — belongs to the lesson-authoring scripts and is never touched here.
      [lesson] = await db
        .update(lessons)
        .set({ titleDa: l.titleDa, objectiveDa: l.objectiveDa, category: l.category, activityKey: l.activityKey })
        .where(eq(lessons.id, lesson.id))
        .returning();
      updatedCount++;
    }
    lessonIdByCode.set(l.code, lesson.id);

    let [skill] = await db.select().from(skills).where(eq(skills.lessonId, lesson.id)).limit(1);
    if (!skill) {
      [skill] = await db
        .insert(skills)
        .values({ lessonId: lesson.id, code: l.code, descriptionDa: l.objectiveDa })
        .returning();
    }
    skillIdByCode.set(l.code, skill.id);
  }

  for (const l of LESSONS) {
    const skillId = skillIdByCode.get(l.code)!;
    for (const prereqCode of l.prereqs) {
      const prereqSkillId = skillIdByCode.get(prereqCode);
      if (!prereqSkillId) continue; // "Relevant topic" or similar non-code prereqs are skipped
      await db
        .insert(prerequisiteEdges)
        .values({ skillId, prerequisiteSkillId: prereqSkillId })
        .onConflictDoNothing({ target: [prerequisiteEdges.skillId, prerequisiteEdges.prerequisiteSkillId] });
    }
  }

  let mappingCount = 0;
  for (const [trackKey, codes] of Object.entries(TRACK_LESSON_CODES)) {
    const trackId = trackIdByKey.get(trackKey)!;
    const sourceRecordId = sourceRecordIdByCode.get(TRACK_KEY_TO_SOURCE_CODE[trackKey]);

    const existingForTrack = await db
      .select({ lessonId: trackLessonMappings.lessonId })
      .from(trackLessonMappings)
      .where(eq(trackLessonMappings.trackId, trackId));
    const existingLessonIds = new Set(existingForTrack.map((m) => m.lessonId));

    let sortOrder = 0;
    for (const code of codes) {
      const lessonId = lessonIdByCode.get(code);
      if (!lessonId) continue;
      if (existingLessonIds.has(lessonId)) {
        sortOrder++;
        continue;
      }
      await db.insert(trackLessonMappings).values({
        trackId,
        lessonId,
        category: "core_area_decomposition",
        sourceRecordId,
        publicationStatus: "draft",
        sortOrder,
      });
      sortOrder++;
      mappingCount++;
    }
  }

  console.log(`Seeded curriculum catalogue: ${LESSONS.length} lessons (${updatedCount} metadata updates), ${TRACKS.length} tracks, ${mappingCount} new track-lesson mappings, ${SOURCE_RECORDS.length} source records.`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
