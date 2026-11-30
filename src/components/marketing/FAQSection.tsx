const FAQS = [
  {
    question: "Er LearnMath gratis?",
    answer: "Ja. Det er gratis at oprette en konto og øve dig.",
  },
  {
    question: "Hvilke spor og niveauer dækker I?",
    answer:
      "STX, HHX og HTX på C-, B- og A-niveau. Du vælger dit spor, når du opretter konto.",
  },
  {
    question: "Hvordan virker hjælpen, når jeg sidder fast?",
    answer:
      "Du får hjælp i tre trin — fra en forklaring af begrebet til et lignende eksempel løst. Du vælger selv hvor meget hjælp du har brug for.",
  },
  {
    question: "Retter I kun mod ét facit?",
    answer:
      "Nej. Dine svar bliver vurderet matematisk, ikke kun sammenlignet med ét bestemt udtryk — så en anden men korrekt omskrivning af svaret godkendes også.",
  },
  {
    question: "Skal jeg downloade en app?",
    answer:
      "Nej. LearnMath er en webapp, der virker i browseren på computer, tablet og mobil.",
  },
] as const;

export function FAQSection() {
  return (
    <section className="border-t border-[var(--mkt-grid)]">
      <div className="mx-auto max-w-3xl px-6 py-16 sm:py-20">
        <h2 className="text-center font-[family-name:var(--font-display)] text-3xl font-semibold">
          Spørgsmål og svar
        </h2>

        <div className="mt-10 flex flex-col divide-y divide-[var(--mkt-grid)] border-y border-[var(--mkt-grid)]">
          {FAQS.map((faq) => (
            <details key={faq.question} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                {faq.question}
                <span className="shrink-0 text-[var(--mkt-ink-soft)] transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-2 text-sm text-[var(--mkt-ink-soft)]">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
