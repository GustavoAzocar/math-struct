import math, {
  type MathNode,
  type Scalar,
  type Unit,
} from "mathjs/lib/browser/math.js";
import type { Equation, Plot, Worksheet } from "./model";
import { ordered } from "./model";

const identifier = /^[\p{L}][\p{L}\p{N}_]*$/u;
const units = new Set(
  "mm cm dm m km in ft mm2 cm2 m2 mm3 cm3 m3 kg g mg N kN MN kgf tf Pa kPa MPa GPa psi s ms min h Hz rad deg K A V W kW J kJ L l mL".split(
    " ",
  ),
);
const listed = [...units].sort((a, b) => b.length - a.length).join("|");
const unitTerm = `(?:${listed})(?![\\p{L}\\p{N}_])(?:\\s*\\^\\s*-?\\d+)?`;
const quantitySuffix = new RegExp(
  `(\\d)\\s+(${unitTerm}(?:\\s*[*/]\\s*${unitTerm})*)`,
  "gu",
);
const namesOfUnits = new RegExp(
  `(?<![\\p{L}\\p{N}_])(?:${listed})(?![\\p{L}\\p{N}_])`,
  "gu",
);
const builtins = new Set([
  "sin",
  "cos",
  "tan",
  "abs",
  "sqrt",
  "exp",
  "ln",
  "log",
  "min",
  "max",
]);
const constants = new Map([
  ["pi", Math.PI],
  ["e", Math.E],
]);
const greek: Record<string, string> = {
  pi: "π",
  omega: "ω",
  omega_d: "ω_d",
  zeta: "ζ",
  alpha: "α",
  beta: "β",
  gamma: "γ",
  theta: "θ",
  sigma: "σ",
  delta: "δ",
  phi: "φ",
};
const greekInput: Record<string, string> = {
  π: "pi",
  ω: "omega",
  ζ: "zeta",
  α: "alpha",
  β: "beta",
  γ: "gamma",
  θ: "theta",
  σ: "sigma",
  δ: "delta",
  φ: "phi",
};
function canonicalNames(source: string) {
  return source.replace(/[πωζαβγθσδφ]/gu, (value) => greekInput[value]);
}
export function prettyName(name: string) {
  return greek[name] ?? name;
}
export function mathName(name: string): string {
  const [first, ...rest] = prettyName(name).split("_");
  const base = first.length > 1 ? `\\mathit{${first}}` : first;
  return rest.length ? `${base}_{\\mathrm{${rest.join("\\_")}}}` : base;
}
export function normal(source: string) {
  return canonicalNames(source)
    .trim()
    .replaceAll("−", "-")
    .replace(/[·×⋅]/g, "*")
    .replaceAll("÷", "/")
    .replaceAll("²", "^2")
    .replaceAll("³", "^3")
    .replaceAll("⁴", "^4")
    .replace(/(\d),(?=\d)/g, "$1.")
    .replaceAll(";", ",")
    .replaceAll("π", "pi");
}
export function isUnitName(name: string) {
  return units.has(name);
}
function unitKey(name: string) {
  return name === "tf" ? "kgf" : name.replace(/^([cm]*m)([23])$/, "$1^$2");
}
function unitQuantity(name: string): Unit {
  if (!units.has(name)) throw new Error(`Unidade desconhecida: ${name}.`);
  return math.unit(name === "tf" ? 1000 : 1, unitKey(name));
}
function outputUnit(raw: string) {
  const u = normal(raw).replace(/\b(mm|cm|m)([23])\b/g, "$1^$2");
  if (u === "1") return "";
  return u;
}
const trees = new Map<string, MathNode>();
export function tree(source: string): MathNode {
  const norm = normal(source);
  if (!norm || norm.length > 1200)
    throw new Error("A expressão deve ter entre 1 e 1.200 caracteres.");
  const cached = trees.get(norm);
  if (cached) return cached;
  const tagged = norm
    .replace(/@([\p{L}][\p{L}\d]*)/gu, "u__$1")
    .replace(
      quantitySuffix,
      (_, n: string, suffix: string) =>
        n + " " + suffix.replace(namesOfUnits, (name) => "u__" + name),
    );
  let node: MathNode;
  try {
    node = math.parse(tagged);
  } catch {
    throw new Error("Expressão incompleta ou com sintaxe inválida.");
  }
  if (trees.size > 2048) trees.clear();
  trees.set(norm, node);
  return node;
}
export function statement(source: string) {
  const clean = canonicalNames(source)
    .trim()
    .replace(/:(?!=)/, ":=")
    .replace(/(?<!:)=$/, "")
    .trim();
  const at = clean.indexOf(":=");
  if (at < 0) return { name: "", params: null, body: clean };
  const lhs = clean.slice(0, at).trim();
  const match = /^([\p{L}][\p{L}\p{N}_]*)(?:\(([^()]*)\))?$/u.exec(lhs);
  if (
    !match ||
    match[1].startsWith("u__") ||
    constants.has(match[1]) ||
    builtins.has(match[1])
  )
    throw new Error(
      "Use um nome de variável ou uma função, como M(x), antes de :=.",
    );
  const params =
    match[2] === undefined ? null : match[2].split(/[;,]/).map((x) => x.trim());
  if (
    params &&
    (!params.length ||
      params.length > 6 ||
      params.some((p) => !identifier.test(p) || p.startsWith("u__")) ||
      new Set(params).size !== params.length)
  )
    throw new Error("Confira os argumentos da função.");
  return { name: match[1], params, body: clean.slice(at + 2).trim() };
}
export interface Binding {
  id: string;
  pending?: boolean;
  value?: Scalar;
  fn?: { params: string[]; node: MathNode; scope: Scope };
  error?: string;
}
export type Scope = Map<string, Binding>;
export interface Result {
  name?: string;
  latex: string;
  value?: Scalar;
  number?: number;
  unit?: string;
  display?: string;
  substitution?: string;
  dependencies: Map<string, string>;
  error?: string;
  plot?: Curve;
}
export interface Curve {
  points: (readonly [number, number] | null)[];
  xUnit: string;
  yUnit: string;
}
export const numberText = (n: number, precision = 4) =>
  new Intl.NumberFormat("pt-BR", {
    maximumSignificantDigits: precision,
    useGrouping: false,
    notation:
      n !== 0 && (Math.abs(n) < 0.0001 || Math.abs(n) >= 1e8)
        ? "scientific"
        : "standard",
  }).format(Object.is(n, -0) ? 0 : n);
