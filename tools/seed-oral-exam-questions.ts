/**
 * Authors real oral exam prep questions for the stx C/B/A tracks, in the
 * format the official curriculum guidance itself describes: an overskrift
 * (topic headline) plus underpunkter (sub-points indicating expected
 * central elements, not a binding checklist) — see
 * research_notes/STX matematik curriculum roadmap/{b,a}-niveau.md,
 * Key Question 4. Each level's bank meets the real minimum size the
 * curriculum sets (C ≥8, B ≥11, A ≥14) and includes at least one question
 * rooted in supplerende stof, matching the real requirement that at least
 * one drawn question must come from there.
 *
 * C's questions are the shared foundation; B's bank is C's plus B-only
 * additions (differentiation, analytic geometry, binomial hypothesis
 * testing); A's is B's plus A-only additions (vectors, integral calculus,
 * differential equations, the normal distribution) — mirroring how the
 * curriculum itself nests each level's kernestof inside the next.
 */
import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import { tracks, oralExamQuestions } from "../src/lib/db/schema";

type QuestionSeed = {
  category: string;
  overskriftDa: string;
  underpunkterDa: string[];
  fromSupplerendeStof?: boolean;
};

const C_QUESTIONS: QuestionSeed[] = [
  {
    category: "Algebra",
    overskriftDa: "Ligninger og algebraisk regning",
    underpunkterDa: [
      "Gør rede for, hvordan man løser en ligning ved at anvende samme regneoperation på begge sider",
      "Forklar reglerne for parenteser og kvadratsætninger",
      "Giv et eksempel på en ligning, der modellerer en praktisk situation",
    ],
  },
  {
    category: "Funktioner",
    overskriftDa: "Lineære funktioner",
    underpunkterDa: [
      "Gør rede for sammenhængen mellem forskrift og graf for en lineær funktion",
      "Forklar betydningen af hældningskoefficienten a og konstanten b",
      "Giv et eksempel på en praktisk situation, der kan beskrives med en lineær model",
    ],
  },
  {
    category: "Funktioner",
    overskriftDa: "Andengradspolynomier",
    underpunkterDa: [
      "Gør rede for sammenhængen mellem diskriminant, rødder og graf",
      "Forklar, hvordan toppunktet bestemmes",
      "Diskuter betydningen af fortegnet for koefficienten a",
    ],
  },
  {
    category: "Funktioner",
    overskriftDa: "Eksponentiel vækst",
    underpunkterDa: [
      "Gør rede for forskriften for en eksponentiel funktion og betydningen af fremskrivningsfaktoren",
      "Forklar begreberne fordoblings- og halveringskonstant",
      "Giv et eksempel på en vækstsituation, der modelleres eksponentielt",
    ],
  },
  {
    category: "Geometri",
    overskriftDa: "Retvinklede trekanter og Pythagoras",
    underpunkterDa: [
      "Gør rede for Pythagoras' sætning og dens anvendelse",
      "Forklar sammenhængen mellem cosinus, sinus og tangens i en retvinklet trekant",
    ],
  },
  {
    category: "Geometri",
    overskriftDa: "Vilkårlige trekanter",
    underpunkterDa: [
      "Gør rede for sinus- og cosinusrelationerne",
      "Forklar, hvornår man bruger hvilken relation til at bestemme en ukendt side eller vinkel",
    ],
  },
  {
    category: "Statistik",
    overskriftDa: "Deskriptiv statistik",
    underpunkterDa: [
      "Gør rede for begreberne middelværdi, median og kvartiler",
      "Forklar, hvad et boksplot viser, og hvordan det aflæses",
    ],
  },
  {
    category: "Statistik",
    overskriftDa: "Sandsynlighedsregning og kombinatorik",
    underpunkterDa: [
      "Gør rede for begrebet et symmetrisk sandsynlighedsfelt",
      "Forklar, hvordan man tæller antal udfald med additions- og multiplikationsprincippet",
    ],
  },
  {
    category: "Statistik",
    fromSupplerendeStof: true,
    overskriftDa: "Matematisk modellering af et selvvalgt emne",
    underpunkterDa: [
      "Præsentér en selvvalgt problemstilling fra supplerende stof, hvor matematik bruges til at forstå en virkelig situation",
      "Gør rede for den anvendte metode og dens begrænsninger",
    ],
  },
];

