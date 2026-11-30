"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { AlertCircle, GraduationCap } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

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
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-neutral-50 px-4 py-12 dark:bg-neutral-950">
      <Link href="/" className="flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 font-display text-lg font-bold text-white">
          m
        </span>
        <span className="font-display text-xl font-semibold text-neutral-900 dark:text-neutral-100">
          LearnMath<span className="text-brand-500">.</span>
        </span>
      </Link>

      <Card className="w-full max-w-sm">
        <div className="mb-6">
          <h1 className="font-display text-xl font-bold text-neutral-900 dark:text-white">Opret konto</h1>
          <p className="mt-1 text-sm text-neutral-500">Kom i gang med din matematiktræning.</p>
          {trackDisplayName && (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
              <GraduationCap size={13} /> Spor: {trackDisplayName}
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {!trackId && (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="track" className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
                Spor
              </label>
              <select
                id="track"
                required
                value={selectedTrackId}
                onChange={(e) => setSelectedTrackId(e.target.value)}
                className="rounded-lg border border-neutral-300 px-3 py-2.5 text-sm transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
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

          <div className="flex flex-col gap-1.5">
            <label htmlFor="name" className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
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
              className="rounded-lg border border-neutral-300 px-3 py-2.5 text-sm transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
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
              className="rounded-lg border border-neutral-300 px-3 py-2.5 text-sm transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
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
              className="rounded-lg border border-neutral-300 px-3 py-2.5 text-sm transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
            />
            <span className="text-xs text-neutral-500">Mindst 8 tegn.</span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="schoolYear" className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
              Årgang
            </label>
            <select
              id="schoolYear"
              value={schoolYear}
              onChange={(e) => setSchoolYear(e.target.value as typeof schoolYear)}
              className="rounded-lg border border-neutral-300 px-3 py-2.5 text-sm transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
            >
              <option value="">Vælg årgang (valgfrit)</option>
              <option value="1g">1.g</option>
              <option value="2g">2.g</option>
              <option value="3g">3.g</option>
            </select>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
            >
              <AlertCircle size={15} className="shrink-0" /> {error}
            </div>
          )}

          <Button type="submit" isLoading={isSubmitting} className="mt-1 w-full">
            {isSubmitting ? "Opretter konto…" : "Opret konto"}
          </Button>
        </form>
      </Card>

      <p className="text-sm text-neutral-500">
        Har du allerede en konto?{" "}
        <Link href="/signin" className="font-medium text-brand-600 hover:underline dark:text-brand-300">
          Log ind
        </Link>
      </p>
    </main>
  );
}
