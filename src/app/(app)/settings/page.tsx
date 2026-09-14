import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users, tracks } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { ProfileForm } from "@/components/settings/ProfileForm";

export default async function SettingsPage() {
  const user = await requireUser();
  const [fullUser] = await db.select().from(users).where(eq(users.id, user.id)).limit(1);
  const allTracks = await db
    .select({ id: tracks.id, displayName: tracks.displayName })
    .from(tracks)
    .orderBy(tracks.displayName);

  return (
    <div className="mx-auto flex max-w-sm flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold">Din studieprofil</h1>
        <p className="mt-1 text-neutral-500">Dit spor bestemmer, hvilke emner du ser.</p>
      </div>

      <ProfileForm
        tracksList={allTracks}
        currentTrackId={fullUser?.trackId ?? null}
        currentSchoolYear={fullUser?.schoolYear ?? null}
      />
    </div>
  );
}
