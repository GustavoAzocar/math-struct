import math, {
  type MathNode,
  type Scalar,
  type Unit,
} from "mathjs/lib/browser/math.js";
import type { Equation, IndexBase, Plot, Worksheet } from "./model";
import { DEFAULT_INDEX_BASE, ordered } from "./model";
import { fromLatex } from "./latex";

import {
  builtins,
  canonicalNames,
  reservedName,
  constants,
  formulaChildren,
  greekNames,
  identifier,
  isUnitName,
  normal,
  operatorRank,
  statement,
  tree,
} from "./syntax";
export { isUnitName, normal, prettyName, statement, tree } from "./syntax";

export function mathName(name: string): string {
  const [first, ...rest] = name.split("_");
  const base = greekNames.has(first)
    ? "\\" + first
    : first.length > 1
      ? `\\mathit{${first}}`
      : first;
  if (rest.length === 1 && !rest[0]) return base + "\\_";
  return rest.length ? `${base}_{\\mathrm{${rest.join("\\_")}}}` : base;
}
function unitKey(name: string) {
  return name === "tf" ? "kgf" : name.replace(/^([cm]*m)([23])$/, "$1^$2");
}
function unitQuantity(name: string): Unit {
  if (!isUnitName(name)) throw new Error(`Unidade desconhecida: ${name}.`);
  return math.unit(name === "tf" ? 1000 : 1, unitKey(name));
}
function outputUnit(raw: string) {
  const u = normal(raw).replace(/\b(mm|cm|m)([23])\b/g, "$1^$2");
  if (u === "1") return "";
  return u;
}
export type SymbolRole =
  | "variable"
  | "parameter"
  | "unit"
  | "constant"
  | "function"
  | "builtin"
  | "unresolved";
