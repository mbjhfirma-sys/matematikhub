import {
  Variable,
  TrendingUp,
  Shapes,
  Move3d,
  LineChart,
  AreaChart,
  Hash,
  BarChart3,
  Landmark,
  MessageSquare,
  Wrench,
  Spline,
  Crosshair,
  BookOpen,
  GraduationCap,
  type LucideIcon,
} from "lucide-react";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Algebra: Variable,
  Funktioner: TrendingUp,
  Geometri: Shapes,
  Vektorer: Move3d,
  Differentialregning: LineChart,
  Integralregning: AreaChart,
  Differentialligninger: Spline,
  "Numeriske metoder": Hash,
  Statistik: BarChart3,
  Finans: Landmark,
  Optimering: Crosshair,
  Kommunikation: MessageSquare,
  Reparation: Wrench,
  "HF Matematik C": GraduationCap,
};

export function categoryIcon(category: string): LucideIcon {
  return CATEGORY_ICONS[category] ?? BookOpen;
}

// Curriculum-sequence order (repair → core areas → applied areas) for
// grouping the course catalogue — not alphabetical, so the sequence itself
// carries meaning for a student browsing the full map.
export const CATEGORY_ORDER = [
  "HF Matematik C",
  "Reparation",
  "Algebra",
  "Funktioner",
  "Geometri",
  "Vektorer",
  "Differentialregning",
  "Integralregning",
  "Differentialligninger",
  "Numeriske metoder",
  "Statistik",
  "Finans",
  "Optimering",
  "Kommunikation",
];

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  "HF Matematik C": "Hele HF C-forløbet, afsnit for afsnit — fra tal og regning til statistik og sandsynlighed.",
  Reparation: "Genopfrisk det grundlæggende, når du har brug for det.",
  Algebra: "Regn sikkert, omskriv udtryk, og løs ligninger.",
  Funktioner: "Forbind forskrift, tabel, graf og situation.",
  Geometri: "Beregn og begrund i plan og rum.",
  Vektorer: "Beskriv retning, længde og geometri med koordinater.",
  Differentialregning: "Undersøg ændringshastighed og optimering.",
  Integralregning: "Arbejd med stamfunktioner, areal og rumfang.",
  Differentialligninger: "Byg og undersøg dynamiske modeller.",
  "Numeriske metoder": "Tilnærm løsninger, og kontrollér med iteration.",
  Statistik: "Organisér data, og begrund konklusioner.",
  Finans: "Modellér renter, annuiteter og økonomiske beslutninger.",
  Optimering: "Find det bedste resultat under givne betingelser.",
  Kommunikation: "Forklar metode, og dokumentér din løsning.",
};

export function categoryDescription(category: string): string | undefined {
  return CATEGORY_DESCRIPTIONS[category];
}
