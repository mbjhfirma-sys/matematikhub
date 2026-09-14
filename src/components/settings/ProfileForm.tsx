"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateProfile } from "@/lib/auth/actions";

export function ProfileForm({
  tracksList,
  currentTrackId,
  currentSchoolYear,
}: {
  tracksList: { id: string; displayName: string }[];
  currentTrackId: string | null;
  currentSchoolYear: "1g" | "2g" | "3g" | null;
}) {
  const router = useRouter();
  const [trackId, setTrackId] = useState(currentTrackId ?? "");
  const [schoolYear, setSchoolYear] = useState<"1g" | "2g" | "3g" | "">(currentSchoolYear ?? "");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!trackId) return;
    setStatus("saving");
    try {
      await updateProfile({ trackId, schoolYear: schoolYear || undefined });
      setStatus("saved");
      router.refresh();
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="track" className="text-sm font-medium">
          Spor
        </label>
        <select
          id="track"
          required
          value={trackId}
          onChange={(e) => setTrackId(e.target.value)}
          className="rounded-md border border-neutral-300 px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900"
        >
          <option value="">Vælg dit spor</option>
          {tracksList.map((t) => (
            <option key={t.id} value={t.id}>
              {t.displayName}
            </option>
          ))}
        </select>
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

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={status === "saving" || !trackId}
          className="self-start rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {status === "saving" ? "Gemmer…" : "Gem"}
        </button>
        {status === "saved" && <span className="text-sm text-neutral-500">Gemt.</span>}
        {status === "error" && (
          <span className="text-sm text-red-600 dark:text-red-400">Der opstod en fejl. Prøv igen.</span>
        )}
      </div>
    </form>
  );
}
