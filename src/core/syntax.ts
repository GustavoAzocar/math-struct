import math, { type MathNode } from "mathjs/lib/browser/math.js";

export const identifier = /^[\p{L}][\p{L}\p{N}_]*$/u;
const units = new Set(
  "mm cm dm m km in ft mm2 cm2 m2 mm3 cm3 m3 kg g mg N kN MN kgf tf Pa kPa MPa GPa psi s ms min h Hz rad deg K A V W kW J kJ L l mL".split(
    " ",
  ),
);
const listed = [...units].sort((a, b) => b.length - a.length).join("|");
const unitTerm = `(?:${listed})(?![\\p{L}\\p{N}_])(?:\\s*\\^\\s*-?\\d+)?`;
const numberLiteral =
  "(?<![\\p{L}\\p{N}_.])(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:[eE][+-]?\\d+)?";
const quantitySuffix = new RegExp(
  `(${numberLiteral})\\s+(${unitTerm}(?:\\s*[*/]\\s*${unitTerm})*)`,
  "gu",
);
const namesOfUnits = new RegExp(
  `(?<![\\p{L}\\p{N}_])(?:${listed})(?![\\p{L}\\p{N}_])`,
  "gu",
);
export const builtins = new Set([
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
export const constants = new Map([
  ["pi", Math.PI],
  ["e", Math.E],
]);
// The ASCII spelling is the portable name in the worksheet tree.
export const greekNames = new Map(
  Object.entries({
    alpha: "α",
    beta: "β",
    gamma: "γ",
    delta: "δ",
    epsilon: "ε",
    zeta: "ζ",
    eta: "η",
    theta: "θ",
    iota: "ι",
    kappa: "κ",
    lambda: "λ",
    mu: "μ",
    nu: "ν",
    xi: "ξ",
    omicron: "ο",
    pi: "π",
    rho: "ρ",
    sigma: "σ",
    tau: "τ",
    upsilon: "υ",
    phi: "φ",
    chi: "χ",
    psi: "ψ",
    omega: "ω",
    Gamma: "Γ",
    Delta: "Δ",
    Theta: "Θ",
    Lambda: "Λ",
    Xi: "Ξ",
    Pi: "Π",
    Sigma: "Σ",
    Upsilon: "Υ",
    Phi: "Φ",
    Psi: "Ψ",
    Omega: "Ω",
    varepsilon: "ϵ",
    vartheta: "ϑ",
    varphi: "ϕ",
    varpi: "ϖ",
    varrho: "ϱ",
    varsigma: "ς",
  }),
);
const greekInput = new Map(
  [...greekNames].map(([name, glyph]) => [glyph, name]),
);
function canonicalNames(source: string) {
  return source.replace(
    /\p{Script=Greek}/gu,
    (glyph) => greekInput.get(glyph) ?? glyph,
  );
}
export function prettyName(name: string) {
  const [base, ...suffix] = name.split("_");
  return [greekNames.get(base) ?? base, ...suffix].join("_");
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
    .replaceAll(";", ",");
}
export function isUnitName(name: string) {
  return units.has(name);
}
const trees = new Map<string, { node: MathNode; expression: Syntax }>();
function parsed(source: string) {
  const norm = normal(source);
  if (!norm || norm.length > 1200)
    throw new Error("A expressão deve ter entre 1 e 1.200 caracteres.");
  const cached = trees.get(norm);
  if (cached) return cached;
  const tagged = norm
    .replace(/(?<![=!<>:])=(?!=)/g, "==")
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
  const formula = { node, expression: expression(node) };
  trees.set(norm, formula);
  return formula;
}
export function tree(source: string) {
  return parsed(source).node;
}
export function statement(source: string) {
  const raw = canonicalNames(source)
    .trim()
    .replace(/:(?!=)/, ":=");
  const evaluate = /(?<![:=<>!])=$/.test(raw);
  const clean = evaluate ? raw.slice(0, -1).trimEnd() : raw;
  const at = clean.indexOf(":=");
  if (at < 0) return { name: "", params: null, evaluate, body: clean };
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
  return { name: match[1], params, evaluate, body: clean.slice(at + 2).trim() };
}
const binaryRanks = new Map([
  ["==", 1],
  ["+", 2],
  ["-", 2],
  ["*", 3],
  ["/", 3],
  ["^", 5],
]);
export function operatorRank(op: string, arity: number) {
  return arity === 1 ? 4 : binaryRanks.get(op)!;
}
type Syntax =
  | { n: number }
  | { symbol: string }
  | { unit: string }
  | { op: string; args: Syntax[] }
  | { call: string; args: Syntax[] };
function expression(node: MathNode, depth = 0): Syntax {
  if (depth > 64) throw new Error("Expressão muito profunda.");
  if (node.type === "ParenthesisNode")
    return expression(node.content!, depth + 1);
  if (node.type === "ConstantNode") {
    if (typeof node.value !== "number" || !Number.isFinite(node.value))
      throw new Error("Número inválido.");
    return { n: node.value };
  }
  if (node.type === "SymbolNode" && node.name && identifier.test(node.name))
    return node.name!.startsWith("u__")
      ? { unit: node.name!.slice(3) }
      : { symbol: node.name! };
  const args = (node.args ?? []).map((a) => expression(a, depth + 1));
  if (node.type === "OperatorNode" && binaryRanks.has(node.op!))
    return { op: node.op!, args };
  if (
    node.type === "FunctionNode" &&
    typeof node.fn === "object" &&
    node.fn.type === "SymbolNode" &&
    identifier.test(node.fn.name)
  ) {
    if (!args.length) throw new Error("Informe os argumentos da função.");
    return { call: node.fn.name, args };
  }
  throw new Error(
    node.op
      ? "Operador ainda sem representação: " + node.op + "."
      : "Esta construção ainda não tem representação na folha.",
  );
}
export function formulaSyntax(source: string) {
  try {
    const s = statement(source);
    return {
      name: s.name || null,
      parameters: s.params,
      ...(s.evaluate ? { evaluate: true } : {}),
      expression: parsed(s.body).expression,
    };
  } catch {
    return undefined;
  }
}

// Print only the parentheses required to reconstruct this exact tree, including
// right-nested sums/products (which can differ in floating-point arithmetic).
function linearExpression(node: Syntax, parent = 0): string {
  if ("n" in node) return String(node.n);
  if ("symbol" in node) return node.symbol;
  if ("unit" in node) return "@" + node.unit;
  if ("call" in node)
    return (
      node.call +
      "(" +
      node.args.map((a) => linearExpression(a)).join("; ") +
      ")"
    );
  const { op, args } = node;
  const rank = operatorRank(op, args.length);
  let out: string;
  if (args.length === 1) out = op + linearExpression(args[0], rank);
  else if (
    op === "*" &&
    "n" in args[0] &&
    "unit" in args[1] &&
    isUnitName(args[1].unit)
  )
    out = String(args[0].n) + " " + args[1].unit;
  else {
    const left = linearExpression(
      args[0],
      rank + (op === "^" || op === "==" ? 1 : 0),
    );
    const right = linearExpression(args[1], rank + (op === "^" ? 0 : 1));
    out = left + (op === "^" ? op : " " + op + " ") + right;
  }
  return rank < parent ? "(" + out + ")" : out;
}
export function canonicalLinear(source: string) {
  const syntax = formulaSyntax(source);
  if (!syntax) return source;
  const params = syntax.parameters
    ? "(" + syntax.parameters.join("; ") + ")"
    : "";
  return (
    (syntax.name ? syntax.name + params + " := " : "") +
    linearExpression(syntax.expression) +
    (syntax.evaluate ? " =" : "")
  );
}
