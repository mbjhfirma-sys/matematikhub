"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="print:hidden rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium dark:border-neutral-700"
    >
      Udskriv / gem som PDF
    </button>
  );
}
