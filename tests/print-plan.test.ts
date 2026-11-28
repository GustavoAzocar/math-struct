import { describe, expect, it } from "vitest";
import { blank } from "../src/core/model";
import { paperGeometry } from "../src/core/paper";
import { planPrint, printNumbers } from "../src/core/printPlan";

const { print } = blank();
const paper = paperGeometry(print);

describe("emissão da área livre", () => {
  it("conserva as partes de uma região que cruza uma quebra manual e uma margem", () => {
    const breaks = [...print.breaks, { id: "b", name: "Segunda", startY: 150 }];
    const box = {
      id: "f",
      x: paper.bodyWidth - 10,
      y: 140,
      width: 40,
      height: 30,
    };
    const plan = planPrint([box], breaks, paper, null, false);
    expect(plan.error).toBe("");
    expect(plan.tiles.map((t) => [t.row, t.column, t.y, t.ids])).toEqual([
      [1, 1, 0, ["f"]],
      [1, 2, 0, ["f"]],
      [2, 1, 150, ["f"]],
      [2, 2, 150, ["f"]],
    ]);
    expect(plan.divided).toBe(1);
  });

  it("distingue um recorte parcial de uma região inteiramente fora da área", () => {
    const box = { id: "a", x: 50, y: 50, width: 100, height: 100 };
    const boxes = [box, { ...box, id: "b", x: 200 }];
    const area = { x: 100, y: 0, width: 100, height: 200 };
    const plan = planPrint(boxes, print.breaks, paper, area, false);
    expect(plan.tiles[0].ids).toEqual(["a"]);
    expect([plan.divided, plan.excluded]).toEqual([1, 1]);
  });

  it("evita materializar um número excessivo de páginas", () => {
    const box = { id: "a", x: 1e9, y: 0, width: 100, height: 100 };
    expect(
      planPrint([box], print.breaks, paper, null, false).tiles,
    ).toHaveLength(0);
    expect(
      planPrint([box], print.breaks, paper, null, true).tiles,
    ).toHaveLength(1);
  });

  it("recusa recortes menores que a precisão da coordenada", () => {
    const box = { id: "f", x: 0, y: 1e12, width: 100, height: 100 };
    const area = { x: 0, y: box.y + 1, width: 100, height: 1e-10 };
    expect(planPrint([box], print.breaks, paper, area, false).error).toContain(
      "área válida",
    );
  });

  it("emite números únicos em ordem e rejeita seleções inválidas", () => {
    expect(printNumbers("3, 1-2, 2", 4)).toEqual([1, 2, 3]);
    for (const input of ["0", "1,", "4-3", "2-5", "1.5"]) {
      expect(printNumbers(input, 4)).toEqual([]);
    }
  });
});
