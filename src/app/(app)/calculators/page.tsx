import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CALCULATORS } from "@/lib/calculators/registry";
import { calculatorIcon } from "@/lib/calculators/icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, IconBox } from "@/components/ui/Card";

export default function CalculatorsIndexPage() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <PageHeader
        section="Regnemaskiner"
        title="Regnemaskiner"
        subtitle="Hver regnemaskine viser hele udregningen trin for trin — ikke kun svaret."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {CALCULATORS.map((calc) => (
          <Link key={calc.slug} href={`/calculators/${calc.slug}`}>
            <Card hover className="group flex h-full flex-col gap-3">
              <div className="flex items-center justify-between">
                <IconBox icon={calculatorIcon(calc.slug)} />
                <ArrowRight
                  size={16}
                  className="text-neutral-300 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-500"
                />
              </div>
              <div>
                <p className="font-medium text-neutral-900 dark:text-white">{calc.titleDa}</p>
                <p className="mt-0.5 text-sm text-neutral-500">{calc.descriptionDa}</p>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
