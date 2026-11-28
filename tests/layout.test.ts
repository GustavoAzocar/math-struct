import { describe, expect, it } from "vitest";
import { blank, createBlock } from "../src/core/model";
import {
  alignRegions,
  alignToGuide,
  applyPositions,
  distributeRegions,
  rulerTicks,
  rulerUnits,
  verticalSpace,
  type RegionBox,
} from "../src/ui/layout";

const boxes: RegionBox[] = [
  { id: "a", x: 10, y: 20, width: 100, height: 20 },
  { id: "b", x: 200, y: 200, width: 50, height: 40 },
  { id: "c", x: 400, y: 400, width: 120, height: 60 },
];
describe("organização em coordenadas lógicas", () => {
  it("alinha as seis bordas/centros usando dimensões medidas", () => {
    expect(alignRegions(boxes, "left").positions?.map((p) => p.x)).toEqual([
      10, 10, 10,
    ]);
    expect(alignRegions(boxes, "right").positions?.map((p) => p.x)).toEqual([
      420, 470, 400,
    ]);
    expect(alignRegions(boxes, "center-x").positions?.map((p) => p.x)).toEqual([
      215, 240, 205,
    ]);
    expect(alignRegions(boxes, "top").positions?.map((p) => p.y)).toEqual([
      20, 20, 20,
    ]);
    expect(alignRegions(boxes, "bottom").positions?.map((p) => p.y)).toEqual([
      440, 420, 400,
    ]);
    expect(alignRegions(boxes, "center-y").positions?.map((p) => p.y)).toEqual([
      230, 220, 210,
    ]);
    expect(alignRegions(boxes.slice(0, 1), "left").error).toMatch(/duas/);
  });
  it("distribui com espaços livres iguais, extremos fixos e entrada desordenada", () => {
    const result = distributeRegions(
      [boxes[2], boxes[0], boxes[1]],
      "x",
    ).positions!;
    expect(result.map((p) => p.x)).toEqual([10, 230, 400]);
    expect(result[1].x - (result[0].x + 100)).toBe(
      result[2].x - (result[1].x + 50),
    );
    const vertical = distributeRegions(boxes, "y").positions!;
    expect(vertical.map((p) => p.y)).toEqual([20, 200, 400]);
    expect(distributeRegions(boxes.slice(0, 2), "x").error).toMatch(/três/);
    expect(
      distributeRegions(
        boxes.map((b) => ({ ...b, x: 10 })),
        "x",
      ).error,
    ).toMatch(/Afaste/);
  });
  it("aplica só posições alteradas sem criar histórico para operação nula", () => {
    const doc = {
      ...blank(),
      blocks: [
        { ...createBlock("text", 10, 20), id: "a" },
        { ...createBlock("text", 100, 200), id: "other" },
      ],
    };
    expect(applyPositions(doc, [{ id: "a", x: 10, y: 20 }])).toBe(doc);
    const next = applyPositions(doc, [{ id: "a", x: 90, y: 20 }]);
    expect(next.blocks[1]).toBe(doc.blocks[1]);
    expect(doc.blocks[0].x).toBe(10);
    expect(
      alignToGuide(boxes, { id: "g", axis: "x", position: 17 }).positions?.map(
        (p) => p.x,
      ),
    ).toEqual([17, 17, 17]);
  });
  it("insere/retira espaço a partir da linha e preserva os blocos acima", () => {
    const doc = {
      ...blank(),
      blocks: boxes.map((b) => ({
        ...createBlock("text", b.x, b.y),
        id: b.id,
      })),
    };
    const insert = verticalSpace(doc, boxes, 100, 30);
    const next = applyPositions(doc, insert.positions!);
    expect(next.blocks.map((b) => b.y)).toEqual([20, 230, 430]);
    expect(next.blocks[0]).toBe(doc.blocks[0]);
    const remove = verticalSpace(
      next,
      boxes.map((b) => ({ ...b, y: b.y >= 100 ? b.y + 30 : b.y })),
      100,
      -30,
    );
    expect(applyPositions(next, remove.positions!).blocks).toEqual(doc.blocks);
  });
  it("sinaliza sobreposição e mudança de ordem sem aplicar a prévia", () => {
    const measured = [
      { ...boxes[0], y: 100, height: 60 },
      { ...boxes[1], x: 10, y: 170 },
    ];
    const doc = {
      ...blank(),
      blocks: measured.map((b) => ({
        ...createBlock("text", b.x, b.y),
        id: b.id,
      })),
    };
    expect(verticalSpace(doc, measured, 160, -30).overlaps).toBe(1);
    expect(verticalSpace(doc, measured, 160, -100).orderChanged).toBe(true);
    expect(doc.blocks.map((b) => b.y)).toEqual([100, 170]);
    expect(verticalSpace(doc, measured, 160, -180).error).toMatch(/limites/);
    expect(verticalSpace(doc, measured, 1000, 30).error).toMatch(
      /Não há regiões/,
    );
    expect(verticalSpace(doc, measured, 160, 0).error).toMatch(
      /maior que zero/,
    );
  });
  it("limita coordenadas e gera régua esparsa em unidades físicas", () => {
    expect(rulerUnits.mm.pixels * 25.4).toBeCloseTo(96, 10);
    const ticks = rulerTicks(0, 1000, "cm", 1);
    expect(ticks.length).toBeGreaterThan(2);
    expect(ticks.length).toBeLessThan(200);
    for (const t of ticks)
      expect(t.position).toBeCloseTo(t.value * rulerUnits.cm.pixels, 8);
    expect(rulerTicks(1e12, 1e12 + 10000, "px", 0.1).length).toBeLessThan(200);
    const doc = {
      ...blank(),
      blocks: [
        { ...createBlock("text", 0, Number.MAX_SAFE_INTEGER), id: "last" },
      ],
    };
    expect(
      verticalSpace(
        doc,
        [{ ...boxes[0], id: "last", y: Number.MAX_SAFE_INTEGER }],
        0,
        30,
      ).error,
    ).toMatch(/limites/);
  });
});
