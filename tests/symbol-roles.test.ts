import { describe, expect, it } from "vitest";
import { calculate, expressionLatex } from "../src/core/engine";
import { fromLatex } from "../src/core/latex";
import { deserialize, serialize } from "../src/core/file";
import {
  blank,
  createBlock,
  type Equation,
  type Worksheet,
} from "../src/core/model";
import {
  canonicalLinear,
  formulaSyntax,
  setTokenRole,
  symbolTokens,
} from "../src/core/syntax";
function memory(sources: string[]): Worksheet {
  const doc = blank();
  doc.blocks = sources.map((source, i) => ({
    ...createBlock("equation", 20, i * 90),
    kind: "equation",
    id: "eq" + i,
    source,
    unit: "",
    precision: 10,
    substitution: false,
  }));
  return doc;
}
function results(sources: string[]) {
  return calculate(memory(sources));
}

describe("identidade e papel dos símbolos", () => {
  it("separa variável, unidade explícita e constante no cálculo e na árvore gravada", () => {
    const doc = memory(["m := 3", "2*m", "6*@m", "2*$m", "pi + e"]);
    for (const d of [doc, deserialize(serialize(doc))]) {
      const r = calculate(d);
      expect(r.get("eq1")).toMatchObject({ number: 6, unit: "" });
      expect(r.get("eq2")).toMatchObject({ number: 6, unit: "m" });
      expect(r.get("eq3")).toMatchObject({ number: 6, unit: "" });
      expect(r.get("eq4")?.number).toBeCloseTo(Math.PI + Math.E);
      expect(r.get("eq1")?.symbols).toContainEqual({
        name: "m",
        role: "variable",
        definitionId: "eq0",
        explicit: false,
      });
      expect(r.get("eq2")?.symbols).toContainEqual({
        name: "m",
        role: "unit",
        explicit: true,
      });
      expect(r.get("eq3")?.symbols).toContainEqual({
        name: "m",
        role: "variable",
        definitionId: "eq0",
        explicit: true,
      });
    }
    const file = JSON.parse(serialize(doc));
    expect(file.blocks[2].syntax.expression.args[1]).toEqual({ unit: "m" });
    expect(file.blocks[3].syntax.expression.args[1]).toEqual({ variable: "m" });
    expect(file.blocks[4].syntax.expression.args).toEqual([
      { constant: "pi" },
      { constant: "e" },
    ]);
  });
  it("não usa unidade no lugar de definição futura e variável explícita nunca recorre à unidade", () => {
    const r = results(["2*m", "2*$N", "6*@m", "m := 3", "2*m"]);
    expect(r.get("eq0")?.unresolved).toMatchObject({
      symbol: "m",
      definitionId: "eq3",
    });
    expect(r.get("eq0")?.symbols[0]).toMatchObject({
      role: "unresolved",
      definitionId: "eq3",
    });
    expect(r.get("eq1")?.unresolved?.symbol).toBe("N");
    expect(r.get("eq2")).toMatchObject({ number: 6, unit: "m" });
    expect(r.get("eq4")?.number).toBe(6);
    expect(results(["2*N"]).get("eq0")?.unit).toBe("N");
  });
  it("expõe origens distintas de N/L e as definições capturadas por funções", () => {
    const r = results([
      "N := 2",
      "L := 3",
      "f(m) := $m*N",
      "N := 10",
      "f(L) + N",
    ]);
    expect(r.get("eq4")?.number).toBe(16);
    expect(r.get("eq2")?.symbols).toEqual(
      expect.arrayContaining([
        { name: "m", role: "parameter", explicit: true },
        { name: "N", role: "variable", definitionId: "eq0", explicit: false },
      ]),
    );
    expect(r.get("eq4")?.symbols).toEqual(
      expect.arrayContaining([
        { name: "N", role: "variable", definitionId: "eq0", explicit: false },
        { name: "N", role: "variable", definitionId: "eq3", explicit: false },
        { name: "f", role: "function", definitionId: "eq2" },
      ]),
    );
  });
  it("conserva Unicode, NFC, gregos e subscritos literais em definição e chamada", () => {
    const r = results([
      "ação := 2",
      "σ_sd := 3",
      "力 := ação + σ_sd",
      "café := 4",
      "f_α(δ) := δ + 力",
      "f_α(cafe\u0301)",
    ]);
    expect(r.get("eq5")?.error).toBeUndefined();
    expect(r.get("eq5")?.number).toBe(9);
    for (const source of ["ação := 2", "σ_sd + 力", "f_α(δ) := δ + café"])
      expect(
        formulaSyntax(fromLatex(expressionLatex(source, undefined, true))),
      ).toEqual(formulaSyntax(source));
  });
  it.each([
    "m := 3",
    "2*m + 6*@m",
    "2*$m",
    "sin(pi/2)",
    "g(m) := $m + 6*@m",
    "F + f",
    "N_sd_max + M_2",
  ])("preserva %s sob negrito, fonte, cor e tamanho", (source) => {
    const latex = expressionLatex(source, undefined, true);
    for (const styled of [
      latex,
      "\\mathbf{" + latex + "}",
      "\\mathsf{" + latex + "}",
      "\\textcolor{#9244aa}{" + latex + "}",
      "{\\Large " + latex + "}",
    ])
      expect(formulaSyntax(fromLatex(styled))).toEqual(formulaSyntax(source));
    expect(fromLatex("\\htmlData{ms-role=variable}{\\mathrm{m}}")).toBe("$m");
  });
  it("preserva variável sob fonte romana no editor e a compatibilidade do LaTeX anterior", () => {
    expect(fromLatex("2\\cdot\\mathrm{m}", true)).toBe("2 * m");
    expect(fromLatex("2\\cdot\\mathrm{m}")).toBe("2 m");
    expect(fromLatex("\\bm{F}+\\textcolor{red}{f}", true)).toBe("F + f");
    expect(formulaSyntax(fromLatex(expressionLatex("2*$m")))).toEqual(
      formulaSyntax("2*$m"),
    );
  });
  it("usa parâmetros Unicode no gráfico sem confundir o eixo com nomes globais", () => {
    const doc = memory(["δ := 50"]);
    doc.blocks.push({
      ...createBlock("plot", 0, 300),
      kind: "plot",
      id: "curve",
      variable: "δ",
      expression: "δ+1",
      start: "0",
      end: "1",
      xUnit: "",
      yUnit: "",
    });
    const r = calculate(doc).get("curve")!;
    expect(r.error).toBeUndefined();
    expect(r.plot?.points.at(-1)).toEqual([1, 2]);
    expect(r.symbols).toContainEqual({
      name: "delta",
      role: "parameter",
      explicit: false,
    });
  });
  it("altera somente a ocorrência escolhida e aceita caracteres em ambos os alfabetos", () => {
    const source = "N_sd := 2*m + @m + 1e-3 + café";
    const tokens = symbolTokens(source);
    expect(tokens.map((t) => t.name)).toEqual(["m", "m", "café"]);
    expect(setTokenRole(source, tokens[0], "variable")).toBe(
      "N_sd := 2*$m + @m + 1e-3 + café",
    );
    expect(setTokenRole(source, tokens[1], "variable")).toBe(
      "N_sd := 2*m + $m + 1e-3 + café",
    );
    expect(() =>
      setTokenRole("sin(2)", symbolTokens("sin(2)")[0], "unit"),
    ).toThrow(/função/);
  });
  it.each([
    "pi := 2",
    "e := 2",
    "sin := 2",
    "f(pi) := pi",
    "f(sin) := sin",
    "u__m := 2",
    "v__m := 2",
  ])("reserva %s", (source) => {
    expect(formulaSyntax(source)).toBeUndefined();
    expect(results([source]).get("eq0")?.error).toBeTruthy();
  });
  it("mantém F e f distintos após salvar apresentação e fazer dois ciclos de edição", () => {
    let doc = memory(["F := 2", "f := 3", "F + f"]);
    (doc.blocks[0] as Equation).appearance = {
      font: "sans-serif",
      size: 24,
      color: "#884422",
      bold: true,
    };
    for (let i = 0; i < 2; i++) {
      doc = deserialize(serialize(doc));
      for (const b of doc.blocks)
        if (b.kind === "equation")
          b.source = fromLatex(expressionLatex(b.source, undefined, true));
      const r = calculate(doc);
      expect(r.get("eq2")?.number).toBe(5);
      expect(r.get("eq2")?.dependencies).toEqual(
        new Map([
          ["F", "eq0"],
          ["f", "eq1"],
        ]),
      );
      expect((doc.blocks[0] as Equation).appearance?.bold).toBe(true);
    }
  });
  it("recusa ampliar uma fonte no limite sem descartar a entrada", () => {
    const source = "m+" + "1".repeat(1198);
    expect(() =>
      setTokenRole(source, symbolTokens(source)[0], "variable"),
    ).toThrow(/1200/);
  });
  it("recusa apresentação inválida e unidade explícita desconhecida", () => {
    for (const appearance of [
      { size: 0 },
      { size: Infinity },
      { font: "url()" },
      { color: "red;display:none" },
      { bold: "yes" },
    ]) {
      const doc = memory(["2"]);
      Object.assign(doc.blocks[0], { appearance });
      expect(() => deserialize(JSON.stringify(doc))).toThrow();
    }
    expect(results(["@desconhecida"]).get("eq0")?.error).toMatch(
      /Unidade desconhecida/,
    );
    expect(canonicalLinear("$N + @N")).toBe("$N + @N");
  });
});
