export const PAPER_FORMATS = {
  A4: [794, 1123],
  A3: [1123, 1587],
  Letter: [816, 1056],
} as const;
export type PaperName = keyof typeof PAPER_FORMATS;
export type Orientation = "portrait" | "landscape";
export interface Margins {
  top: number;
  right: number;
  bottom: number;
  left: number;
}
export interface PrintSettings {
  paper: PaperName;
  orientation: Orientation;
  margins?: Margins;
}
export const DEFAULT_MARGINS: Margins = {
  top: 56,
  right: 56,
  bottom: 56,
  left: 56,
};
export const PX_PER_MM = 96 / 25.4;
// Reserve the original header/footer so v1 and older v2 files print identically.
export function paperGeometry(settings: PrintSettings) {
  const format = PAPER_FORMATS[settings.paper];
  if (!format || !["portrait", "landscape"].includes(settings.orientation))
    throw new Error("Formato ou orientação de papel inválidos.");
  const [width, height] =
    settings.orientation === "landscape" ? [format[1], format[0]] : format;
  const margins = settings.margins ?? DEFAULT_MARGINS;
  const bodyTop = margins.top + 79;
  const bodyWidth = width - margins.left - margins.right;
  const bodyHeight = height - bodyTop - margins.bottom - 30;
  if (
    [margins.top, margins.right, margins.bottom, margins.left].some(
      (v) => !Number.isFinite(v) || v < 0,
    ) ||
    bodyWidth < 90 ||
    bodyHeight < 90
  )
    throw new Error(
      "Margens inválidas: deixe pelo menos 90 px de largura e altura para o conteúdo.",
    );
  return { width, height, margins, bodyTop, bodyWidth, bodyHeight };
}
export type PaperGeometry = ReturnType<typeof paperGeometry>;
