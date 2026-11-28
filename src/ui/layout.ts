import { ordered, type Point, type Worksheet } from "../core/model";

export interface RegionBox extends Point {
  id: string;
  width: number;
  height: number;
}
export function measureRegions(root: HTMLElement, doc: Worksheet): RegionBox[] {
  const elements = new Map(
    Array.from(root.querySelectorAll<HTMLElement>("[data-region]")).map(
      (el) => [el.dataset.region!, el],
    ),
  );
  return doc.blocks.map((b) => {
    const el = elements.get(b.id)!;
    const rect = el.getBoundingClientRect();
    return {
      id: b.id,
      x: b.x,
      y: b.y,
      width: Math.max(rect.width, el.scrollWidth),
      height: Math.max(rect.height, el.scrollHeight),
    };
  });
}
export interface Position extends Point {
  id: string;
}
export type Axis = "x" | "y";
export type Alignment =
  | "left"
  | "center-x"
  | "right"
  | "top"
  | "center-y"
  | "bottom";
export type LayoutResult =
  | { positions: Position[]; error?: never }
  | { error: string; positions?: never };
export interface Guide {
  id: string;
  axis: Axis;
  position: number;
}
export const rulerUnits = {
  px: { name: "px", pixels: 1 },
  mm: { name: "mm", pixels: 96 / 25.4 },
  cm: { name: "cm", pixels: 96 / 2.54 },
  in: { name: "pol", pixels: 96 },
};
export type RulerUnit = keyof typeof rulerUnits;

function checked(positions: Position[]): LayoutResult {
  return positions.every(
    (p) =>
      Number.isFinite(p.x) &&
      Number.isFinite(p.y) &&
      p.x >= 0 &&
      p.y >= 0 &&
      p.x <= Number.MAX_SAFE_INTEGER &&
      p.y <= Number.MAX_SAFE_INTEGER,
  )
    ? { positions }
    : { error: "As posições excedem os limites das coordenadas do documento." };
}
export function alignRegions(
  boxes: readonly RegionBox[],
  mode: Alignment,
): LayoutResult {
  if (boxes.length < 2)
    return { error: "Selecione pelo menos duas regiões para alinhar." };
  const axis = ["left", "center-x", "right"].includes(mode) ? "x" : "y";
  const size = axis === "x" ? "width" : "height";
  const low = Math.min(...boxes.map((b) => b[axis]));
  const high = Math.max(...boxes.map((b) => b[axis] + b[size]));
  return checked(
    boxes.map((b) => ({
      id: b.id,
      x: b.x,
      y: b.y,
      [axis]: mode.startsWith("center")
        ? (low + high - b[size]) / 2
        : mode === "right" || mode === "bottom"
          ? high - b[size]
          : low,
    })),
  );
}
export function distributeRegions(
  boxes: readonly RegionBox[],
  axis: Axis,
): LayoutResult {
  if (boxes.length < 3)
    return { error: "Selecione pelo menos três regiões para distribuir." };
  const size = axis === "x" ? "width" : "height";
  const sorted = [...boxes].sort(
    (a, b) => a[axis] - b[axis] || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );
  const first = sorted[0],
    last = sorted.at(-1)!;
  const gap =
    (last[axis] +
      last[size] -
      first[axis] -
      sorted.reduce((sum, b) => sum + b[size], 0)) /
    (sorted.length - 1);
  if (gap < 0)
    return {
      error:
        "Não há espaço livre suficiente. Afaste as regiões dos extremos antes de distribuir.",
    };
  let next = first[axis];
  return checked(
    sorted.map((b, i) => {
      const coordinate = i === sorted.length - 1 ? last[axis] : next;
      next += b[size] + gap;
      return { id: b.id, x: b.x, y: b.y, [axis]: coordinate };
    }),
  );
}
export function alignToGuide(
  boxes: readonly RegionBox[],
  guide: Guide,
): LayoutResult {
  if (!boxes.length)
    return { error: "Selecione pelo menos uma região para usar a guia." };
  return checked(
    boxes.map((b) => ({
      id: b.id,
      x: b.x,
      y: b.y,
      [guide.axis]: guide.position,
    })),
  );
}
export function applyPositions(
  doc: Worksheet,
  positions: readonly Position[],
): Worksheet {
  const byId = new Map(positions.map((p) => [p.id, p]));
  let changed = false;
  const blocks = doc.blocks.map((b) => {
    const p = byId.get(b.id);
    if (!p || (p.x === b.x && p.y === b.y)) return b;
    changed = true;
    return { ...b, x: p.x, y: p.y };
  });
  return changed ? { ...doc, blocks } : doc;
}
export function verticalSpace(
  doc: Worksheet,
  boxes: readonly RegionBox[],
  line: number,
  delta: number,
): LayoutResult & { overlaps?: number; orderChanged?: boolean } {
  if (
    !Number.isFinite(line) ||
    line < 0 ||
    line > Number.MAX_SAFE_INTEGER ||
    !Number.isFinite(delta) ||
    !delta
  )
    return {
      error:
        "Informe uma linha válida e uma quantidade de espaço maior que zero.",
    };
  const positions = doc.blocks
    .filter((b) => b.y >= line)
    .map((b) => ({ id: b.id, x: b.x, y: b.y + delta }));
  if (!positions.length)
    return { error: "Não há regiões na linha escolhida ou abaixo dela." };
  const result = checked(positions);
  if (result.error) return result;
  const next = applyPositions(doc, positions);
  const before = ordered(doc.blocks),
    after = ordered(next.blocks);
  const orderChanged = before.some((b, i) => b.id !== after[i].id);
  const moved = new Set(positions.map((p) => p.id));
  let overlaps = 0;
  for (const a of boxes.filter((b) => moved.has(b.id))) {
    for (const b of boxes.filter((b) => !moved.has(b.id))) {
      if (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y + delta < b.y + b.height &&
        a.y + delta + a.height > b.y
      )
        overlaps++;
    }
  }
  return { ...result, overlaps, orderChanged };
}

// Keep the DOM bounded even when the camera visits coordinates near MAX_SAFE_INTEGER.
export function rulerTicks(
  low: number,
  high: number,
  unit: RulerUnit,
  scale: number,
) {
  const pixels = rulerUnits[unit].pixels;
  const ideal = 70 / Math.max(scale * pixels, Number.EPSILON);
  const magnitude = 10 ** Math.floor(Math.log10(ideal));
  const step = [1, 2, 5, 10].map((n) => n * magnitude).find((n) => n >= ideal)!;
  const pitch = step * pixels;
  const first = Math.ceil(low / pitch) * pitch;
  const count = Math.max(
    0,
    Math.min(200, Math.floor((high - first) / pitch) + 1),
  );
  return Array.from({ length: count }, (_, i) => ({
    position: first + i * pitch,
    value: (first + i * pitch) / pixels,
  }));
}
