"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";

export function SignUpForm({
  trackId,
  trackDisplayName,
  allTracks,
}: {
  trackId: string | null;
  trackDisplayName: string | null;
  // Only populated when the page wasn't reached via a ?track= link — lets
  // the form require a choice instead of silently signing someone up
  // trackless.
  allTracks: { id: string; displayName: string }[];
}) {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedTrackId, setSelectedTrackId] = useState("");
  const [schoolYear, setSchoolYear] = useState<"1g" | "2g" | "3g" | "">("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resolvedTrackId = trackId ?? selectedTrackId;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!resolvedTrackId) {
      setError("Vælg dit spor for at fortsætte.");
      return;
    }
    setError(null);
    setIsSubmitting(true);

    const response = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        email,
        password,
        trackId: resolvedTrackId,
        schoolYear: schoolYear || undefined,
      }),
    });

    const data = await response.json().catch(() => ({ ok: false }));

    if (!response.ok || !data.ok) {
      setError(data.error ?? "Der opstod en fejl. Prøv igen.");
      setIsSubmitting(false);
      return;
    }

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setIsSubmitting(false);

    if (!result || result.error) {
      setError("Kontoen blev oprettet, men login fejlede. Prøv at logge ind.");
      router.push("/signin");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 px-4">
      <div>
        <h1 className="text-2xl font-semibold">Opret konto</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Kom i gang med din matematiktræning.
        </p>
        {trackDisplayName && (
          <p className="mt-2 inline-block rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium dark:bg-neutral-800">
            Spor: {trackDisplayName}
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {!trackId && (
          <div className="flex flex-col gap-1">
            <label htmlFor="track" className="text-sm font-medium">
              Spor
            </label>
            <select
              id="track"
              required
              value={selectedTrackId}
              onChange={(e) => setSelectedTrackId(e.target.value)}
              className="rounded-md border border-neutral-300 px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900"
            >
              <option value="">Vælg dit spor</option>
              {allTracks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.displayName}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex flex-col gap-1">
          <label htmlFor="name" className="text-sm font-medium">
            Navn
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-md border border-neutral-300 px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="email" className="text-sm font-medium">
            E-mail
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-md border border-neutral-300 px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="password" className="text-sm font-medium">
            Adgangskode
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-md border border-neutral-300 px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900"
          />
          <span className="text-xs text-neutral-500">Mindst 8 tegn.</span>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="schoolYear" className="text-sm font-medium">
            Årgang
          </label>
          <select
            id="schoolYear"
            value={schoolYear}
            onChange={(e) => setSchoolYear(e.target.value as typeof schoolYear)}
            className="rounded-md border border-neutral-300 px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900"
          >
            <option value="">Vælg årgang (valgfrit)</option>
            <option value="1g">1.g</option>
            <option value="2g">2.g</option>
            <option value="3g">3.g</option>
          </select>
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-neutral-900 px-4 py-2 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-neutral-900"
        >
          {isSubmitting ? "Opretter konto…" : "Opret konto"}
        </button>
      </form>

      <p className="text-sm text-neutral-500">
        Har du allerede en konto?{" "}
        <Link href="/signin" className="font-medium underline">
          Log ind
        </Link>
      </p>
    </main>
  );
}
