import { clamp, type Point } from "../core/model";

export const GUTTER = 32;
export const MAX_ZOOM = 4;
export const MIN_ZOOM = 0.1;
export const SCROLL_WINDOW = 1024 * 1024; // physical CSS pixels

export interface Bounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}
export interface Camera {
  corner: Point;
  scale: number;
}

// Keep local CSS positions within browser layout limits, even near a distant region.
export function scrollOrigin(start: number, origin: number, scale: number) {
  const offset = (start - origin) * scale;
  if (
    offset < 0 ||
    offset > SCROLL_WINDOW * 0.75 ||
    (origin > 0 && offset < SCROLL_WINDOW * 0.25)
  )
    return Math.min(
      start,
      Math.max(-GUTTER, start - SCROLL_WINDOW / (2 * scale)),
    );
  return origin;
}

// Native scroll offsets can round to device pixels. Carry the fractional
// translation in the layer origin so repeated zooms keep the same anchor.
export function zoomOrigin(start: number, previous: number, scale: number) {
  const origin = scrollOrigin(start, previous, scale);
  const offset = (start - origin) * scale;
  return origin + (offset - Math.round(offset)) / scale;
}

export function fitCamera(
  bounds: Bounds,
  width: number,
  height: number,
): Camera {
  const w = bounds.right - bounds.left,
    h = bounds.bottom - bounds.top;
  const scale = Math.min(
    1,
    Math.max(1, width - 2 * GUTTER) / Math.max(1, w),
    Math.max(1, height - 2 * GUTTER) / Math.max(1, h),
  );
  return {
    scale,
    corner: {
      x: bounds.left - (width / scale - w) / 2,
      y: bounds.top - (height / scale - h) / 2,
    },
  };
}

export function zoomStep(scale: number, direction: number) {
  // An overview may be much smaller than the manual zoom range. The first
  // zoom-in returns to a regular increment, from which all presets are reachable.
  return clamp((Math.round(scale * 10) + direction) / 10, MIN_ZOOM, MAX_ZOOM);
}

export function zoomPercent(scale: number) {
  const percent = scale * 100;
  return percent < 0.01
    ? "< 0,01%"
    : percent.toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + "%";
}
