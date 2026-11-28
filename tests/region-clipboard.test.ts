import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  deserialize,
  deserializeRegions,
  REGION_FORMAT,
  serialize,
} from "../src/core/file";
import {
  blank,
  createBlock,
  MAX_BLOCKS,
  ordered,
  type Block,
} from "../src/core/model";
import { copyRegions } from "../src/ui/regionClipboard";

const legacy = readFileSync(
  new URL("./fixtures/v1-duas-paginas.mathstruct", import.meta.url),
  "utf8",
);

describe("transferência de regiões", () => {
  it("preserva a geometria entre as antigas páginas, os tipos e vínculos em cada colagem", () => {
    const source = deserializeRegions(legacy),
      doc = blank();
    const first = copyRegions(doc, source, { x: 60, y: 50 });
    const second = copyRegions({ ...doc, blocks: first }, source, {
      x: 150,
      y: 3000,
    });
    expect(first.map((b) => [b.kind, b.x, b.y])).toEqual([
      ["equation", 68.5, 50],
      ["summary", 76.5, 492.75],
      ["equation", 60, 372.75],
    ]);
    for (const group of [first, second]) {
      expect(group[0]).toMatchObject({ source: "F := 12 kN", unit: "kN" });
      expect(group[1]).toMatchObject({ target: group[0].id });
    }
    const all = [...source.blocks, ...first, ...second];
    expect(new Set(all.map((b) => b.id)).size).toBe(all.length);
    const saved = { ...doc, blocks: [...first, ...second] };
    expect(deserialize(serialize(saved))).toEqual(saved);
  });

  it("conserva a origem externa na mesma memória e desliga IDs homônimos em outra", () => {
    const src = deserialize(legacy),
      other = deserialize(legacy);
    expect(src.documentId).not.toBe(other.documentId);
    const link = src.blocks.find((b) => b.kind === "summary")!;
    const partial = { documentId: src.documentId, blocks: [link] };
    expect(copyRegions(deserialize(serialize(src)), partial)[0]).toMatchObject({
      target: "forca",
    });
    const [orphan] = copyRegions(other, partial);
    expect(orphan).toMatchObject({ target: "", missingTarget: "forca" });
    const reopened = deserialize(
      serialize({ ...other, blocks: [...other.blocks, orphan] }),
    );
    expect(reopened.blocks.at(-1)).toEqual(orphan);
    expect(
      copyRegions(src, { documentId: other.documentId, blocks: [orphan] })[0],
    ).toMatchObject({ target: "", missingTarget: "forca" });
  });

  it("mantém a ordem de cálculo de regiões coincidentes e limita o deslocamento do grupo", () => {
    const doc = blank(),
      edge = Number.MAX_SAFE_INTEGER;
    doc.blocks = [
      { ...createBlock("text", edge - 50, 0), id: "z" },
      { ...createBlock("text", edge - 50, 0), id: "a" },
      { ...createBlock("plot", edge - 2, 80), id: "p" },
    ];
    const copies = copyRegions(doc, doc);
    expect(ordered(copies)).toEqual([copies[1], copies[0], copies[2]]);
    expect(copies.map((b) => b.x)).toEqual([edge - 48, edge - 48, edge]);
    expect(copies.map((b) => b.y)).toEqual([16, 16, 96]);
  });

  it("valida o conteúdo, os IDs e os limites antes de modificar a memória", () => {
    const doc = blank(),
      note = createBlock("text", 0, 0);
    const packet = (blocks: unknown[]) =>
      JSON.stringify({
        format: REGION_FORMAT,
        version: 1,
        documentId: doc.documentId,
        blocks,
      });
    expect(() => deserializeRegions(packet([note, note]))).toThrow(/repetido/);
    expect(() => deserializeRegions(packet([{ ...note, x: -1 }]))).toThrow(
      /Coordenada/,
    );
    expect(() =>
      deserializeRegions(
        packet([{ ...createBlock("image", 0, 0), src: "invalid" }]),
      ),
    ).toThrow(/Imagem/);
    doc.blocks = Array.from({ length: MAX_BLOCKS }, (_, i) => ({
      ...note,
      id: String(i),
    }));
    expect(() => copyRegions(doc, { ...doc, blocks: [note] })).toThrow(/650/);
    expect(doc.blocks).toHaveLength(MAX_BLOCKS);
    const picture: Block = {
      ...createBlock("image", 0, 0),
      kind: "image",
      height: 100,
      src: "data:image/png;base64," + "A".repeat(3 * 1024 * 1024),
    };
    doc.blocks = Array.from({ length: 3 }, (_, i) => ({
      ...picture,
      id: String(i),
    }));
    expect(() => copyRegions(doc, doc)).toThrow(/16 MiB/);
    expect(doc.blocks).toHaveLength(3);
  });
});
