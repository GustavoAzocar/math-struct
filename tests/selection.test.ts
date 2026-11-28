import { describe, expect, it } from "vitest";
import { blank, createBlock } from "../src/core/model";
import { groupDelta, intersects, moveRegions } from "../src/ui/selection";

describe("seleção em coordenadas do documento", () => {
  it("inclui interseções parciais e bordas, exclui regiões separadas", () => {
    const rect = { left: 10, top: 10, right: 50, bottom: 50 };
    expect(intersects(rect, { left: 49, top: 49, right: 80, bottom: 80 })).toBe(
      true,
    );
    expect(intersects(rect, { left: 50, top: 0, right: 80, bottom: 20 })).toBe(
      true,
    );
    expect(intersects(rect, { left: 51, top: 10, right: 80, bottom: 20 })).toBe(
      false,
    );
  });
  it("limita um deslocamento comum, mantendo frações e espaçamento", () => {
    const blocks = [
      createBlock("text", 2.25, 10),
      createBlock("plot", 25.5, 30.5),
    ];
    expect(groupDelta(blocks, { x: -50, y: -100 })).toEqual({
      x: -2.25,
      y: -10,
    });
    const doc = {
      ...blank(),
      blocks: [...blocks, createBlock("equation", 90, 90)],
    };
    const next = moveRegions(
      doc,
      blocks.map((b) => b.id),
      { x: -50, y: -100 },
    );
    expect(next.blocks[1].x - next.blocks[0].x).toBe(23.25);
    expect(next.blocks[1].y - next.blocks[0].y).toBe(20.5);
    expect(next.blocks[2]).toBe(doc.blocks[2]);
    expect(doc.blocks[0].x).toBe(2.25);
  });
  it("não cria edição para movimento nulo e limita coordenadas distantes", () => {
    const doc = {
      ...blank(),
      blocks: [createBlock("text", Number.MAX_SAFE_INTEGER - 2, 10)],
    };
    expect(moveRegions(doc, [doc.blocks[0].id], { x: 0, y: 0 })).toBe(doc);
    expect(groupDelta(doc.blocks, { x: 100, y: 0 }).x).toBe(2);
    expect(moveRegions(doc, ["ausente"], { x: 2, y: 0 })).toBe(doc);
  });
});
