import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Point, Sheet } from "../core/model";
import type { Bounds } from "./viewport";

// This is the same logical content band rendered inside Paper. Margins are
// drawn alongside it: no page chrome is inserted into the document coordinates.
export function PrintLimits({
  pages,
  origin,
  scale,
  viewport,
  onMove,
}: {
  pages: readonly Sheet[];
  origin: Point;
  scale: number;
  viewport: Bounds;
  onMove: (id: string, y: number) => void;
}) {
  const [preview, setPreview] = useState<{ id: string; y: number } | null>(
    null,
  );
  const cleanup = useRef<(() => void) | null>(null);
  useEffect(() => () => cleanup.current?.(), []);
  function drag(e: PointerEvent<HTMLButtonElement>, page: Sheet) {
    if (e.button !== 0 || !e.isPrimary) return;
    e.preventDefault();
    e.stopPropagation();
    cleanup.current?.();
    const handle = e.currentTarget,
      start = e.clientY,
      initial = page.startY;
    let y = initial;
    const position = (event: globalThis.PointerEvent) =>
      Math.max(1, Math.round(initial + (event.clientY - start) / scale));
    function move(event: globalThis.PointerEvent) {
      if (event.pointerId !== e.pointerId) return;
      y = position(event);
      setPreview({ id: page.id, y });
    }
    function finish(event: globalThis.PointerEvent) {
      if (event.pointerId !== e.pointerId) return;
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", finish);
      handle.removeEventListener("pointercancel", finish);
      handle.removeEventListener("lostpointercapture", finish);
      window.removeEventListener("keydown", cancel, true);
      cleanup.current = null;
      setPreview(null);
      if (event.type === "pointerup") {
        y = position(event);
        if (y !== initial) onMove(page.id, y);
      }
      if (handle.hasPointerCapture(e.pointerId))
        handle.releasePointerCapture(e.pointerId);
    }
    function cancel(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        finish(
          new globalThis.PointerEvent("pointercancel", {
            pointerId: e.pointerId,
          }),
        );
      }
    }
    handle.setPointerCapture(e.pointerId);
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", finish);
    handle.addEventListener("pointercancel", finish);
    handle.addEventListener("lostpointercapture", finish);
    window.addEventListener("keydown", cancel, true);
    cleanup.current = () =>
      finish(
        new globalThis.PointerEvent("pointercancel", {
          pointerId: e.pointerId,
        }),
      );
  }
  return (
    <div className="print-limits" aria-label="Limites de impressão">
      {pages.map((page, i) => {
        const g = page.geometry,
          height = page.contentHeight;
        if (
          page.startY + g.bodyHeight + g.margins.bottom + 30 <
            viewport.top - 120 / scale ||
          page.startY - g.bodyTop > viewport.bottom + 120 / scale
        )
          return null;
        const left = -origin.x * scale,
          top = (page.startY - origin.y) * scale;
        const labelLeft = Math.max(
          left,
          (viewport.left - origin.x) * scale + 8,
        );
        const breakY = preview?.id === page.id ? preview.y : page.startY;
        return (
          <div key={page.id}>
            <div
              className="print-content-limit"
              data-print-page={page.id}
              style={{
                left,
                top,
                width: g.bodyWidth * scale,
                height: height * scale,
              }}
            />
            <div
              className="print-margin print-margin-left"
              style={{
                left: left - g.margins.left * scale,
                top,
                width: g.margins.left * scale,
                height: height * scale,
              }}
            />
            <div
              className="print-margin"
              style={{
                left: left + g.bodyWidth * scale,
                top,
                width: g.margins.right * scale,
                height: height * scale,
              }}
            />
            <div
              className="print-margin print-margin-horizontal"
              title="Margem superior"
              style={{
                left: left - g.margins.left * scale,
                top: top - g.bodyTop * scale,
                width: g.width * scale,
                height: g.margins.top * scale,
              }}
            />
            <div
              className="print-margin print-margin-horizontal"
              title="Margem inferior"
              style={{
                left: left - g.margins.left * scale,
                top: top + (g.bodyHeight + 30) * scale,
                width: g.width * scale,
                height: g.margins.bottom * scale,
              }}
            />
            <span
              className="print-limit-label"
              style={{ left: labelLeft, top: top - (i > 0 ? 32 : 22) }}
            >
              {i + 1} · {page.name} · {g.width} × {g.height} px · área útil{" "}
              {g.bodyWidth.toFixed(1)} × {g.bodyHeight.toFixed(1)}
            </span>
            {i > 0 && (
              <button
                className="print-break"
                aria-label={"Mover quebra de impressão: " + page.name}
                style={{
                  left: (viewport.left - origin.x) * scale + 8,
                  top: (breakY - origin.y) * scale - 12,
                  width: Math.max(
                    80,
                    (viewport.right - viewport.left) * scale - 24,
                  ),
                }}
                onPointerDown={(e) => drag(e, page)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                    e.preventDefault();
                    e.stopPropagation();
                    onMove(
                      page.id,
                      Math.max(
                        1,
                        page.startY +
                          (e.key === "ArrowUp" ? -1 : 1) *
                            (e.shiftKey ? 10 : 1),
                      ),
                    );
                  }
                }}
              >
                ↕ Quebra · Y={breakY}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