export const unitText = (u: string) =>
  u
    .replaceAll("*", "·")
    .replace(/(?<=[a-zA-Z]) (?=[a-zA-Z])/g, "·")
    .replaceAll("^2", "²")
    .replaceAll("^3", "³")
    .replaceAll("^4", "⁴")
    .replace(/\s*\/\s*/g, "/");
const isUnit = (a: Scalar): a is Unit =>
  typeof a === "object" && a !== null && a.isUnit === true;
function finite(a: Scalar): Scalar {
  const n = typeof a === "number" ? a : isUnit(a) ? a.value : NaN;
  if (!Number.isFinite(n))
    throw new Error("O cálculo não tem resultado real finito.");
  return isUnit(a) && a.dimensions.every((d) => Math.abs(d) < 1e-12) ? n : a;
}
function numeric(a: Scalar): number {
  const v = finite(a);
  if (typeof v !== "number")
    throw new Error("A função requer um valor adimensional.");
  return v;
}
export function measure(value: Scalar, target = "") {
  const v = finite(value);
  if (!target.trim()) {
    if (typeof v === "number") return { n: v, u: "" };
    const u = v.formatUnits();
    return { n: v.toNumber(u), u };
  }
  try {
    const u = outputUnit(target);
    if (!u) return { n: numeric(v), u: "" };
    // Use the evaluated scale to support compound units and tf consistently.
    const scale = unitScale(u);
    if (typeof v === "number" && typeof scale === "number")
      return { n: v / scale, u: target.trim() };
    if (!isUnit(v) || !isUnit(scale) || !v.equalBase(scale)) throw new Error();
    return { n: v.value / scale.value, u: target.trim() };
  } catch {
    throw new Error(
      `Unidade de saída incompatível ou desconhecida: ${target}.`,
    );
  }
}
function unitScale(source: string): Scalar {
  if (!/^[\p{L}\d/*^(). +\-]+$/u.test(source))
    throw new Error("Unidade inválida.");
  const n = tree(source);
  function scale(t: MathNode): Scalar {
    if (t.type === "ParenthesisNode") return scale(t.content!);
    if (t.type === "ConstantNode") return Number(t.value);
    if (t.type === "SymbolNode")
      return unitQuantity(t.name!.replace(/^u__/, ""));
    if (t.type === "OperatorNode" && ["*", "/", "^", "-"].includes(t.op!)) {
      const args = t.args!.map(scale);
      if (t.op === "-" && args.length !== 1)
        throw new Error("Unidade inválida.");
      return operate(t.op!, args);
    }
    throw new Error("Unidade inválida.");
  }
  const out = finite(scale(n));
  if ((typeof out === "number" ? out : out.value) <= 0)
    throw new Error("Unidade inválida.");
  return out;
}
function operate(op: string, args: Scalar[]): Scalar {
  const [a, b] = args;
  switch (op) {
    case "+":
      return args.length === 1 ? a : math.add(a, b);
    case "-":
      return args.length === 1 ? math.unaryMinus(a) : math.subtract(a, b);
    case "*":
      return math.multiply(a, b);
    case "/":
      return math.divide(a, b);
    case "^":
      return math.pow(a, numeric(b));
    default:
      throw new Error("Operador fora do conjunto numérico desta versão.");
  }
}
function builtin(name: string, args: Scalar[]): Scalar {
  if (["min", "max"].includes(name)) {
    if (!args.length) throw new Error("Informe os argumentos da função.");
    return args.reduce((a, b) => {
      const delta = finite(math.subtract(a, b));
      const n = typeof delta === "number" ? delta : delta.value;
      return (name === "min" ? n <= 0 : n >= 0) ? a : b;
    });
  }
  if (args.length !== 1) throw new Error("Esta função recebe um argumento.");
  const a = args[0];
  if (name === "abs") return math.abs(a);
  if (name === "sqrt") return math.sqrt(a);
  if (["sin", "cos", "tan"].includes(name)) {
    const angle = isUnit(a) ? measure(a, "rad").n : numeric(a);
    return name === "sin"
      ? Math.sin(angle)
      : name === "cos"
        ? Math.cos(angle)
        : Math.tan(angle);
  }
  return name === "exp"
    ? Math.exp(numeric(a))
    : name === "log"
      ? Math.log10(numeric(a))
      : Math.log(numeric(a));
}
function symbol(name: string, scope: Scope, deps: Map<string, string>): Scalar {
  if (name.startsWith("u__")) return unitQuantity(name.slice(3));
  const binding = scope.get(name);
  if (binding) {
    if (binding.pending)
      throw new Error(name + " ainda não foi definido nesta posição da folha.");
    if (binding.id) deps.set(name, binding.id);
    if (binding.error) throw new Error(`A definição de ${name} contém erro.`);
    if (binding.value === undefined)
      throw new Error(`Informe os argumentos de ${name}.`);
    return binding.value;
  }
  if (constants.has(name)) return constants.get(name)!;
  if (units.has(name)) return unitQuantity(name);
  throw new Error(`${name} ainda não foi definido nesta posição da folha.`);
}
function visit(
  node: MathNode,
  scope: Scope,
  deps: Map<string, string>,
  budget: { left: number },
  depth = 0,
): Scalar {
  if (--budget.left < 0 || depth > 64)
    throw new Error("Expressão excede o limite de complexidade.");
  const next = (n: MathNode) => visit(n, scope, deps, budget, depth + 1);
  if (node.type === "ParenthesisNode") return next(node.content!);
  if (node.type === "ConstantNode") {
    if (typeof node.value !== "number")
      throw new Error("Somente constantes numéricas são aceitas.");
    return finite(node.value);
  }
  if (node.type === "SymbolNode") return symbol(node.name!, scope, deps);
  if (node.type === "OperatorNode")
    return finite(operate(node.op!, node.args!.map(next)));
  if (node.type === "FunctionNode" && typeof node.fn === "object") {
    const name = node.fn.name,
      args = node.args!.map(next);
    if (builtins.has(name)) return finite(builtin(name, args));
    const b = scope.get(name);
    if (!b?.fn || b.error)
      throw new Error(`Função ${name} indisponível nesta posição.`);
    deps.set(name, b.id);
    if (args.length !== b.fn.params.length)
      throw new Error(`${name} requer ${b.fn.params.length} argumento(s).`);
    const local = new Map(b.fn.scope);
    b.fn.params.forEach((p, i) => local.set(p, { id: "", value: args[i] }));
    return visit(b.fn.node, local, deps, budget, depth + 1);
  }
  throw new Error(
    "Use números, grandezas, operações aritméticas e funções escalares.",
  );
}
function references(
  n: MathNode,
  scope: Scope,
  params: string[],
  deps: Map<string, string>,
  depth = 0,
) {
  if (depth > 64) throw new Error("Expressão muito profunda.");
  if (n.type === "SymbolNode" && !params.includes(n.name!))
    symbol(n.name!, scope, deps);
  else if (n.type === "FunctionNode") {
    const name = typeof n.fn === "object" ? n.fn.name : "";
    if (!builtins.has(name)) {
      const f = scope.get(name);
      if (!f?.fn || f.error)
        throw new Error(`Função ${name} indisponível nesta posição.`);
      deps.set(name, f.id);
    }
  } else if (
    !["SymbolNode", "ConstantNode", "OperatorNode", "ParenthesisNode"].includes(
      n.type,
    )
  )
    throw new Error("Tipo de expressão não suportado.");
  if (n.type === "OperatorNode" && !["+", "-", "*", "/", "^"].includes(n.op!))
    throw new Error("Operador não suportado.");
  for (const c of n.args ?? []) references(c, scope, params, deps, depth + 1);
  if (n.content) references(n.content, scope, params, deps, depth + 1);
}
export function texUnit(u: string) {
  return `\\mathrm{${unitText(u)
    .replace(/[{}\\]/g, "")
    .replaceAll("·", "\\,")
    .replaceAll("²", "^{2}")
    .replaceAll("³", "^{3}")
    .replaceAll("⁴", "^{4}")}}`;
}
function texNumber(n: number, p = 12) {
  return numberText(n, p)
    .replace(",", "{,}")
    .replace(/E([+-]?\d+)/, "\\times 10^{$1}");
}
export function texValue(n: number, u: string, p = 4) {
  return texNumber(n, p) + (u ? "\\," + texUnit(u) : "");
}
export function tex(
  n: MathNode,
  scope?: Scope,
  replacing = false,
  parent = 0,
): string {
  if (n.type === "ParenthesisNode")
    return `\\left(${tex(n.content!, scope, replacing)}\\right)`;
  if (n.type === "ConstantNode") return texNumber(Number(n.value));
  if (n.type === "SymbolNode") {
    const name = n.name!,
      b = scope?.get(name);
    if (replacing && b?.value !== undefined) {
      const v = measure(b.value);
      return `\\left(${texValue(v.n, v.u, 9)}\\right)`;
    }
    if (name.startsWith("u__") || (scope && units.has(name) && !b))
      return texUnit(name.replace(/^u__/, ""));
    return mathName(name);
  }
  const args = n.args ?? [];
  if (n.type === "FunctionNode" && typeof n.fn === "object") {
    const name = n.fn.name;
    if (name === "sqrt" && args.length === 1)
      return `\\sqrt{${tex(args[0], scope, replacing)}}`;
    const label = builtins.has(name)
      ? `\\operatorname{${name}}`
      : mathName(name);
    return `${label}\\left(${args.map((a) => tex(a, scope, replacing)).join("\\,;\\,")}\\right)`;
  }
  if (n.type !== "OperatorNode") return "";
  const op = n.op!,
    rank =
      args.length === 1
        ? 3
        : ({ "+": 1, "-": 1, "*": 2, "/": 2, "^": 4 }[op] ?? 0);
  let out: string;
  if (args.length === 1) out = op + tex(args[0], scope, replacing, rank);
  else if (op === "/")
    out = `\\frac{${tex(args[0], scope, replacing)}}{${tex(args[1], scope, replacing)}}`;
  else if (op === "^")
    out = `{${tex(args[0], scope, replacing, 5)}}^{${tex(args[1], scope, replacing)}}`;
  else {
    const space =
      op === "*" &&
      args[1].type === "SymbolNode" &&
      args[1].name?.startsWith("u__");
    out =
      tex(args[0], scope, replacing, rank) +
      (op === "*" ? (space ? "\\," : "\\cdot ") : op) +
      tex(args[1], scope, replacing, rank + (op === "-" ? 1 : 0));
  }
  return rank < parent ? `\\left(${out}\\right)` : out;
}
export function expressionLatex(source: string, scope?: Scope) {
  const s = statement(source);
  const left = s.name
    ? mathName(s.name) +
      (s.params ? `\\left(${s.params.map(mathName).join(";")}\\right)` : "") +
      "\\coloneq "
    : "";
  return left + tex(tree(s.body), scope);
}
function message(e: unknown) {
  const m = e instanceof Error ? e.message : String(e);
  if (
    /units?|dimension|matching|type of argument|base equal|multiplyUnit/i.test(
      m,
    ) &&
    !/unidade|adimensional/i.test(m)
  )
    return "Grandezas incompatíveis nesta operação. Confira as unidades.";
  return m;
}
function equation(b: Equation, scope: Scope): Result {
  const result: Result = { latex: "", dependencies: new Map() };
  let name = "";
  try {
    const s = statement(b.source);
    name = s.name;
    result.name = name;
    const n = tree(s.body);
    result.latex = expressionLatex(b.source, scope);
    if (s.params) {
      references(n, scope, s.params, result.dependencies);
      scope.set(name, {
        id: b.id,
        fn: { params: s.params, node: n, scope: new Map(scope) },
      });
    } else {
      const value = visit(n, scope, result.dependencies, { left: 6000 });
      const v = measure(value, b.unit);
      Object.assign(result, {
        value,
        number: v.n,
        unit: v.u,
        display:
          numberText(v.n, b.precision) + (v.u ? " " + unitText(v.u) : ""),
      });
      if (b.substitution && result.dependencies.size)
        result.substitution = tex(n, scope, true);
      if (name) scope.set(name, { id: b.id, value });
    }
  } catch (e) {
    result.error = message(e);
    if (name) scope.set(name, { id: b.id, error: result.error });
  }
  return result;
}
function graph(b: Plot, scope: Scope): Result {
  const result: Result = { latex: "", dependencies: new Map() };
  try {
    if (!identifier.test(b.variable))
      throw new Error("Informe a variável do eixo horizontal.");
    const deps = result.dependencies,
      budget = { left: 125000 };
    const first = visit(tree(b.start), scope, deps, budget),
      last = visit(tree(b.end), scope, deps, budget);
    const lo = measure(first, b.xUnit),
      hi = measure(last, b.xUnit || lo.u);
    if (hi.n <= lo.n || typeof first !== typeof last)
      throw new Error(
        "O fim do domínio precisa ser maior que o início e usar uma unidade compatível.",
      );
    const n = tree(b.expression);
    references(n, scope, [b.variable], deps);
    const points: Curve["points"] = [],
      local = new Map(scope);
    let yUnit: string | undefined = b.yUnit || undefined,
      cause = "";
    for (let i = 0; i <= 80; i++) {
      const x = lo.n + ((hi.n - lo.n) * i) / 80;
      local.set(b.variable, {
        id: "",
        value: lo.u ? math.multiply(x, unitScale(lo.u)) : x,
      });
      let v: Scalar;
      try {
        v = visit(n, local, deps, budget);
      } catch (e) {
        cause = message(e);
        points.push(null);
        continue;
      }
      const y = measure(v, yUnit);
      if (yUnit === undefined) yUnit = y.u;
      points.push([x, y.n]);
    }
    if (points.every((p) => p === null))
      throw new Error(cause || "Nenhum valor real no domínio.");
    result.plot = {
      points,
      xUnit: unitText(lo.u),
      yUnit: unitText(yUnit ?? ""),
    };
  } catch (e) {
    result.error = message(e);
  }
  return result;
}
export function calculate(doc: Worksheet) {
  const scope: Scope = new Map(),
    results = new Map<string, Result>();
  // A future definition must never silently acquire the meaning of a unit (e.g. L).
  for (const p of doc.pages)
    for (const b of p.blocks)
      if (b.kind === "equation") {
        try {
          const name = statement(b.source).name;
          if (name) scope.set(name, { id: "", pending: true });
        } catch {
          /* Diagnosed when the region is evaluated. */
        }
      }
  for (const page of doc.pages)
    for (const b of ordered(page)) {
      if (b.kind === "equation") results.set(b.id, equation(b, scope));
      if (b.kind === "plot") results.set(b.id, graph(b, scope));
    }
  return results;
}
