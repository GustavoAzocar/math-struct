import { describe, expect, it } from "vitest";
import { calculate, expressionLatex } from "../src/core/engine";
import { deserialize, serialize } from "../src/core/file";
import { fromLatex } from "../src/core/latex";
import { blank, createBlock, type Equation } from "../src/core/model";
import { formulaSyntax } from "../src/core/syntax";

function memory(...sources: string[]) {
  const doc = blank();
  doc.blocks = sources.map((source, i): Equation => ({
    ...createBlock("equation", 20, 80 * i),
    kind: "equation",
    id: String(i),
    source,
    unit: "",
    precision: 6,
    substitution: false,
  }));
  return doc;
}

describe("vetores na memória de cálculo", () => {
  it("acessa elementos e calcula o produto escalar com unidades", () => {
    const results = calculate(memory(
      "v := [2 mm; 4 mm; 6 mm]", "w := [1; 2; 3]", "v[1]", "v · w",
      "v[0]", "v[4]", "v * [1; 2]", "v * [1; 2; 3 s]", "v[1,5]", "(2)[1]",
      "f(x) := x[2]", "f(v)", "n := 2", "[v[n]; 0,5 cm]",
    ));
    expect(results.get("2")?.display).toBe("2 mm");
    expect(results.get("2")?.definitionIds).toEqual(new Set(["0"]));
    expect(results.get("3")?.number).toBeCloseTo(28);
    expect(results.get("3")?.unit).toBe("mm");
    expect(results.get("3")?.definitionIds).toEqual(new Set(["0", "1"]));
    expect(results.get("4")?.error).toMatch(/0.*1 a 3/);
    expect(results.get("5")?.error).toMatch(/4.*1 a 3/);
    expect(results.get("6")?.error).toMatch(/comprimentos.*3.*2/i);
    expect(results.get("7")?.error).toMatch(/unidade.*compatível/i);
    expect(results.get("8")?.error).toMatch(/índice.*inteiro/i);
    expect(results.get("9")?.error).toMatch(/índice.*vetor/i);
    expect(results.get("11")?.display).toBe("4 mm");
    expect(results.get("13")?.display).toBe("[4 mm; 0,5 cm]");
    expect(results.get("13")?.definitionIds).toEqual(new Set(["0", "12"]));
  });

  it("distingue nome literal e acesso ao alternar notação e ao ler o arquivo", () => {
    const sources = ["v := [2,5 mm; 4 mm; 6 mm]", "v_1 := 70", "v_1 + 1", "v[1 + 0]", "ação := [3; 4]", "ação[1]", "(2)[1]"];
    const doc = deserialize(serialize(memory(...sources)));
    for (const source of sources) {
      expect(formulaSyntax(source)).toBeDefined();
      expect(formulaSyntax(fromLatex(expressionLatex(source), true))).toEqual(formulaSyntax(source));
    }
    expect(formulaSyntax("v_1")?.expression).toEqual({ symbol: "v_1" });
    expect(formulaSyntax("v[1]")?.expression).toEqual({ collection: { symbol: "v" }, index: { n: 1 } });
    const results = calculate(doc);
    expect(results.get("2")?.number).toBe(71);
    expect(results.get("3")?.display).toBe("2,5 mm");
    expect(results.get("5")?.number).toBe(3);
  });

  it("isola a base de índices entre memórias e restaura versões anteriores", () => {
    const fresh = memory("v := [2; 4; 6]", "v[0]", "v[2]");
    const { indexBase: _, ...legacy } = fresh;
    const one = deserialize(JSON.stringify(legacy));
    const zero = deserialize(serialize({ ...fresh, indexBase: 0 }));
    expect(fresh.indexBase).toBe(1);
    expect(one.indexBase).toBe(1);
    expect(zero.indexBase).toBe(0);
    expect(calculate(one).get("1")?.error).toMatch(/1 a 3/);
    expect(calculate(zero).get("1")?.number).toBe(2);
    expect(calculate(zero).get("2")?.number).toBe(6);
    expect(calculate(one).get("2")?.number).toBe(4);
    expect(() => deserialize(JSON.stringify({ ...fresh, indexBase: 2 }))).toThrow(/base dos índices/i);
  });

  it("usa a mesma base quando o gráfico e funções acessam um vetor", () => {
    const doc = memory("v := [2; 4; 6]", "p(i) := v[i]");
    doc.blocks.push({
      ...createBlock("plot", 20, 200), kind: "plot", id: "plot",
      expression: "p(1) * x", variable: "x", start: "0", end: "1",
      xUnit: "", yUnit: "",
    });
    expect(calculate(doc).get("plot")?.plot?.points.at(-1)).toEqual([1, 2]);
    expect(calculate({ ...doc, indexBase: 0 }).get("plot")?.plot?.points.at(-1)).toEqual([1, 4]);
  });

  it("conserva temperaturas e variações ao selecionar ou combinar elementos", () => {
    const doc = memory(
      "T := [0 °C; 32 °F]", "T[2]", "[10 Δ°C; 18 Δ°F] * [1; 1]",
      "T * [1; 1]", "[0 °C; 10 Δ°C]",
    );
    const reading = doc.blocks[1] as Equation;
    reading.unit = "°C";
    const results = calculate(doc);
    expect(results.get("1")).toMatchObject({ number: 0, unit: "°C", temperatureKind: "absolute" });
    expect(results.get("2")).toMatchObject({ number: 20, unit: "Δ°C", temperatureKind: "difference" });
    expect(results.get("3")?.error).toMatch(/variações de temperatura no produto escalar/);
    expect(results.get("4")?.error).toMatch(/unidade compatível/);
  });

  it("encadeia o diagnóstico de um índice inválido dentro de uma função", () => {
    const results = calculate(memory("v := [1; 2]", "f(i) := v[i]", "f(0)"));
    const step = results.get("2")?.diagnostic;
    expect(step?.detail).toBe("Chamada de f");
    expect(step?.cause).toMatchObject({ regionId: "1", message: expect.stringMatching(/0.*1 a 2/) });
    expect(step?.cause?.formula).toContain("\\boxed");
  });

  it("recusa construções de matriz e acessos incompatíveis com vetores", () => {
    for (const source of ["[]", "[[1; 2]; [3; 4]]", "v[1; 2]", "v.length", "v[1:3]"]) {
      const r = calculate(memory("v := [1; 2]", source));
      expect(r.get("1")?.error, source).toBeTruthy();
    }
  });
});
