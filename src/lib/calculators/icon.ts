import {
  Triangle,
  Percent,
  Variable,
  Divide,
  Shapes,
  Box,
  BarChart3,
  ArrowLeftRight,
  LineChart,
  Calculator,
  type LucideIcon,
} from "lucide-react";
import type { CalculatorSlug } from "./registry";

const CALCULATOR_ICONS: Record<CalculatorSlug, LucideIcon> = {
  pythagorean: Triangle,
  percentage: Percent,
  "equation-solver": Variable,
  fraction: Divide,
  geometry: Shapes,
  "area-volume": Box,
  statistics: BarChart3,
  "unit-converter": ArrowLeftRight,
  graphing: LineChart,
};

export function calculatorIcon(slug: CalculatorSlug): LucideIcon {
  return CALCULATOR_ICONS[slug] ?? Calculator;
}