const B_ONLY: QuestionSeed[] = [
  {
    category: "Differentialregning",
    overskriftDa: "Differentialkvotient og tangentligning",
    underpunkterDa: [
      "Gør rede for differentialkvotientens definition som grænseværdi af en differenskvotient",
      "Forklar, hvordan tangentens ligning bestemmes i et punkt",
    ],
  },
  {
    category: "Differentialregning",
    overskriftDa: "Monotoniforhold og ekstrema",
    underpunkterDa: [
      "Gør rede for sammenhængen mellem fortegnet for den afledede og monotoniforhold",
      "Forklar, hvordan lokale ekstrema bestemmes og klassificeres",
    ],
  },
  {
    category: "Geometri",
    overskriftDa: "Analytisk plangeometri",
    underpunkterDa: [
      "Gør rede for linjens ligning og sammenhængen mellem hældning og to punkter på linjen",
      "Forklar, hvordan afstanden fra et punkt til en linje bestemmes",
    ],
  },
  {
    category: "Statistik",
    overskriftDa: "Binomialfordelingen og binomialtest",
    underpunkterDa: [
      "Gør rede for binomialfordelingens antagelser og formlen for P(X=r)",
      "Forklar, hvordan et binomialtest opstilles med nulhypotese, kritisk område og acceptområde",
    ],
  },
  {
    category: "Statistik",
    fromSupplerendeStof: true,
    overskriftDa: "Matematikhistorisk perspektiv",
    underpunkterDa: [
      "Præsentér en selvvalgt matematikers bidrag og dets betydning for et emne i kernestoffet",
      "Perspektiver bidraget i forhold til nutidig anvendelse af matematik",
    ],
  },
];

const A_ONLY: QuestionSeed[] = [
  {
    category: "Vektorer",
    overskriftDa: "Vektorer i planen",
    underpunkterDa: [
      "Gør rede for skalarprodukt og dets sammenhæng med vinklen mellem to vektorer",
      "Forklar, hvordan determinanten bruges til at afgøre, om to vektorer er parallelle",
    ],
  },
  {
    category: "Vektorer",
    overskriftDa: "Vektorer i rummet",
    underpunkterDa: [
      "Gør rede for krydsproduktet og dets geometriske betydning",
      "Forklar, hvordan en plans ligning bestemmes ud fra en normalvektor",
    ],
  },
  {
    category: "Integralregning",
    overskriftDa: "Stamfunktioner og bestemt integral",
    underpunkterDa: [
      "Gør rede for sammenhængen mellem stamfunktion og bestemt integral",
      "Forklar, hvordan arealet mellem to grafer bestemmes ved integration",
    ],
  },
  {
    category: "Differentialligninger",
    overskriftDa: "Eksponentiel og logistisk vækst",
    underpunkterDa: [
      "Gør rede for differentialligningen y' = k·y og dens løsning",
      "Forklar den logistiske vækstmodel, og diskuter hvornår den er mere realistisk end den eksponentielle",
    ],
  },
  {
    category: "Statistik",
    overskriftDa: "Normalfordelingen",
    underpunkterDa: [
      "Gør rede for normalfordelingens tæthedsfunktion og 68-95-99,7%-reglen",
      "Forklar, hvordan sandsynligheder for en normalfordelt variabel bestemmes",
    ],
  },
  {
    category: "Differentialregning",
    fromSupplerendeStof: true,
    overskriftDa: "Optimering i en anvendt kontekst",
    underpunkterDa: [
      "Præsentér en selvvalgt optimeringsproblemstilling, og opstil en model for den",
      "Gør rede for, hvordan differentialregning bruges til at finde det optimale resultat",
    ],
  },
];

async function seedForTrack(
  level: "c" | "b" | "a",
  questions: QuestionSeed[],
) {
  const [track] = await db
    .select()
    .from(tracks)
    .where(and(eq(tracks.programme, "stx"), eq(tracks.level, level)))
    .limit(1);
  if (!track) throw new Error(`stx-${level} track not found — run db:seed:catalogue first.`);

  const existing = await db
    .select({ overskriftDa: oralExamQuestions.overskriftDa })
    .from(oralExamQuestions)
    .where(eq(oralExamQuestions.trackId, track.id));
  const existingTitles = new Set(existing.map((q) => q.overskriftDa));

  let added = 0;
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    if (existingTitles.has(q.overskriftDa)) continue;
    await db.insert(oralExamQuestions).values({
      trackId: track.id,
      category: q.category,
      overskriftDa: q.overskriftDa,
      underpunkterDa: q.underpunkterDa,
      fromSupplerendeStof: q.fromSupplerendeStof ?? false,
      sortOrder: i,
    });
    added++;
  }
  console.log(`${track.displayName}: ${added} new questions added (bank now ${questions.length}).`);
}

async function main() {
  await seedForTrack("c", C_QUESTIONS);
  await seedForTrack("b", [...C_QUESTIONS, ...B_ONLY]);
  await seedForTrack("a", [...C_QUESTIONS, ...B_ONLY, ...A_ONLY]);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
