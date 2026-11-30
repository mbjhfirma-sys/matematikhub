"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { updateProfile } from "@/lib/auth/actions";
import { Button } from "@/components/ui/Button";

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
      <div className="flex flex-col gap-1.5">
        <label htmlFor="track" className="text-sm font-medium">
          Spor
        </label>
        <select
          id="track"
          required
          value={trackId}
          onChange={(e) => setTrackId(e.target.value)}
          className="rounded-lg border border-neutral-300 px-3 py-2.5 text-sm transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
        >
          <option value="">Vælg dit spor</option>
          {tracksList.map((t) => (
            <option key={t.id} value={t.id}>
              {t.displayName}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="schoolYear" className="text-sm font-medium">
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

      <div className="flex items-center gap-3 pt-1">
        <Button type="submit" isLoading={status === "saving"} disabled={!trackId} className="self-start">
          Gem
        </Button>
        {status === "saved" && (
          <span className="inline-flex items-center gap-1 text-sm text-emerald-600 dark:text-emerald-400">
            <Check size={15} /> Gemt
          </span>
        )}
        {status === "error" && (
          <span className="text-sm text-red-600 dark:text-red-400">Der opstod en fejl. Prøv igen.</span>
        )}
      </div>
    </form>
  );
}
