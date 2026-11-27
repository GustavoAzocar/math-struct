export const PAGE_WIDTH = 794;
export const PAGE_HEIGHT = 1123;
export const BODY_WIDTH = 682;
export const BODY_HEIGHT = 902;
export type BlockKind = "equation" | "text" | "plot" | "image" | "summary";

interface Base {
  id: string;
  x: number;
  y: number;
  w: number;
  label: string;
}
export interface Equation extends Base {
  kind: "equation";
  source: string;
  unit: string;
  precision: number;
  substitution: boolean;
}
export interface Note extends Base {
  kind: "text";
  text: string;
  style: "body" | "heading";
}
export interface Plot extends Base {
  kind: "plot";
  expression: string;
  variable: string;
  start: string;
  end: string;
  xUnit: string;
  yUnit: string;
}
export interface Figure extends Base {
  kind: "image";
  src: string;
  height: number;
}
export interface Summary extends Base {
  kind: "summary";
  target: string;
}
export type Block = Equation | Note | Plot | Figure | Summary;
export interface Sheet {
  id: string;
  name: string;
  blocks: Block[];
}
export interface Worksheet {
  format: "openstruct.mathstruct";
  version: 1;
  title: string;
  pages: Sheet[];
}
export const uid = () => crypto.randomUUID();
export function blank(): Worksheet {
  return {
    format: "openstruct.mathstruct",
    version: 1,
    title: "Sem título",
    pages: [{ id: uid(), name: "Memória de cálculo", blocks: [] }],
  };
}
export function ordered(page: Sheet) {
  return [...page.blocks].sort(
    (a, b) => a.y - b.y || a.x - b.x || a.id.localeCompare(b.id, "en"),
  );
}
export const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));
export function blockHeight(b: Block) {
  if (b.kind === "plot") return 212;
  if (b.kind === "image") return b.height + (b.label ? 23 : 0);
  if (b.kind === "text")
    return (
      (b.style === "heading" ? 26 : 22) *
      b.text
        .split("\n")
        .reduce(
          (n, l) =>
            n +
            Math.max(
              1,
              Math.ceil(
                l.length / Math.max(7, b.w / (b.style === "heading" ? 10 : 7)),
              ),
            ),
          0,
        )
    );
  if (b.kind === "summary") return 70;
  return b.substitution ? 91 : 69;
}
export function createBlock(kind: BlockKind, x: number, y: number): Block {
  const widths = {
    equation: 330,
    text: 470,
    plot: 570,
    image: 300,
    summary: 320,
  };
  const w = widths[kind];
  const base = {
    id: uid(),
    x: clamp(x, 0, BODY_WIDTH - w),
    y: 0,
    w,
    label: "",
  };
  let b: Block;
  switch (kind) {
    case "equation":
      b = {
        ...base,
        kind,
        source: "",
        unit: "",
        precision: 4,
        substitution: false,
      };
      break;
    case "text":
      b = { ...base, kind, text: "Novo texto", style: "body" };
      break;
    case "plot":
      b = {
        ...base,
        kind,
        label: "Gráfico XY",
        expression: "x",
        variable: "x",
        start: "0",
        end: "1",
        xUnit: "",
        yUnit: "",
      };
      break;
    case "image":
      b = { ...base, kind, src: "", height: 120 };
      break;
    case "summary":
      b = { ...base, kind, target: "" };
      break;
  }
  b.y = clamp(y, 0, BODY_HEIGHT - blockHeight(b));
  return b;
}
export function placeBlock(page: Sheet, block: Block): Block {
  const candidates = [
    0,
    ...ordered(page).map((b) => Math.ceil((b.y + blockHeight(b) + 12) / 8) * 8),
  ];
  const y = candidates.find(
    (y) =>
      y + blockHeight(block) <= BODY_HEIGHT &&
      page.blocks.every(
        (b) =>
          b.x + b.w <= block.x ||
          block.x + block.w <= b.x ||
          y >= b.y + blockHeight(b) + 6 ||
          y + blockHeight(block) <= b.y - 6,
      ),
  );
  return {
    ...block,
    y: y ?? clamp(block.y, 0, BODY_HEIGHT - blockHeight(block)),
  };
}
