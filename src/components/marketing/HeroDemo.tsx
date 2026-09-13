"use client";

import { GeoGebraApplet } from "@/components/geogebra/GeoGebraApplet";

export function HeroDemo() {
  return (
    <div className="flex flex-col gap-2">
      <div className="overflow-hidden rounded-sm border border-[var(--mkt-grid)] bg-white">
        <GeoGebraApplet
          appName="graphing"
          setupCommands={["f(x)=0.3x^2-x-2", "A=Point(f)"]}
          width={480}
          height={360}
        />
      </div>
      <p className="text-sm text-[var(--mkt-ink-soft)]">
        Træk i punktet på kurven — sådan ser en interaktiv opgave ud.
      </p>
    </div>
  );
}
