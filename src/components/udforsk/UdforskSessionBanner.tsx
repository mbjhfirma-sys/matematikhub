import Link from "next/link";
import { Compass, ArrowRight, X } from "lucide-react";

/**
 * Shown only when a Demonstrate page was reached via Udforsk
 * (`?udforsk=1`) — zero effect on the normal Mine kurser Demonstrate
 * flow. Deliberately a static, always-available "next" control rather
 * than one gated on this specific instance's completion: the student
 * decides when they're done with the current activity (masterplan
 * consolidation directive §12's "natural checkpoints," read as the
 * student's own choice, not a forced gate), and the control needs no
 * knowledge of the widget's own internal completion state to work.
 */
export function UdforskSessionBanner({ currentLessonId }: { currentLessonId: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm dark:border-brand-900 dark:bg-brand-900/20">
      <span className="flex items-center gap-2 font-medium text-brand-800 dark:text-brand-200">
        <Compass size={16} /> Udforsk-session
      </span>
      <div className="flex items-center gap-4">
        <Link
          href={`/udforsk/next?exclude=${currentLessonId}`}
          className="flex items-center gap-1 font-medium text-brand-700 hover:underline dark:text-brand-300"
        >
          Næste udfordring <ArrowRight size={14} />
        </Link>
        <Link href="/udforsk" className="flex items-center gap-1 text-neutral-500 hover:underline dark:text-neutral-400">
          <X size={14} /> Afslut session
        </Link>
      </div>
    </div>
  );
}
