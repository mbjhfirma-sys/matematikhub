import Link from "next/link";
import { eq } from "drizzle-orm";
import { ArrowRight, Sigma } from "lucide-react";
import { db } from "@/lib/db";
import { users, tracks } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { ProfileForm } from "@/components/settings/ProfileForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, IconBox } from "@/components/ui/Card";

export default async function SettingsPage() {
  const user = await requireUser();
  const [fullUser] = await db.select().from(users).where(eq(users.id, user.id)).limit(1);
  const allTracks = await db
    .select({ id: tracks.id, displayName: tracks.displayName })
    .from(tracks)
    .orderBy(tracks.displayName);

  return (
    <div className="mx-auto flex max-w-md flex-col gap-8">
      <PageHeader
        section="Din studieprofil"
        title="Din studieprofil"
        subtitle="Dit spor bestemmer, hvilke emner du ser."
      />

      <Card>
        <ProfileForm
          tracksList={allTracks}
          currentTrackId={fullUser?.trackId ?? null}
          currentSchoolYear={fullUser?.schoolYear ?? null}
        />
      </Card>

      <Link href="/placering">
        <Card hover className="flex items-center gap-4">
          <IconBox icon={Sigma} />
          <div className="min-w-0 flex-1">
            <p className="font-medium text-neutral-900 dark:text-white">Er du i tvivl om dit niveau?</p>
            <p className="mt-0.5 text-sm text-neutral-500">Tag en kort øvelsesprøve i grundforløbets ligninger.</p>
          </div>
          <ArrowRight size={16} className="shrink-0 text-neutral-300" />
        </Card>
      </Link>
    </div>
  );
}
