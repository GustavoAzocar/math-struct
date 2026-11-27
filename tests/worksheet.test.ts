import { describe, expect, it } from "vitest";
import { calculate, expressionLatex } from "../src/core/engine";
import { serialize, deserialize } from "../src/core/file";
import { fromLatex } from "../src/core/latex";
import {
  blank,
  createBlock,
  type Equation,
  type Worksheet,
} from "../src/core/model";
import { beam, oscillator } from "../src/data/examples";
import { formulaSyntax } from "../src/core/syntax";

function patch(d: Worksheet, id: string, data: Partial<Equation>) {
  for (const p of d.pages) {
    const b = p.blocks.find((b) => b.id === id);
    if (b) Object.assign(b, data);
  }
}
function worksheet(lines: string[]) {
  const d = blank();
  d.pages[0].blocks = lines.map((source, i) => ({
    ...createBlock("equation", 0, i * 70),
    kind: "equation",
    id: String(i),
    source,
    precision: 5,
    unit: "",
    substitution: false,
  }));
  return d;
}
function result(source: string, unit = "") {
  const d = worksheet([source]);
  patch(d, "0", { unit });
  return calculate(d).get("0")!;
}
describe("cálculo verificável", () => {
  it.each([
    ["6 m", 54, 36],
    ["600 cm", 54, 36],
    ["8 m", 96, 48],
  ])("recalcula o vão %s", (L, M, R) => {
    const d = beam();
    patch(d, "span", { source: "L := " + L });
    const r = calculate(d);
    expect(r.get("moment")?.number).toBeCloseTo(Number(M));
    expect(r.get("reaction")?.number).toBeCloseTo(Number(R));
    const pts = r.get("beam-plot")!.plot!.points;
    expect(pts[0]![1]).toBe(0);
    expect(pts[40]![1]).toBeCloseTo(Number(M));
    expect(pts[80]![1]).toBe(0);
  });
  it("confere unidade, frequência, posição inicial e resposta analítica do oscilador", () => {
    const r = calculate(oscillator());
    expect([...r.values()].filter((v) => v.error)).toEqual([]);
    expect(r.get("frequency")!.number).toBe(10);
    const curve = r.get("osc-plot")!.plot!;
    expect(curve.points[0]![1]).toBeCloseTo(20);
    const t = 1.5,
      w = 10 * Math.sqrt(1 - 0.08 ** 2);
    expect(curve.points[40]![1]).toBeCloseTo(
      20 * Math.exp(-0.8 * t) * (Math.cos(w * t) + (0.8 / w) * Math.sin(w * t)),
      8,
    );
  });
  it.each([
    ["2,5 cm", "mm", 25],
    ["1 tf", "kN", 9.80665],
    ["1 MPa", "N/mm^2", 1],
    ["sin(90 deg)", "", 1],
    ["-2^2", "", -4],
    ["2^3^2", "", 512],
    ["min(2,5;3)", "", 2.5],
    ["0 kN", "N", 0],
    ["1 kN*m", "N*mm", 1e6],
    ["sqrt(16 cm^4)", "cm^2", 4],
    ["1 kN / (1 N)", "", 1000],
  ])("%s em %s", (s, u, n) =>
    expect(result(String(s), String(u)).number).toBeCloseTo(Number(n)),
  );
  it.each([
    "3 m + 2 kN",
    "sqrt(-1)",
    "1/0",
    "sin(3 m)",
    "1 m +",
    "foo(2)",
    "dados[2]",
    "x.a",
    "1 < 2",
  ])("marca erro em %s", (s) => expect(result(s).error).toBeTruthy());
  it("rejeita saída incompatível", () =>
    expect(result("2 m", "kN").error).toBeTruthy());
  it("não reutiliza resultados após erro", () => {
    const d = beam();
    patch(d, "span", { source: "L := 6 m + 1 kN" });
    const r = calculate(d);
    for (const k of ["span", "moment", "beam-plot"])
      expect(r.get(k)?.error).toBeTruthy();
  });
  it("segue páginas, linhas e colunas e conserva o escopo da função", () => {
    const d = worksheet(["a := 2", "f(x) := a*x", "a := 3", "f(4) + a"]);
    expect(calculate(d).get("3")?.number).toBe(11);
    patch(d, "1", { y: 0, x: 120 });
    expect(calculate(d).get("3")?.number).toBe(11);
    patch(d, "1", { x: 0 });
    patch(d, "0", { x: 150 });
    expect(calculate(d).get("1")?.error).toContain("não foi definido");
    const b = beam();
    patch(b, "span", { y: 820 });
    expect(calculate(b).get("moment")?.error).toContain("não foi definido");
  });
  it("permite que um nome e uma unidade homônimos existam", () => {
    const d = worksheet(["m := 3 kg", "a := 2 m", "F := m*a"]);
    patch(d, "2", { unit: "kg*m" });
    expect(calculate(d).get("2")?.number).toBe(6);
  });
  it("produz substituição e vínculos com as definições", () => {
    const d = beam();
    patch(d, "moment", { substitution: true });
    const v = calculate(d).get("moment")!;
    expect(v.substitution).toContain("12");
    expect([...v.dependencies]).toEqual([
      ["q", "load"],
      ["L", "span"],
    ]);
  });
});
describe("arquivo e notação", () => {
  it("preserva ordem, posições, unidades, alvos e fórmulas ao reabrir", () => {
    for (const d of [beam(), oscillator()]) {
      const s = serialize(d);
      expect(deserialize(s)).toEqual(d);
      expect(
        JSON.parse(s).pages[0].blocks.find(
          (b: Equation) => b.kind === "equation",
        ).syntax.expression,
      ).toBeTruthy();
    }
  });
  it("usa a expressão editável como origem e regenera a árvore publicada", () => {
    const obj = JSON.parse(serialize(beam()));
    const b = obj.pages[0].blocks.find((v: Equation) => v.id === "span");
    b.source = "L := 8 m";
    expect(
      calculate(deserialize(JSON.stringify(obj))).get("moment")?.number,
    ).toBe(96);
  });
  it("rejeita versão, IDs repetidos e imagens externas", () => {
    const d = beam();
    expect(() =>
      deserialize(serialize(d).replace('"version": 1', '"version": 99')),
    ).toThrow();
    d.pages[0].blocks[1].id = d.pages[0].blocks[0].id;
    expect(() => deserialize(serialize(d))).toThrow();
    expect(() =>
      deserialize(
        serialize(beam()).replace("sketch:beam", "https://externo/imagem"),
      ),
    ).toThrow();
  });
  it("aceita LaTeX com fração, subscrito, potência e vírgula decimal", () => {
    const s = fromLatex(
      "f_{ck}\\coloneq\\frac{2{,}5\\,\\mathrm{kN}}{(5\\,\\mathrm{cm})^{2}}",
    );
    expect(s.startsWith("f_ck :=")).toBe(true);
    expect(result(s, "MPa").number).toBeCloseTo(1);
  });
  it.each([
    "L := 600 cm",
    "M_max := q * L^2 / 8",
    "f_ck := 30 MPa",
    "omega := sqrt(k / m_s)",
  ])("preserva a matemática do editor em %s", (s) => {
    const d = beam(),
      source = fromLatex(expressionLatex(s));
    expect(formulaSyntax(source)?.name).toBe(formulaSyntax(s)?.name);
    if (s.startsWith("L ")) {
      patch(d, "span", { source });
      expect(calculate(d).get("moment")?.number).toBe(54);
    }
  });
  it("aplica a precisão somente à apresentação", () => {
    const d = worksheet(["a:=1/3", "b:=3*a"]);
    patch(d, "0", { precision: 2 });
    const r = calculate(d);
    expect(r.get("0")?.display).toBe("0,33");
    expect(r.get("1")?.number).toBe(1);
  });
});
