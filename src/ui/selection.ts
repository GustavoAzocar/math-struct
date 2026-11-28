import { clamp, type Block, type Point, type Worksheet } from "../core/model";
import type { Bounds } from "./viewport";

export function intersects(a: Bounds, b: Bounds) {
  return (
    a.left <= b.right &&
    a.right >= b.left &&
    a.top <= b.bottom &&
    a.bottom >= b.top
  );
}

// Clamp the delta once for the entire group: snapping or clamping individual
// regions changes their spacing, especially for fractional document positions.
export function groupDelta(blocks: readonly Block[], delta: Point): Point {
  if (!blocks.length) return { x: 0, y: 0 };
  return {
    x: clamp(
      delta.x,
      -Math.min(...blocks.map((b) => b.x)),
      Number.MAX_SAFE_INTEGER - Math.max(...blocks.map((b) => b.x)),
    ),
    y: clamp(
      delta.y,
      -Math.min(...blocks.map((b) => b.y)),
      Number.MAX_SAFE_INTEGER - Math.max(...blocks.map((b) => b.y)),
    ),
  };
}

export function moveRegions(
  doc: Worksheet,
  ids: readonly string[],
  delta: Point,
): Worksheet {
  const selected = new Set(ids);
  const actual = groupDelta(
    doc.blocks.filter((b) => selected.has(b.id)),
    delta,
  );
  if (!actual.x && !actual.y) return doc;
  return {
    ...doc,
    blocks: doc.blocks.map((b) =>
      selected.has(b.id) ? { ...b, x: b.x + actual.x, y: b.y + actual.y } : b,
    ),
  };
}
