import { expect, it } from "vitest";
import { blank, createBlock, type BlockKind } from "../src/core/model";
import { deserialize, serialize } from "../src/core/file";

it("preserva a participação no relatório em todos os tipos de região", () => {
  const doc = blank();
  const kinds: BlockKind[] = ["equation", "text", "plot", "image", "summary"];
  for (const kind of kinds) {
    const block = createBlock(kind, 20, 20);
    for (const flags of [{}, { scratch: true }, { scratch: false }]) {
      doc.blocks = [{ ...block, ...flags }];
      expect(deserialize(serialize(doc)).blocks).toEqual(doc.blocks);
    }
  }
  const invalid = JSON.parse(serialize(doc));
  invalid.blocks[0].scratch = "false";
  expect(() => deserialize(JSON.stringify(invalid))).toThrow(/rascunho/);
});
