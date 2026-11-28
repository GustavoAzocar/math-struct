import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { calculate } from "../src/core/engine";
import { deserialize, serialize } from "../src/core/file";
import { arrangePages, projectPages, type Worksheet } from "../src/core/model";

const legacy = readFileSync(
  new URL("./fixtures/v1-duas-paginas.mathstruct", import.meta.url),
  "utf8",
);

describe("migração do arquivo v1 para o espaço do documento", () => {
  it("preserva as duas folhas, a leitura, a geometria impressa e o vínculo", () => {
    const doc = deserialize(legacy);
    expect(doc.version).toBe(2);
    expect(doc.title).toBe("Ensaio de força");
    expect(doc.print).toEqual({
      paper: "A4",
      orientation: "portrait",
      breaks: [
        { id: "dados", name: "Dados de entrada", startY: 0 },
        { id: "conferencia", name: "Conferência", startY: 1123 },
      ],
    });
    expect(doc.blocks.map(({ id, x, y }) => [id, x, y])).toEqual([
      ["forca", 32.5, 800.25],
      ["vinculo", 40.5, 1243],
      ["dobro", 24, 1123],
    ]);
    const legacyPages = projectPages(doc).map(
      ({ id, name, startY, blocks }) => ({
        id,
        name,
        blocks: blocks.map((b) => ({ ...b, y: b.y - startY })),
      }),
    );
    expect(legacyPages).toEqual(JSON.parse(legacy).pages);
    const values = calculate(doc);
    expect(values.get("dobro")?.display).toBe("24 kN");
    const link = doc.blocks.find((b) => b.kind === "summary")!;
    expect(values.get(link.target)?.display).toBe("12 kN");
    expect([...values.get("dobro")!.dependencies]).toEqual([["F", "forca"]]);
  });

  it("mantém inclusive uma página em branco e a última coordenada válida da v1", () => {
    const v1 = JSON.parse(legacy);
    v1.pages[0].blocks[0].y = 902;
    v1.pages.splice(1, 0, { id: "anexo", name: "Anexo em branco", blocks: [] });
    const doc = deserialize(JSON.stringify(v1));
    expect(doc.print.breaks.map((p) => p.startY)).toEqual([0, 1123, 2246]);
    expect(projectPages(doc)[1].blocks).toHaveLength(0);
    expect(doc.blocks.find((b) => b.id === "dobro")?.y).toBe(2246);
    expect(calculate(doc).get("dobro")?.number).toBe(24);
  });

  it("preserva coordenadas fracionárias e largura além do A4 após duas gravações", () => {
    const doc = deserialize(legacy);
    const far = doc.blocks.find((b) => b.id === "dobro")!;
    Object.assign(far, { x: 2450.25, y: 3270.75, w: 1050 });
    const once = deserialize(serialize(doc));
    const twice = deserialize(serialize(once));
    expect(once).toEqual(doc);
    expect(twice).toEqual(doc);
    expect(serialize(twice)).toBe(serialize(doc));
    expect(calculate(twice).get("dobro")?.display).toBe("24 kN");
  });

  it("transporta regiões distantes quando uma faixa inteira muda de posição", () => {
    const doc = deserialize(legacy);
    const far = doc.blocks.find((b) => b.id === "vinculo")!;
    far.y = 3300;
    const [dados, conferencia] = projectPages(doc);
    const swapped = arrangePages(doc, [conferencia, dados]);
    const pages = projectPages(swapped);
    expect(pages[0].blocks.map((b) => b.id)).toEqual(["vinculo", "dobro"]);
    expect(pages[1].blocks.map((b) => b.id)).toEqual(["forca"]);
    expect(pages[0].blocks[0].y).toBe(3300 - 1123);
    const restored = arrangePages(swapped, [pages[1], pages[0]]);
    expect(restored).toEqual(doc);
    const remaining = arrangePages(doc, [conferencia]);
    expect(remaining.print.breaks).toEqual([
      { id: "conferencia", name: "Conferência", startY: 0 },
    ]);
    expect(remaining.blocks).toHaveLength(2);
  });

  it.each([
    (d: Worksheet) => {
      d.print.breaks[0].startY = 1;
    },
    (d: Worksheet) => {
      d.print.breaks[1].startY = 0;
    },
    (d: Worksheet) => {
      d.print.breaks[1].id = d.blocks[0].id;
    },
    (d: Worksheet) => {
      d.blocks[0].x = -1;
    },
    (d: Worksheet) => {
      d.print.breaks = [];
    },
  ])("rejeita metadados ou coordenadas inválidos", (change) => {
    const doc = deserialize(legacy);
    change(doc);
    expect(() => deserialize(serialize(doc))).toThrow();
  });

  it("diagnostica uma versão futura antes de interpretar seu conteúdo", () => {
    expect(() =>
      deserialize(
        JSON.stringify({ format: "openstruct.mathstruct", version: 3 }),
      ),
    ).toThrow(/Versão 3.*Atualize o MathStruct/);
  });
});
