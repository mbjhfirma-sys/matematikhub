"use client";

import { forwardRef, useId, useImperativeHandle, useMemo, useState } from "react";
import { formatNum, formatSignedTerm } from "./mathFormat";

const WIDTH = 700;
const HEIGHT = 380;
const PAD = 36;

export type TangentGraphHandle = { reset: () => void };

/**
 * From-scratch interactive SVG — not the mockup's hardcoded path, since the
 * curve/tangent/axis scale all have to come from whatever f(x)=ax²+bx+c and
 * x₀ the generator actually produced. Dragging the slider explores a
 * different point's tangent; it's intentionally decoupled from the graded
 * question (the input field below is never synced from it), same as the
 * source mockup — see its unused applyCurrentTangentToInput. Unlike the
 * mockup's fixed "1 enhed = 70px" label, the scale note here is the real
 * computed px-per-unit for whatever window this instance needed.
 *
 * Exposes `reset()` via ref so the parent's header-level "Nulstil" button
 * (matching the mockup's placement next to the card title, not inside the
 * scrubber) can drive this component's internal explore state without
 * lifting it.
 */
export const TangentGraph = forwardRef<TangentGraphHandle, { a: number; b: number; c: number; x0: number }>(
  function TangentGraph({ a, b, c, x0 }, ref) {
  const gridId = useId();
  const [exploreX0, setExploreX0] = useState(x0);
  useImperativeHandle(ref, () => ({ reset: () => setExploreX0(x0) }), [x0]);

  const vertexX = -b / (2 * a);
  const sliderMin = Math.min(x0, vertexX, -3) - 1.5;
  const sliderMax = Math.max(x0, vertexX, 3) + 1.5;

  const geometry = useMemo(() => {
    const f = (x: number) => a * x * x + b * x + c;
    const fPrime = (x: number) => 2 * a * x + b;
    const candidateXs = [vertexX, x0, exploreX0];
    let xMin = Math.min(...candidateXs) - 1.8;
    let xMax = Math.max(...candidateXs) + 1.8;
    if (xMax - xMin < 5) {
      const mid = (xMax + xMin) / 2;
      xMin = mid - 2.5;
      xMax = mid + 2.5;
    }

    const SAMPLES = 48;
    const curvePoints: { x: number; y: number }[] = [];
    for (let i = 0; i <= SAMPLES; i++) {
      const x = xMin + ((xMax - xMin) * i) / SAMPLES;
      curvePoints.push({ x, y: f(x) });
    }

    const slope = fPrime(exploreX0);
    const y0 = f(exploreX0);
    const tangentIntercept = y0 - slope * exploreX0;
    const tangentAt = (x: number) => slope * x + tangentIntercept;

    const yCandidates = [...curvePoints.map((p) => p.y), tangentAt(xMin), tangentAt(xMax)].filter((y) =>
      Number.isFinite(y),
    );
    let yMin = Math.min(...yCandidates);
    let yMax = Math.max(...yCandidates);
    const yPad = Math.max(1, (yMax - yMin) * 0.18);
    yMin -= yPad;
    yMax += yPad;
    if (yMax - yMin < 3) {
      const mid = (yMax + yMin) / 2;
      yMin = mid - 1.8;
      yMax = mid + 1.8;
    }

    const scale = Math.min((WIDTH - 2 * PAD) / (xMax - xMin), (HEIGHT - 2 * PAD) / (yMax - yMin));
    const drawnWidth = (xMax - xMin) * scale;
    const drawnHeight = (yMax - yMin) * scale;
    const originX = (WIDTH - drawnWidth) / 2 - xMin * scale;
    const originY = (HEIGHT - drawnHeight) / 2 + yMax * scale;

    const toSvg = (x: number, y: number) => ({ x: originX + x * scale, y: originY - y * scale });

    const curvePath = curvePoints
      .map((p, i) => {
        const { x, y } = toSvg(p.x, p.y);
        return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(" ");

    const tangentStart = toSvg(xMin, tangentAt(xMin));
    const tangentEnd = toSvg(xMax, tangentAt(xMax));
    const point = toSvg(exploreX0, y0);
    const axisY = toSvg(0, 0).y;
    const axisX = toSvg(0, 0).x;

    const xTickStep = xMax - xMin > 12 ? 2 : 1;
    const xTicks: number[] = [];
    for (let t = Math.ceil(xMin / xTickStep) * xTickStep; t <= xMax; t += xTickStep) {
      if (Math.abs(t) > 0.001) xTicks.push(t);
    }
    const yTickStep = yMax - yMin > 12 ? 2 : 1;
    const yTicks: number[] = [];
    for (let t = Math.ceil(yMin / yTickStep) * yTickStep; t <= yMax; t += yTickStep) {
      if (Math.abs(t) > 0.001) yTicks.push(t);
    }

    return { curvePath, tangentStart, tangentEnd, point, axisX, axisY, xTicks, yTicks, toSvg, scale, slope, y0, tangentIntercept };
  }, [a, b, c, x0, exploreX0, vertexX]);

  const slopeLabel =
    Math.abs(geometry.slope) < 0.05
      ? "Vandret (ekstremum)"
      : geometry.slope > 0
        ? "Stigende kurve ↗"
        : "Faldende kurve ↘";
  const derivativeTag = `${formatNum(2 * a)}x ${formatSignedTerm(b, "")}`;

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--opg-outline-variant)]/20 bg-[var(--opg-surface-container-low)]/70 p-4 md:grid-cols-2">
        <div className="flex flex-col gap-1.5 rounded-lg border border-[var(--opg-outline-variant)]/20 bg-[var(--opg-surface-container-lowest)] p-3 shadow-xs">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-bold text-[var(--opg-on-surface)]">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--opg-primary)]" />
              Undersøg x₀ (røringspunkt)
            </span>
            <span className="rounded-full bg-[var(--opg-primary-fixed)] px-2.5 py-0.5 font-mono font-bold text-[var(--opg-on-primary-fixed)]">
              x₀ = {formatNum(exploreX0)}
            </span>
          </div>
          <input
            type="range"
            min={sliderMin}
            max={sliderMax}
            step={0.1}
            value={exploreX0}
            onChange={(e) => setExploreX0(Number(e.target.value))}
            className="h-2 w-full cursor-pointer rounded-lg bg-[var(--opg-surface-container)] accent-[var(--opg-primary)]"
          />
          <div className="flex items-center justify-between text-[10px] font-mono text-[var(--opg-outline-variant)]">
            <span>{formatNum(sliderMin)}</span>
            <span className="font-bold text-[var(--opg-secondary)]">Toppunkt: {formatNum(vertexX)} (a=0)</span>
            <span className="font-bold text-[var(--opg-primary)]">Opgavens punkt: {formatNum(x0)}</span>
            <span>{formatNum(sliderMax)}</span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-lg border border-[var(--opg-outline-variant)]/20 bg-[var(--opg-surface-container-lowest)] p-3 shadow-xs">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[var(--opg-on-surface)]">Differentialkvotient f&apos;(x₀):</span>
            <span className="rounded bg-[var(--opg-surface-container)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--opg-on-surface-variant)]">
              {derivativeTag}
            </span>
          </div>
          <div className="flex items-baseline gap-2 pt-1">
            <span className="font-mono text-xl font-extrabold tracking-tight text-[var(--opg-primary)]">
              a = {formatNum(geometry.slope)}
            </span>
            <span className="text-xs font-semibold text-[var(--opg-secondary)]">{slopeLabel}</span>
          </div>
          <span className="font-mono text-[11px] text-[var(--opg-on-surface-variant)]">
            Ligning: y = {formatNum(geometry.slope)}x {formatSignedTerm(geometry.tangentIntercept, "")}
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--opg-outline-variant)]/30 bg-[var(--opg-surface-warm)] p-3">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full text-[var(--opg-outline-variant)]">
          <defs>
            <pattern id={gridId} width={35} height={35} patternUnits="userSpaceOnUse">
              <path d="M 35 0 L 0 0 0 35" fill="none" stroke="currentColor" strokeOpacity={0.18} strokeWidth={1} />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${gridId})`} />

          {geometry.xTicks.map((t) => {
            const p = geometry.toSvg(t, 0);
            return (
              <g key={`x-${t}`}>
                <line x1={p.x} x2={p.x} y1={geometry.axisY - 4} y2={geometry.axisY + 4} stroke="currentColor" strokeWidth={1} />
                <text x={p.x - 4} y={geometry.axisY + 16} fontSize="10" fill="var(--opg-on-surface-variant)">
                  {formatNum(t)}
                </text>
              </g>
            );
          })}
          {geometry.yTicks.map((t) => {
            const p = geometry.toSvg(0, t);
            return (
              <g key={`y-${t}`}>
                <line x1={geometry.axisX - 4} x2={geometry.axisX + 4} y1={p.y} y2={p.y} stroke="currentColor" strokeWidth={1} />
                <text x={geometry.axisX + 7} y={p.y + 3} fontSize="10" fill="var(--opg-on-surface-variant)">
                  {formatNum(t)}
                </text>
              </g>
            );
          })}

          <line x1={0} x2={WIDTH} y1={geometry.axisY} y2={geometry.axisY} stroke="var(--opg-on-surface)" strokeWidth={1.5} />
          <line x1={geometry.axisX} x2={geometry.axisX} y1={0} y2={HEIGHT} stroke="var(--opg-on-surface)" strokeWidth={1.5} />

          <path d={geometry.curvePath} fill="none" stroke="var(--opg-primary)" strokeWidth={3} strokeLinecap="round" />

          <line
            x1={geometry.tangentStart.x}
            y1={geometry.tangentStart.y}
            x2={geometry.tangentEnd.x}
            y2={geometry.tangentEnd.y}
            stroke="var(--opg-error-alert)"
            strokeWidth={2.5}
            strokeDasharray="6,4"
          />

          <circle cx={geometry.point.x} cy={geometry.point.y} r={9} fill="var(--opg-primary)" fillOpacity={0.25} />
          <circle cx={geometry.point.x} cy={geometry.point.y} r={5.5} fill="var(--opg-on-surface)" stroke="#fff" strokeWidth={2} />
          <rect
            x={geometry.point.x + 10}
            y={geometry.point.y - 20}
            width={96}
            height={20}
            rx={5}
            fill="var(--opg-surface-container-lowest)"
            stroke="var(--opg-outline-variant)"
          />
          <text x={geometry.point.x + 15} y={geometry.point.y - 6} fontSize="11" fontWeight="bold" fill="var(--opg-on-surface)">
            P({formatNum(exploreX0)}, {formatNum(geometry.y0)}) • a = {formatNum(geometry.slope)}
          </text>
        </svg>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--opg-outline-variant)]/30 pt-2 text-[11px] font-semibold">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5 text-[var(--opg-primary)]">
              <span className="inline-block h-0.5 w-3 bg-[var(--opg-primary)]" /> f(x)
            </span>
            <span className="flex items-center gap-1.5 text-[var(--opg-error-alert)]">
              <span className="inline-block h-0.5 w-3 bg-[var(--opg-error-alert)]" /> Tangent i P
            </span>
            <span className="flex items-center gap-1.5 text-[var(--opg-on-surface-variant)]">
              <span className="inline-block h-2 w-2 rounded-full bg-[var(--opg-on-surface)]" /> Røringspunkt
            </span>
          </div>
          <span className="text-[var(--opg-on-surface-variant)] italic">1 enhed ≈ {Math.round(geometry.scale)}px</span>
        </div>
      </div>
    </div>
  );
  },
);
