import Link from "next/link";
import { CALCULATORS } from "@/lib/calculators/registry";

export default function CalculatorsIndexPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold">Regnemaskiner</h1>
      <p className="mt-1 text-neutral-500">
        Hver regnemaskine viser hele udregningen trin for trin — ikke kun
        svaret.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {CALCULATORS.map((calc) => (
          <Link
            key={calc.slug}
            href={`/calculators/${calc.slug}`}
            className="rounded-lg border border-neutral-200 p-4 hover:bg-neutral-50 dark:border-neutral-800 dark:hover:bg-neutral-900"
          >
            <p className="font-medium">{calc.titleDa}</p>
            <p className="mt-1 text-sm text-neutral-500">{calc.descriptionDa}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
