import examples from "../examples/gramatica.json" with { type: "json" };
import {
  blank,
  createBlock,
  PAGE_HEIGHT,
  type Equation,
} from "../src/core/model";

export const cases = examples;
export function grammarWorksheet() {
  const doc = blank();
  doc.print.breaks = Array.from(
    { length: Math.ceil(cases.length / 9) },
    (_, i) => ({
      id: "page-" + i,
      name: "Gramática " + (i + 1),
      startY: i * PAGE_HEIGHT,
    }),
  );
  doc.blocks = cases.map(
    ({ id, source, outputUnit }, i): Equation => ({
      ...createBlock(
        "equation",
        40,
        Math.floor(i / 9) * PAGE_HEIGHT + 40 + (i % 9) * 90,
      ),
      kind: "equation",
      id,
      label: id,
      source,
      precision: 12,
      unit: outputUnit ?? "",
      substitution: false,
    }),
  );
  return doc;
}
