import { expect, test } from "@playwright/test";
import { blank, type Equation } from "../../src/core/model";

test("mover e desfazer uma redefinição mantém as origens de cada resultado", async ({
  page,
}) => {
  function equation(
    id: string,
    source: string,
    x: number,
    y: number,
  ): Equation {
    return {
      kind: "equation",
      id,
      source,
      label: "",
      x,
      y,
      w: 126,
      precision: 4,
      unit: "",
      substitution: false,
    };
  }
  const blocks = [
    equation("inicial", "a := 2", 0, 40),
    equation("funcao", "f(x) := a*x", 140, 40),
    equation("soma", "b := a+1", 410, 40),
    equation("novo", "a := 10", 550, 40),
    equation("chamada", "f(3)", 0, 145),
    equation("ambos", "a+f(3)", 200, 145),
    equation("antecipado", "v+1", 400, 260),
    equation("futuro", "v := 4", 440, 370),
  ];
  await page.goto("/");
  await page.getByLabel("Abrir documento MathStruct").setInputFiles({
    name: "ordem.mathstruct",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({ ...blank(), blocks: blocks.reverse() }),
    ),
  });
  const editor = page.locator(".editor-paper");
  const region = (id: string) => editor.locator('[data-region="' + id + '"]');
  const soma = region("soma").locator(".formula-line");
  await expect(soma).toHaveAttribute("aria-label", / = 3$/);

  await region("novo").click();
  await page.getByText("Posição e tamanho", { exact: true }).click();
  await page.getByLabel("X (px)", { exact: true }).fill("270");
  await expect(soma).toHaveAttribute("aria-label", / = 11$/);
  await page.getByRole("button", { name: "Desfazer", exact: true }).click();
  await expect(soma).toHaveAttribute("aria-label", / = 3$/);

  await region("ambos").click();
  await expect(region("ambos").locator(".formula-line")).toHaveAttribute(
    "aria-label",
    / = 16$/,
  );
  const refs = page.locator(".inspector .refs");
  await expect(refs.getByRole("button", { name: "a · a := 10" })).toBeVisible();
  await refs.getByRole("button", { name: "a · a := 2", exact: true }).click();
  await expect(region("inicial")).toHaveClass(/selected/);
  await region("antecipado").click();
  await page
    .getByRole("button", { name: "Ver definição posterior de v" })
    .click();
  await expect(region("futuro")).toHaveClass(/selected/);
  await page.getByText("Posição e tamanho", { exact: true }).click();
  await page.getByLabel("Y (px)", { exact: true }).fill("150");
  await expect(region("antecipado").locator(".formula-line")).toHaveAttribute(
    "aria-label",
    / = 5$/,
  );
  await page.getByRole("button", { name: "Desfazer", exact: true }).click();

  await page.getByRole("button", { name: "Alternar grade" }).click();
  await page.getByRole("button", { name: "Aumentar zoom" }).click();
  await page.locator(".stage").evaluate((stage) => stage.scrollTo(0, 150));
  await expect(soma).toHaveAttribute("aria-label", / = 3$/);
  await expect(region("chamada").locator(".formula-line")).toHaveAttribute(
    "aria-label",
    / = 6$/,
  );
  await expect(region("antecipado")).toContainText("v ainda não foi definido");
  await page.emulateMedia({ media: "print" });
  const print = page.locator(".print-pages");
  await expect(
    print.locator('[data-region="chamada"] .formula-line'),
  ).toHaveAttribute("aria-label", / = 6$/);
  await expect(print.locator('[data-region="antecipado"]')).toContainText(
    "v ainda não foi definido",
  );
});
