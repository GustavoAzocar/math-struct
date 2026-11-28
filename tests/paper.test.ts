import { describe, expect, it } from "vitest";
import { calculate } from "../src/core/engine";
import { deserialize, serialize } from "../src/core/file";
import {
  blank,
  createBlock,
  insertPrintBreak,
  movePrintBreak,
  removePrintBreak,
  projectPages,
  MAX_PAGES,
} from "../src/core/model";
import {
  DEFAULT_MARGINS,
  PAPER_FORMATS,
  paperGeometry,
} from "../src/core/paper";

describe("geometria e projeção de impressão", () => {
  it("mantém exatamente a geometria dos arquivos A4 anteriores", () => {
    expect(paperGeometry(blank().print)).toEqual({
      width: 794,
      height: 1123,
      margins: DEFAULT_MARGINS,
      bodyTop: 135,
      bodyWidth: 682,
      bodyHeight: 902,
    });
  });
  it("projeta os três papéis nas duas orientações e respeita todas as margens", () => {
    for (const paper of Object.keys(
      PAPER_FORMATS,
    ) as (keyof typeof PAPER_FORMATS)[])
      for (const orientation of ["portrait", "landscape"] as const) {
        const margins = { top: 20, right: 30, bottom: 40, left: 50 };
        const doc = blank();
        doc.print = { ...doc.print, paper, orientation, margins };
        const g = projectPages(doc)[0].geometry;
        const [w, h] = PAPER_FORMATS[paper];
        expect([g.width, g.height]).toEqual(
          orientation === "portrait" ? [w, h] : [h, w],
        );
        expect(g.bodyWidth).toBe(g.width - 80);
        expect(g.bodyTop).toBe(99);
        expect(g.bodyHeight).toBe(g.height - 169);
        expect(deserialize(serialize(doc))).toEqual(doc);
      }
  });
  it("recusa nomes de papel e orientações desconhecidos ou que não sejam texto", () => {
    for (const [paper, orientation] of [
      ["A0", "portrait"],
      [["A4"], "portrait"],
      ["A4", ["portrait"]],
      [null, "portrait"],
      ["A4", "diagonal"],
    ]) {
      const doc = blank();
      Object.assign(doc.print, { paper, orientation });
      expect(() => deserialize(JSON.stringify(doc))).toThrow();
    }
  });
  it("recusa margens negativas, não finitas, incompletas e sem área útil", () => {
    for (const margins of [
      { ...DEFAULT_MARGINS, top: -1 },
      { ...DEFAULT_MARGINS, left: NaN },
      { ...DEFAULT_MARGINS, right: 1000 },
      { top: 1 },
    ]) {
      const doc = blank();
      Object.assign(doc.print, { margins });
      expect(() => deserialize(JSON.stringify(doc))).toThrow();
    }
  });
  it("altera apenas a projeção ao inserir, cruzar e remover quebras", () => {
    const doc = blank();
    doc.blocks = [
      {
        ...createBlock("equation", 20, 20),
        id: "source",
        kind: "equation",
        source: "a := 12",
        unit: "",
        precision: 4,
        substitution: false,
      },
      {
        ...createBlock("summary", 900, 600),
        id: "link",
        kind: "summary",
        target: "source",
      },
    ];
    const before = calculate(doc).get("source")?.display;
    const inserted = insertPrintBreak(doc, 400, "break");
    expect(inserted.blocks).toBe(doc.blocks);
    expect(
      projectPages(inserted).map((p) => p.blocks.map((b) => b.id)),
    ).toEqual([["source"], ["link"]]);
    const crossed = movePrintBreak(inserted, "break", 700);
    expect(crossed.blocks).toBe(doc.blocks);
    expect(projectPages(crossed).map((p) => p.blocks.map((b) => b.id))).toEqual(
      [["source", "link"], []],
    );
    expect(calculate(crossed).get("source")?.display).toBe(before);
    expect(removePrintBreak(crossed, "break")).toEqual(doc);
  });
  it("mantém quebras em ordem ao cruzar outras linhas e protege a origem", () => {
    let doc = insertPrintBreak(insertPrintBreak(blank(), 200, "b"), 400, "c");
    doc = movePrintBreak(doc, "b", 500);
    expect(doc.print.breaks.map((p) => p.startY)).toEqual([0, 400, 500]);
    for (const y of [0, -1, 400, Infinity, Number.MAX_SAFE_INTEGER + 1])
      expect(() => movePrintBreak(doc, "b", y)).toThrow();
    expect(() => removePrintBreak(doc, doc.print.breaks[0].id)).toThrow();
    expect(() => movePrintBreak(doc, doc.print.breaks[0].id, 10)).toThrow();
    expect(() => insertPrintBreak(doc, 400)).toThrow();
    expect(movePrintBreak(doc, "b", 500)).toBe(doc);
  });
  it("impõe o limite de páginas sem reescrever conteúdo distante", () => {
    let doc = blank();
    for (let i = 1; i < MAX_PAGES; i++) doc = insertPrintBreak(doc, i * 100);
    expect(() => insertPrintBreak(doc, 100000)).toThrow();
    const far = blank();
    far.blocks = [createBlock("text", 1e9, 1e12)];
    const projected = projectPages(insertPrintBreak(far, 1e12, "far"));
    expect(projected[1].blocks[0]).toBe(far.blocks[0]);
    expect(projected[1].geometry).toBe(projected[0].geometry);
  });
});
