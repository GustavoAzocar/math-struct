import type { MathNode } from "mathjs/lib/browser/math.js";
import { statement, tree } from "./engine";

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
  if (node.type === "SymbolNode")
    return node.name!.startsWith("u__")
      ? { unit: node.name!.slice(3) }
      : { symbol: node.name! };
  const args = (node.args ?? []).map((a) => expression(a, depth + 1));
  if (
    node.type === "OperatorNode" &&
    ["+", "-", "*", "/", "^"].includes(node.op!)
  )
    return { op: node.op!, args };
  if (node.type === "FunctionNode" && typeof node.fn === "object")
    return { call: node.fn.name, args };
  throw new Error("Expressão não representável.");
}
export function formulaSyntax(source: string) {
  try {
    const s = statement(source);
    return {
      name: s.name || null,
      parameters: s.params,
      expression: expression(tree(s.body)),
    };
  } catch {
    return undefined;
  }
}
