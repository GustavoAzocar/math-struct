import type { DiagnosticStep } from "./engine";
import type { Equation } from "./model";
import { formulaSyntax, type statement, type Syntax } from "./syntax";

export interface Declaration {
  block: Equation;
  header: ReturnType<typeof statement>;
}

function dependencies(
  node: Syntax,
  targets: ReadonlyMap<string, Declaration>,
  params: readonly string[],
  found: Set<string>,
) {
  const call = "call" in node;
  const name = call
    ? node.call
    : "symbol" in node
      ? node.symbol
      : "variable" in node
        ? node.variable
        : undefined;
  if (name && !params.includes(name)) {
    const target = targets.get(name);
    if (target && Boolean(target.header.params) === call) found.add(name);
  }
  if ("args" in node)
    for (const arg of node.args) dependencies(arg, targets, params, found);
}

function cycleFrom(
  start: string,
  edges: ReadonlyMap<string, ReadonlySet<string>>,
) {
  const queue = [start];
  const parent = new Map([[start, start]]);
  for (const name of queue) {
    for (const next of edges.get(name) ?? []) {
      if (next === start) {
        const path = [name];
        while (path[path.length - 1] !== start)
          path.push(parent.get(path[path.length - 1])!);
        return path.reverse();
      }
      if (parent.has(next)) continue;
      parent.set(next, name);
      queue.push(next);
    }
  }
}

export function circularDefinitions(
  globals: ReadonlyMap<string, Declaration>,
) {
  const edges = new Map<string, Set<string>>();
  for (const [name, { block, header }] of globals) {
    if (block.sourceFormat === "latex") continue;
    const syntax = formulaSyntax(block.source);
    if (!syntax) continue;
    const found = new Set<string>();
    dependencies(syntax.expression, globals, header.params ?? [], found);
    if (found.size) edges.set(name, found);
  }
  const diagnoses = new Map<string, DiagnosticStep>();
  for (const name of edges.keys()) {
    const cycle = cycleFrom(name, edges);
    if (!cycle) continue;
    let cause: DiagnosticStep | undefined;
    for (const part of cycle.slice(1).reverse())
      cause = {
        regionId: globals.get(part)!.block.id,
        message: `Definição global de ${part} no ciclo.`,
        cause,
      };
    diagnoses.set(name, {
      regionId: globals.get(name)!.block.id,
      message: `Dependência circular entre globais: ${[...cycle, name].join(" → ")}.`,
      cause,
    });
  }
  return diagnoses;
}