export interface SymbolUse {
  name: string;
  role: SymbolRole;
  definitionId?: string;
  explicit?: boolean;
}
export interface Binding {
  id: string;
  pending?: boolean;
  value?: Value;
  fn?: { params: string[]; node: MathNode; scope: Scope };
  error?: string;
}
export type Scope = Map<string, Binding>;
interface DefinitionReferences {
  symbols: SymbolUse[];
  dependencies: Map<string, string>;
  // Includes all origins when a call reads two definitions of the same symbol.
  definitionIds: Set<string>;
}
export interface Result extends DefinitionReferences {
  name?: string;
  evaluate?: boolean;
  latex: string;
  printTerms?: string[];
  printSubstitution?: string[];
  value?: Value;
  number?: number;
  unit?: string;
  display?: string;
  vectorLatex?: string;
  substitution?: string;
  error?: string;
  unresolved?: { symbol: string; regionId: string; definitionId?: string };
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
export interface VectorValue {
  kind: "vector";
  elements: readonly Scalar[];
}
type Value = Scalar | VectorValue;
const isVector = (a: Value): a is VectorValue =>
  typeof a === "object" && "kind" in a && a.kind === "vector";
function scalar(
  value: Value,
  message = "Esta operação requer valores escalares. Selecione um elemento do vetor.",
) {
  if (isVector(value)) throw new Error(message);
  return value;
}
function vector(elements: Scalar[]): VectorValue {
  const first = elements[0];
  elements.forEach((element, i) => {
    if (isUnit(first) ? !isUnit(element) || !first.equalBase(element) : isUnit(element))
      throw new Error(
        `O elemento ${i + 1} do vetor deve usar uma unidade compatível com o primeiro.`,
      );
  });
  return { kind: "vector", elements };
}
function dot(a: VectorValue, b: VectorValue): Scalar {
  if (a.elements.length !== b.elements.length)
    throw new Error(
      `O produto escalar exige comprimentos iguais. Recebidos ${a.elements.length} e ${b.elements.length}.`,
    );
  return a.elements
    .map((element, i) => finite(math.multiply(element, b.elements[i])))
    .reduce((sum, product) => finite(math.add(sum, product)));
}
function element(collection: Value, index: Value, indexBase: IndexBase): Scalar {
  if (!isVector(collection)) throw new Error("O índice entre colchetes deve acessar um vetor.");
  if (typeof index !== "number" || !Number.isSafeInteger(index))
    throw new Error("O índice do vetor deve ser um número inteiro adimensional.");
  const offset = index - indexBase;
  if (offset < 0 || offset >= collection.elements.length)
    throw new Error(
      `Índice ${index} fora do intervalo de ${indexBase} a ${indexBase + collection.elements.length - 1}.`,
    );
  return collection.elements[offset];
}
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
    case "==":
      return math.equal(a, b) ? 1 : 0;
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
class UnresolvedName extends Error {
  constructor(
    readonly symbol: string,
    readonly definitionId?: string,
  ) {
    super(`${symbol} ainda não foi definido nesta posição da folha.`);
  }
}
function recordDefinition(
  refs: DefinitionReferences,
  name: string,
  id: string,
) {
  if (!id) return;
  refs.dependencies.set(name, id);
  refs.definitionIds.add(id);
}
function recordSymbol(refs: DefinitionReferences, use: SymbolUse) {
  if (
    !refs.symbols.some(
      (s) =>
        s.name === use.name &&
        s.role === use.role &&
        s.definitionId === use.definitionId &&
        s.explicit === use.explicit,
    )
  )
    refs.symbols.push(use);
}
function symbol(
  name: string,
  scope: Scope,
  refs: DefinitionReferences,
): Value {
  if (name.startsWith("u__")) {
    recordSymbol(refs, { name: name.slice(3), role: "unit", explicit: true });
    return unitQuantity(name.slice(3));
  }
  const explicit = name.startsWith("v__");
  if (explicit) name = name.slice(3);
  const binding = scope.get(name);
  if (binding) {
    if (binding.pending) {
      recordSymbol(refs, {
        name,
        role: "unresolved",
        definitionId: binding.id,
        explicit,
      });
      throw new UnresolvedName(name, binding.id);
    }
    recordSymbol(refs, {
      name,
      role: binding.id ? "variable" : "parameter",
      ...(binding.id ? { definitionId: binding.id } : {}),
      explicit,
    });
    recordDefinition(refs, name, binding.id);
    if (binding.error) throw new Error(`A definição de ${name} contém erro.`);
    if (binding.value === undefined)
      throw new Error(`Informe os argumentos de ${name}.`);
    return binding.value;
  }
  if (!explicit && constants.has(name)) {
    recordSymbol(refs, { name, role: "constant" });
    return constants.get(name)!;
  }
  if (!explicit && isUnitName(name)) {
    recordSymbol(refs, { name, role: "unit", explicit: false });
    return unitQuantity(name);
  }
  recordSymbol(refs, { name, role: "unresolved", explicit });
  throw new UnresolvedName(name);
}
function resolveFunction(
  name: string,
  scope: Scope,
  refs: DefinitionReferences,
) {
  const binding = scope.get(name);
  recordSymbol(refs, {
    name,
    role: !binding || binding.pending ? "unresolved" : "function",
    ...(binding?.id ? { definitionId: binding.id } : {}),
  });
  if (!binding || binding.pending) throw new UnresolvedName(name, binding?.id);
  recordDefinition(refs, name, binding.id);
  if (!binding.fn || binding.error)
    throw new Error(`Função ${name} indisponível nesta posição.`);
  return binding.fn;
}
function visit(
  node: MathNode,
  scope: Scope,
  refs: DefinitionReferences,
  budget: { left: number },
  indexBase: IndexBase,
  depth = 0,
): Value {
  if (--budget.left < 0 || depth > 64)
    throw new Error("Expressão excede o limite de complexidade.");
  const next = (n: MathNode) => visit(n, scope, refs, budget, indexBase, depth + 1);
  if (node.type === "ParenthesisNode") return next(node.content!);
  if (node.type === "ConstantNode") {
    if (typeof node.value !== "number")
      throw new Error("Somente constantes numéricas são aceitas.");
    return finite(node.value);
  }
  if (node.type === "SymbolNode") return symbol(node.name!, scope, refs);
  if (node.type === "ArrayNode")
    return vector(
      node.items!.map((item) =>
        scalar(next(item), "Cada elemento do vetor deve ser uma grandeza escalar."),
      ),
    );
  if (node.type === "AccessorNode")
    return element(next(node.object!), next(node.index!.dimensions[0]), indexBase);
  if (node.type === "OperatorNode") {
    const args = node.args!.map(next);
    if (node.op === "*" && isVector(args[0]) && isVector(args[1]))
      return dot(args[0], args[1]);
    return finite(operate(node.op!, args.map((value) => scalar(value))));
  }
  if (node.type === "FunctionNode" && typeof node.fn === "object") {
    const name = node.fn.name,
      args = node.args!.map(next);
    if (builtins.has(name)) {
      recordSymbol(refs, { name, role: "builtin" });
      return finite(builtin(name, args.map((value) => scalar(value))));
    }
    const fn = resolveFunction(name, scope, refs);
    if (args.length !== fn.params.length)
      throw new Error(`${name} requer ${fn.params.length} argumento(s).`);
    const local = new Map(fn.scope);
    fn.params.forEach((p, i) => local.set(p, { id: "", value: args[i] }));
    return visit(fn.node, local, refs, budget, indexBase, depth + 1);
  }
  throw new Error(
    "Use números, grandezas, operações aritméticas e funções escalares.",
  );
}
function references(
  n: MathNode,
  scope: Scope,
  params: string[],
  refs: DefinitionReferences,
  depth = 0,
) {
  if (depth > 64) throw new Error("Expressão muito profunda.");
  if (n.type === "SymbolNode" && !params.includes(n.name!.replace(/^v__/, "")))
    symbol(n.name!, scope, refs);
  else if (
    n.type === "SymbolNode" &&
    params.includes(n.name!.replace(/^v__/, ""))
  )
    recordSymbol(refs, {
      name: n.name!.replace(/^v__/, ""),
      role: "parameter",
      explicit: n.name!.startsWith("v__"),
    });
  else if (n.type === "FunctionNode" && typeof n.fn === "object") {
    const name = n.fn.name;
    if (!builtins.has(name)) resolveFunction(name, scope, refs);
    else recordSymbol(refs, { name, role: "builtin" });
  } else if (
    ![
      "SymbolNode", "ConstantNode", "OperatorNode", "ParenthesisNode",
      "ArrayNode", "AccessorNode",
    ].includes(n.type)
  )
    throw new Error("Tipo de expressão não suportado.");
  if (
    n.type === "OperatorNode" &&
    !["+", "-", "*", "/", "^", "=="].includes(n.op!)
  )
    throw new Error("Operador não suportado.");
  for (const c of formulaChildren(n)) references(c, scope, params, refs, depth + 1);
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
function texVector(items: readonly string[]) {
  return "\\left[" + items.join("\\,;\\,") + "\\right]";
}
// Input constants must survive a visual edit with every significant digit.
function inputNumber(value: number) {
  return String(value).replace(".", "{,}").replace("e", "\\mathrm{E}");
}
export function tex(
  root: MathNode,
  scope?: Scope,
  replacing = false,
  parent = 0,
  product: Equation["product"] = "dot",
  semantic = false,
  printBreaks = false,
): string {
  function write(n: MathNode, parent = 0, atLine = false): string {
    if (n.type === "ParenthesisNode") return write(n.content!, parent);
    if (n.type === "ConstantNode") return inputNumber(n.value!);
    if (n.type === "SymbolNode") {
      const token = n.name!,
        forcedVariable = token.startsWith("v__"),
        forcedUnit = token.startsWith("u__");
      const name = forcedVariable || forcedUnit ? token.slice(3) : token;
      const b = scope?.get(name);
      if (replacing && !forcedUnit && b?.value !== undefined) {
        if (isVector(b.value))
          return texVector(b.value.elements.map((element) => {
            const { n, u } = measure(element);
            return texValue(n, u, 9);
          }));
        const v = measure(b.value);
        return "\\left(" + texValue(v.n, v.u, 9) + "\\right)";
      }
      const unit =
        forcedUnit || (!forcedVariable && scope && isUnitName(name) && !b);
      const out = unit ? texUnit(name) : mathName(name);
      if (!semantic || (!forcedUnit && !forcedVariable)) return out;
      const role = forcedUnit ? "unit" : "variable";
      return "\\htmlData{ms-role=" + role + "}{" + out + "}";
    }
    if (n.type === "ArrayNode") return texVector(n.items!.map((item) => write(item)));
    if (n.type === "AccessorNode") {
      const target = n.object!;
      const collection = target.type === "ParenthesisNode"
        ? "\\left(" + write(target.content!) + "\\right)"
        : write(target, 6);
      return collection + "\\left[" + write(n.index!.dimensions[0]) + "\\right]";
    }
    const args = n.args!;
    if (n.type === "FunctionNode" && typeof n.fn === "object") {
      const name = n.fn.name;
      if (name === "sqrt" && args.length === 1)
        return "\\sqrt{" + write(args[0]) + "}";
      const label = builtins.has(name)
        ? "\\operatorname{" + name + "}"
        : mathName(name);
      return (
        label +
        "\\left(" +
        args.map((a) => write(a)).join("\\,;\\,") +
        "\\right)"
      );
    }
    const op = n.op!;
    const rank = operatorRank(op, args.length);
    let out: string;
    if (args.length === 1) out = op + write(args[0], rank);
    else if (op === "/")
      out = "\\frac{" + write(args[0]) + "}{" + write(args[1]) + "}";
    else if (op === "^")
      out = "{" + write(args[0], rank + 1) + "}^{" + write(args[1]) + "}";
    else {
      let sign = op === "==" ? "=" : op;
      // Offer breaks only between outer additive or comparison operands. Fractions,
      // products with units, powers, function arguments and unary signs stay intact.
      const breakable =
        atLine && rank >= parent && ["+", "-", "=="].includes(op);
      let right = write(args[1], rank + 1, breakable);
      if (op === "*") {
        const quantity =
          args[1].type === "SymbolNode" && args[1].name?.startsWith("u__");
        sign = quantity || product === "juxtaposed" ? "\\," : "\\cdot ";
        if (product === "juxtaposed" && /^[{]*[+\-\d]/.test(right))
          right = "\\left(" + right + "\\right)";
      }
      out =
        write(args[0], rank + (op === "==" ? 1 : 0), breakable) +
        (breakable ? "\u200b" : "") +
        sign +
        right;
    }
    return rank < parent ? "\\left(" + out + "\\right)" : out;
  }
  return write(root, parent, printBreaks);
}
function statementLatex(
  s: ReturnType<typeof statement>,
  n: MathNode,
  scope?: Scope,
  product?: Equation["product"],
  semantic = false,
  printBreaks = false,
) {
  const label = mathName;
  const left = s.name
    ? label(s.name) +
      (s.params ? "\\left(" + s.params.map(label).join(";") + "\\right)" : "") +
      "\\coloneq "
    : "";
  return left + tex(n, scope, false, 0, product, semantic, printBreaks);
}
export function expressionLatex(
  source: string,
  scope?: Scope,
  semantic = true,
) {
  const s = statement(source);
  return (
    statementLatex(s, tree(s.body), scope, undefined, semantic) +
    (s.evaluate ? "=" : "")
  );
}
function message(e: unknown) {
  if (e instanceof UnresolvedName) return e.message;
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
function recordError(result: Result, error: unknown, regionId: string) {
  result.error = message(error);
  if (error instanceof UnresolvedName) {
    result.unresolved = {
      symbol: error.symbol,
      regionId,
      definitionId:
        error.definitionId === regionId ? undefined : error.definitionId,
    };
  }
}
function definitionName(b: Equation) {
  if (b.sourceFormat !== "latex") return statement(b.source).name;
  // A partial visual redefinition still shadows the previous value of that name.
  const at = /\\coloneqq?\b|:=/.exec(b.source);
  return at
    ? statement(fromLatex(b.source.slice(0, at.index)) + " :=").name
    : "";
}
function equation(b: Equation, scope: Scope, indexBase: IndexBase): Result {
  const result: Result = {
    latex: "",
    symbols: [],
    dependencies: new Map(),
    definitionIds: new Set(),
  };
  let name = "";
  try {
    if (b.sourceFormat === "latex") {
      name = definitionName(b);
      tree(statement(fromLatex(b.source)).body);
      throw new Error(
        "Confirme o rascunho no editor matemático para calcular.",
      );
    }
    const s = statement(b.source);
    name = s.name;
    result.name = name;
    result.evaluate = s.evaluate;
    const n = tree(s.body);
    const definitionScope = s.params ? new Map(scope) : scope;
    for (const p of s.params ?? []) definitionScope.set(p, { id: "" });
    result.printTerms = statementLatex(
      s,
      n,
      definitionScope,
      b.product,
      false,
      true,
    ).split("\u200b");
    result.latex = result.printTerms.join("");
    if (s.params) {
      references(n, definitionScope, s.params, result);
      scope.set(name, {
        id: b.id,
        fn: { params: s.params, node: n, scope: definitionScope },
      });
    } else {
      const value = visit(n, scope, result, { left: 6000 }, indexBase);
      const display = ({ n, u }: ReturnType<typeof measure>) =>
        numberText(n, b.precision) + (u ? " " + unitText(u) : "");
      if (isVector(value)) {
        const parts = value.elements.map((item) => measure(item, b.unit));
        result.display = "[" + parts.map(display).join("; ") + "]";
        result.vectorLatex = texVector(parts.map(({ n, u }) => texValue(n, u, b.precision)));
      } else {
        const v = measure(value, b.unit);
        result.number = v.n;
        result.unit = v.u;
        result.display = display(v);
      }
      result.value = value;
      if (b.substitution && result.dependencies.size) {
        result.printSubstitution = tex(
          n,
          scope,
          true,
          0,
          b.product,
          false,
          true,
        ).split("\u200b");
        result.substitution = result.printSubstitution.join("");
      }
      if (name) scope.set(name, { id: b.id, value });
    }
  } catch (e) {
    recordError(result, e, b.id);
    if (name) scope.set(name, { id: b.id, error: result.error });
  }
  return result;
}
function graph(b: Plot, scope: Scope, indexBase: IndexBase): Result {
  const result: Result = {
    latex: "",
    symbols: [],
    dependencies: new Map(),
    definitionIds: new Set(),
  };
  try {
    const variable = canonicalNames(b.variable);
    if (!identifier.test(variable) || reservedName(variable))
      throw new Error("Informe a variável do eixo horizontal.");
    const budget = { left: 125000 };
    const first = scalar(visit(tree(b.start), scope, result, budget, indexBase)),
      last = scalar(visit(tree(b.end), scope, result, budget, indexBase));
    const lo = measure(first, b.xUnit),
      hi = measure(last, b.xUnit || lo.u);
    if (hi.n <= lo.n || typeof first !== typeof last)
      throw new Error(
        "O fim do domínio precisa ser maior que o início e usar uma unidade compatível.",
      );
    const n = tree(b.expression);
    references(n, scope, [variable], result);
    const points: Curve["points"] = [],
      local = new Map(scope);
    let yUnit: string | undefined = b.yUnit || undefined,
      cause = "";
    for (let i = 0; i <= 80; i++) {
      const x = lo.n + ((hi.n - lo.n) * i) / 80;
      local.set(variable, {
        id: "",
        value: lo.u ? math.multiply(x, unitScale(lo.u)) : x,
      });
      let v: Scalar;
      try {
        v = scalar(visit(n, local, result, budget, indexBase));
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
    recordError(result, e, b.id);
  }
  return result;
}
export function calculate({
  blocks,
  indexBase = DEFAULT_INDEX_BASE,
}: Pick<Worksheet, "blocks"> & Partial<Pick<Worksheet, "indexBase">>) {
  const scope: Scope = new Map(),
    results = new Map<string, Result>();
  const regions = ordered(blocks);
  // A future definition must never silently acquire the meaning of a unit (e.g. L).
  for (const b of regions)
    if (b.kind === "equation") {
      try {
        const name = definitionName(b);
        if (name && !scope.has(name))
          scope.set(name, { id: b.id, pending: true });
      } catch {
        /* Diagnosed when the region is evaluated. */
      }
    }
  for (const b of regions) {
    if (b.kind === "equation") results.set(b.id, equation(b, scope, indexBase));
    if (b.kind === "plot") results.set(b.id, graph(b, scope, indexBase));
  }
  return results;
}
