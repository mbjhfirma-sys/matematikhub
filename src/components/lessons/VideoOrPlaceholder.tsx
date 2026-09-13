export function VideoOrPlaceholder({
  videoUrl,
  titleDa,
}: {
  videoUrl: string | null;
  titleDa: string;
}) {
  if (!videoUrl) {
    return (
      <div className="flex aspect-video flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-neutral-300 bg-neutral-50 text-neutral-400 dark:border-neutral-700 dark:bg-neutral-900">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          className="h-10 w-10"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.75 10.5l4.72-2.72a.75.75 0 011.13.65v8.14a.75.75 0 01-1.13.65l-4.72-2.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 9.75v9a2.25 2.25 0 002.25 2.25z"
          />
        </svg>
        <p className="px-4 text-center text-sm font-medium">{titleDa}</p>
        <p className="text-xs">Videoforklaring kommer snart</p>
      </div>
    );
  }

  return (
    <video src={videoUrl} controls className="aspect-video w-full rounded-lg bg-black" />
  );
}
