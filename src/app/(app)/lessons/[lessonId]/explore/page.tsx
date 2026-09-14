import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessons } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { GeoGebraApplet } from "@/components/geogebra/GeoGebraApplet";

export default async function ExplorePage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  await requireUser();

  const [lesson] = await db.select().from(lessons).where(eq(lessons.id, lessonId)).limit(1);
  if (!lesson) notFound();

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold">Udforsk: {lesson.titleDa}</h1>
        <Link href={`/lessons/${lesson.id}`} className="text-sm text-neutral-500 underline">
          Tilbage til lektionen
        </Link>
      </div>

      {lesson.explanationDa && (
        <div className="whitespace-pre-wrap leading-relaxed">{lesson.explanationDa}</div>
      )}

      {lesson.workedExampleDa && (
        <div className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
          <h2 className="font-medium">Løst eksempel</h2>
          <div className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">
            {lesson.workedExampleDa}
          </div>
        </div>
      )}

      {lesson.exploreGeogebraConfig && (
        <div className="flex flex-col gap-2">
          <h2 className="font-medium">Prøv det selv</h2>
          {lesson.exploreGeogebraConfig.promptDa && (
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              {lesson.exploreGeogebraConfig.promptDa}
            </p>
          )}
          <GeoGebraApplet
            appName={lesson.exploreGeogebraConfig.appName}
            setupCommands={lesson.exploreGeogebraConfig.setupCommands}
          />
        </div>
      )}

      <Link
        href={`/lessons/${lesson.id}/practise`}
        className="self-start rounded-md bg-neutral-900 px-4 py-2 font-medium text-white dark:bg-white dark:text-neutral-900"
      >
        Klar til at øve dig
      </Link>
    </div>
  );
}
