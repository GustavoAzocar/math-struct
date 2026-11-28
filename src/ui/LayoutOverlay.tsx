import { useEffect, useRef, type PointerEvent } from "react";
import { clamp, type Point } from "../core/model";
import { intersects } from "./selection";
import {
  rulerTicks,
  rulerUnits,
  type Guide,
  type RegionBox,
  type RulerUnit,
} from "./layout";
import type { Bounds } from "./viewport";

interface Props {
  origin: Point;
  viewport: Bounds;
  factor: number;
  scale: number;
  unit: RulerUnit;
  rulers: boolean;
  guides: readonly Guide[];
  line?: number;
  preview?: readonly RegionBox[];
  point: (e: { clientX: number; clientY: number }) => Point;
  onGuideChange?: (id: string, position: number) => void;
  onGuideRemove?: (id: string) => void;
}
function GuideLine({ guide, ...p }: Props & { guide: Guide }) {
  const cleanup = useRef<(() => void) | null>(null);
  useEffect(() => () => cleanup.current?.(), []);
  const vertical = guide.axis === "x";
  const label = vertical ? "Guia vertical" : "Guia horizontal";
  function drag(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const el = e.currentTarget;
    el.focus({ preventScroll: true });
    const start = p.point(e)[guide.axis];
    const position = guide.position;
    let next = position;
    el.setPointerCapture(e.pointerId);
    function move(ev: globalThis.PointerEvent) {
      if (ev.pointerId !== e.pointerId) return;
      next = clamp(
        position + p.point(ev)[guide.axis] - start,
        0,
        Number.MAX_SAFE_INTEGER,
      );
      p.onGuideChange?.(guide.id, next);
    }
    function finish(ev: globalThis.PointerEvent) {
      if (ev.pointerId !== e.pointerId) return;
      if (ev.type === "pointerup") move(ev);
      else p.onGuideChange?.(guide.id, position);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", finish);
      el.removeEventListener("pointercancel", finish);
      el.removeEventListener("lostpointercapture", finish);
      window.removeEventListener("keydown", cancel);
      cleanup.current = null;
    }
    function cancel(ev: KeyboardEvent) {
      if (ev.key !== "Escape") return;
      finish(
        new globalThis.PointerEvent("pointercancel", {
          pointerId: e.pointerId,
        }),
      );
      if (el.hasPointerCapture(e.pointerId))
        el.releasePointerCapture(e.pointerId);
    }
    cleanup.current = () =>
      finish(
        new globalThis.PointerEvent("pointercancel", {
          pointerId: e.pointerId,
        }),
      );
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", finish);
    el.addEventListener("pointercancel", finish);
    el.addEventListener("lostpointercapture", finish);
    window.addEventListener("keydown", cancel);
  }
  return (
    <div
      className={"layout-guide " + (vertical ? "vertical" : "horizontal")}
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-orientation={vertical ? "vertical" : "horizontal"}
      aria-valuemin={0}
      aria-valuemax={Number.MAX_SAFE_INTEGER}
      aria-valuenow={guide.position}
      title={
        label +
        " · " +
        (guide.position / rulerUnits[p.unit].pixels).toLocaleString("pt-BR", {
          maximumFractionDigits: 3,
        }) +
        " " +
        rulerUnits[p.unit].name
      }
      style={{
        left:
          ((vertical ? guide.position : p.viewport.left) - p.origin.x) *
          p.factor,
        top:
          ((vertical ? p.viewport.top : guide.position) - p.origin.y) *
          p.factor,
        width: vertical
          ? undefined
          : (p.viewport.right - p.viewport.left) * p.factor,
        height: vertical
          ? (p.viewport.bottom - p.viewport.top) * p.factor
          : undefined,
      }}
      onPointerDown={drag}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        const direction = vertical
          ? { ArrowLeft: -1, ArrowRight: 1 }
          : { ArrowUp: -1, ArrowDown: 1 };
        const step = direction[e.key as keyof typeof direction];
        if (step !== undefined) {
          e.preventDefault();
          e.stopPropagation();
          p.onGuideChange?.(
            guide.id,
            clamp(
              guide.position + step * (e.shiftKey ? 8 : 1),
              0,
              Number.MAX_SAFE_INTEGER,
            ),
          );
        }
        if (e.key === "Delete" || e.key === "Backspace") {
          e.preventDefault();
          e.stopPropagation();
          p.onGuideRemove?.(guide.id);
        }
      }}
    >
      <span className="guide-label">
        {vertical ? "V" : "H"} ·{" "}
        {(guide.position / rulerUnits[p.unit].pixels).toLocaleString("pt-BR", {
          maximumFractionDigits: 2,
        })}{" "}
        {rulerUnits[p.unit].name}
      </span>
    </div>
  );
}
export function LayoutOverlay(p: Props) {
  const { viewport: v, origin: o, factor: f } = p;
  const left = (v.left - o.x) * f,
    top = (v.top - o.y) * f;
  const width = (v.right - v.left) * f,
    height = (v.bottom - v.top) * f;
  const format = (n: number) =>
    n.toLocaleString("pt-BR", { maximumFractionDigits: 3 });
  return (
    <div className="layout-overlay">
      {p.preview
        ?.filter((b) =>
          intersects(v, {
            left: b.x,
            top: b.y,
            right: b.x + b.width,
            bottom: b.y + b.height,
          }),
        )
        .map((b) => (
          <div
            key={b.id}
            className="layout-preview-box"
            data-preview-region={b.id}
            style={{
              left: (b.x - o.x) * f,
              top: (b.y - o.y) * f,
              width: Math.max(2, b.width * f),
              height: Math.max(2, b.height * f),
            }}
          />
        ))}
      {p.line !== undefined && (
        <div
          className="space-line"
          style={{ left, top: (p.line - o.y) * f, width }}
        >
          <span>Linha de espaço · Y={format(p.line)} px</span>
        </div>
      )}
      {p.guides.map((g) => (
        <GuideLine key={g.id} guide={g} {...p} />
      ))}
      {p.rulers && (
        <>
          <svg
            className="layout-ruler horizontal"
            role="img"
            aria-label={"Régua horizontal em " + rulerUnits[p.unit].name}
            width={width}
            height={20}
            style={{ left, top }}
          >
            <rect width="100%" height="100%" fill="#f3f1fa" />
            {rulerTicks(v.left, v.right, p.unit, p.scale).map((tick, i) => (
              <g
                key={i}
                transform={`translate(${(tick.position - v.left) * f},0)`}
              >
                <path d="M0 14V20" stroke="#9586bb" />
                <text x="3" y="11">
                  {format(tick.value)}
                </text>
              </g>
            ))}
          </svg>
          <svg
            className="layout-ruler vertical"
            role="img"
            aria-label={"Régua vertical em " + rulerUnits[p.unit].name}
            width={24}
            height={height}
            style={{ left, top }}
          >
            <rect width="100%" height="100%" fill="#f3f1fa" />
            {rulerTicks(v.top, v.bottom, p.unit, p.scale).map((tick, i) => (
              <g
                key={i}
                transform={`translate(0,${(tick.position - v.top) * f})`}
              >
                <path d="M18 0H24" stroke="#9586bb" />
                <text x="3" y="-3" transform="rotate(90)">
                  {format(tick.value)}
                </text>
              </g>
            ))}
          </svg>
        </>
      )}
    </div>
  );
}
