import Link from "next/link";

export function TrackPicker({
  tracks,
}: {
  tracks: { id: string; displayName: string }[];
}) {
  return (
    <section id="tracks" className="bg-[var(--mkt-wash-teal)]">
      <div className="mx-auto max-w-6xl px-6 py-12 sm:py-14">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold">
              Find dit spor
            </h2>
            <p className="mt-1 max-w-[48ch] text-sm text-[var(--mkt-ink-soft)]">
              Programme og niveau er ikke det samme som dit årgang — vælg
              begge, så du får det rigtige indhold.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {tracks.map((track) => (
            <Link
              key={track.id}
              href={`/signup?track=${track.id}`}
              className="rounded-full border border-[var(--mkt-ink)]/15 bg-[var(--mkt-white)] px-5 py-2.5 text-sm font-medium text-[var(--mkt-ink)] transition-colors hover:border-[var(--mkt-teal)] hover:bg-[var(--mkt-teal)] hover:text-white"
            >
              {track.displayName}
            </Link>
          ))}
          {tracks.length === 0 && (
            <p className="text-sm text-[var(--mkt-ink-soft)]">
              Sporene bliver tilføjet snart.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
