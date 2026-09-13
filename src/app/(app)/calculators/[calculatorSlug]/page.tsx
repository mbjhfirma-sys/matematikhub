import { notFound } from "next/navigation";
import { CALCULATORS, type CalculatorSlug } from "@/lib/calculators/registry";
import { PythagoreanCalculator } from "@/components/calculators/PythagoreanCalculator";
import { PercentageCalculator } from "@/components/calculators/PercentageCalculator";
import { EquationSolverCalculator } from "@/components/calculators/EquationSolverCalculator";
import { FractionCalculator } from "@/components/calculators/FractionCalculator";
import { GeometryCalculator } from "@/components/calculators/GeometryCalculator";
import { AreaVolumeCalculator } from "@/components/calculators/AreaVolumeCalculator";
import { StatisticsCalculator } from "@/components/calculators/StatisticsCalculator";
import { UnitConverterCalculator } from "@/components/calculators/UnitConverterCalculator";
import { GraphingCalculator } from "@/components/calculators/GraphingCalculator";

const COMPONENTS: Record<CalculatorSlug, () => React.JSX.Element> = {
  pythagorean: PythagoreanCalculator,
  percentage: PercentageCalculator,
  "equation-solver": EquationSolverCalculator,
  fraction: FractionCalculator,
  geometry: GeometryCalculator,
  "area-volume": AreaVolumeCalculator,
  statistics: StatisticsCalculator,
  "unit-converter": UnitConverterCalculator,
  graphing: GraphingCalculator,
};

export function generateStaticParams() {
  return CALCULATORS.map((c) => ({ calculatorSlug: c.slug }));
}

export default async function CalculatorPage({
  params,
}: {
  params: Promise<{ calculatorSlug: string }>;
}) {
  const { calculatorSlug } = await params;
  const Component = COMPONENTS[calculatorSlug as CalculatorSlug];
  if (!Component) notFound();

  return <Component />;
}
