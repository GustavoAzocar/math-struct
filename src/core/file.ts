import { formulaSyntax } from "./syntax";
import { BODY_HEIGHT, BODY_WIDTH, type Block, type Worksheet } from "./model";

export const MAX_FILE_BYTES = 16 * 1024 * 1024;
export const validImage = (s: string) =>
  /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z\d+/]+={0,2}$/.test(s);
function obj(v: unknown): Record<string, unknown> {
  if (!v || typeof v !== "object" || Array.isArray(v))
    throw new Error("Objeto inválido no arquivo.");
  return v as Record<string, unknown>;
}
function str(v: unknown, limit = 1200) {
  if (typeof v !== "string" || v.length > limit)
    throw new Error("Campo de texto inválido no arquivo.");
  return v;
}
function num(v: unknown, min: number, max: number) {
  if (typeof v !== "number" || !Number.isFinite(v) || v < min || v > max)
    throw new Error("Coordenada ou propriedade numérica inválida.");
  return v;
}
export function deserialize(input: string): Worksheet {
  if (input.length > MAX_FILE_BYTES)
    throw new Error("O arquivo excede 16 MiB.");
  let data: unknown;
  try {
    data = JSON.parse(input);
  } catch {
    throw new Error("O arquivo não contém JSON válido.");
  }
  const d = obj(data);
  if (d.format !== "openstruct.mathstruct" || d.version !== 1)
    throw new Error("Formato ou versão de MathStruct incompatível.");
  if (!Array.isArray(d.pages) || d.pages.length < 1 || d.pages.length > 60)
    throw new Error("Número de páginas inválido.");
  const ids = new Set<string>();
  function uniqueId(v: unknown) {
    const id = str(v, 100);
    if (!id || ids.has(id))
      throw new Error("Identificador ausente ou repetido.");
    ids.add(id);
    return id;
  }
  let total = 0;
  const pages = d.pages.map((raw) => {
    const p = obj(raw),
      id = uniqueId(p.id);
    if (!Array.isArray(p.blocks) || (total += p.blocks.length) > 650)
      throw new Error("O documento excede o limite de 650 regiões.");
    const blocks = p.blocks.map((raw): Block => {
      const b = obj(raw),
        w = num(b.w, 90, BODY_WIDTH);
      const base = {
        id: uniqueId(b.id),
        x: num(b.x, 0, BODY_WIDTH - w + 0.01),
        y: num(b.y, 0, BODY_HEIGHT),
        w,
        label: str(b.label, 180),
      };
      switch (b.kind) {
        case "equation": {
          if (
            typeof b.substitution !== "boolean" ||
            !Number.isInteger(b.precision)
          )
            throw new Error("Opções de equação inválidas.");
          return {
            ...base,
            kind: b.kind,
            source: str(b.source),
            unit: str(b.unit, 100),
            precision: num(b.precision, 1, 12),
            substitution: b.substitution,
          };
        }
        case "text": {
          if (b.style !== "body" && b.style !== "heading")
            throw new Error("Estilo de texto inválido.");
          return {
            ...base,
            kind: b.kind,
            text: str(b.text, 4000),
            style: b.style,
          };
        }
        case "plot":
          return {
            ...base,
            kind: b.kind,
            expression: str(b.expression),
            variable: str(b.variable, 64),
            start: str(b.start),
            end: str(b.end),
            xUnit: str(b.xUnit, 100),
            yUnit: str(b.yUnit, 100),
          };
        case "image": {
          const src = str(b.src, 6 * 1024 * 1024);
          if (
            src &&
            !["sketch:beam", "sketch:oscillator"].includes(src) &&
            !validImage(src)
          )
            throw new Error("Imagem incorporada inválida.");
          return { ...base, kind: b.kind, src, height: num(b.height, 35, 500) };
        }
        case "summary":
          return { ...base, kind: b.kind, target: str(b.target, 100) };
        default:
          throw new Error("Tipo de região desconhecido.");
      }
    });
    return { id, name: str(p.name, 140), blocks };
  });
  return {
    format: "openstruct.mathstruct",
    version: 1,
    title: str(d.title, 140),
    pages,
  };
}
export function serialize(d: Worksheet) {
  const pages = d.pages.map((p) => ({
    ...p,
    blocks: p.blocks.map((b) =>
      b.kind === "equation" ? { ...b, syntax: formulaSyntax(b.source) } : b,
    ),
  }));
  return JSON.stringify({ ...d, pages }, null, 2) + "\n";
}
export function fileName(title: string) {
  return (
    (title
      .trim()
      .replace(/[<>:"/\\|?*\x00-\x1f]/g, "-")
      .replace(/[. ]+$/, "") || "memoria") + ".mathstruct"
  );
}
