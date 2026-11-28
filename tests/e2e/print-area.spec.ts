import { expect, test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { blank, createBlock } from "../../src/core/model";

test("PDF preserva enquadramento, ordem, seleção de páginas e texto da prévia", async ({
  page,
}) => {
  const doc = blank();
  for (const [i, letter] of ["A", "B", "C", "D"].entries()) {
    doc.blocks.push({
      ...createBlock("text", 20 + (i % 2) * 700, 20 + Math.floor(i / 2) * 930),
      kind: "text",
      style: "body",
      text: "Quadrante " + letter,
      w: 140,
    });
  }
  await page.goto("/");
  await page.getByLabel("Abrir documento MathStruct").setInputFiles({
    name: "grade.mathstruct",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(doc)),
  });
  await page.getByRole("button", { name: "Exportar PDF" }).click();
  const dialog = page.getByRole("dialog", { name: "Prévia de impressão" });
  const options = dialog.locator(".export-pages button");
  await expect(options).toHaveCount(4);
  for (const [i, letter] of ["A", "B", "C", "D"].entries()) {
    await options.nth(i).click();
    await expect(dialog.locator(".export-preview .note")).toHaveText(
      "Quadrante " + letter,
    );
  }
  async function letters() {
    const pdf = await page.pdf({ preferCSSPageSize: true });
    const text = execFileSync("pdftotext", ["-layout", "-", "-"], {
      input: pdf,
      encoding: "utf8",
    });
    return text
      .split("\f")
      .slice(0, -1)
      .map((p) =>
        [...p.matchAll(/Quadrante\s+([ABCD])/g)].map((m) => m[1]).join(""),
      );
  }
  expect(await letters()).toEqual(["A", "B", "C", "D"]);
  await dialog.getByLabel("Páginas para emitir").fill("2-3");
  expect(await letters()).toEqual(["B", "C"]);
  await dialog.getByLabel("Conteúdo").selectOption("area");
  await dialog.getByLabel("Altura (px)").fill("1100");
  expect(await letters()).toEqual(["A", "C"]);
  await dialog.getByLabel("X (px)", { exact: true }).fill("2000");
  await expect(dialog.getByText("Área vazia:", { exact: false })).toBeVisible();
  await expect(
    dialog.getByRole("button", { name: "Imprimir ou salvar PDF" }),
  ).toBeDisabled();
  await dialog.getByLabel("Conteúdo").selectOption("all");
  expect(await letters()).toEqual(["A", "B", "C", "D"]);
  await dialog.getByLabel("Escala").selectOption("fit");
  expect(await letters()).toEqual(["ABCD"]);

  await dialog.getByRole("button", { name: "Fechar prévia" }).click();
  await page.getByRole("button", { name: "Configurar impressão" }).click();
  await page
    .getByRole("combobox", { name: "Formato do papel" })
    .selectOption("A3");
  await page
    .getByRole("combobox", { name: "Orientação", exact: true })
    .selectOption("landscape");
  await page
    .getByRole("button", { name: "Fechar configuração de impressão" })
    .click();
  await page.getByRole("button", { name: "Exportar PDF" }).click();
  await dialog.getByLabel("Escala").selectOption("actual");
  await dialog.getByLabel("Conteúdo").selectOption("area");
  await dialog.getByLabel("X (px)", { exact: true }).fill("0");
  await expect(options).toHaveCount(2);
  expect(await letters()).toEqual(["A", "C"]);
});

test("o ajuste à largura posiciona regiões além do limite CSS na borda prevista", async ({
  page,
}) => {
  const doc = blank();
  doc.blocks = [
    {
      ...createBlock("text", 1e9, 20),
      id: "longe",
      kind: "text",
      text: "Extremo direito",
      style: "body",
    },
  ];
  await page.goto("/");
  await page.getByLabel("Abrir documento MathStruct").setInputFiles({
    name: "distante.mathstruct",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(doc)),
  });
  await page.getByRole("button", { name: "Exportar PDF" }).click();
  const dialog = page.getByRole("dialog", { name: "Prévia de impressão" });
  await dialog.getByLabel("Escala").selectOption("fit");
  const block = dialog.locator('[data-region="longe"]');
  await expect(block).toContainText("Extremo direito");
  const offset = await block.evaluate((el) => {
    const body = el.closest(".page-body")!.getBoundingClientRect();
    return (el.getBoundingClientRect().left - body.left) / body.width;
  });
  expect(offset).toBeGreaterThan(0.99);
  expect(offset).toBeLessThanOrEqual(1.001);
});
