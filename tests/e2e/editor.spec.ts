import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { beam } from "../../src/data/examples";
import type { Summary } from "../../src/core/model";

test("vão, gráfico, unidades, desfazer e reabrir o arquivo baixado", async ({
  page,
}) => {
  await page.goto("/");
  const region = (id: string) =>
    page.locator('.editor-paper [data-region="' + id + '"]');
  await expect(region("beam-summary")).toContainText("54 kN·m");
  await region("span").click();
  const source = page.getByLabel("Expressão", { exact: true });
  await source.fill("L := 8 m");
  await expect(region("beam-summary")).toContainText("96 kN·m");
  await expect(region("beam-plot").getByRole("img")).toHaveAttribute(
    "aria-label",
    /a 8 m.*96 kN·m/,
  );
  await source.fill("L := 1 m + 2 kN");
  await expect(region("beam-summary")).toContainText("Resultado inválido");
  await expect(region("beam-plot").locator("svg.chart")).toHaveCount(0);
  await expect(region("beam-plot")).toContainText("erro");
  await source.fill("L := 600 cm");
  await source.press("Tab");
  await expect(region("beam-summary")).toContainText("54 kN·m");
  await source.fill("L := 8 m");
  await source.press("Tab");
  await page.getByRole("button", { name: "Desfazer", exact: true }).click();
  await expect(region("beam-summary")).toContainText("54 kN·m");
  await page.getByRole("button", { name: "Refazer", exact: true }).click();
  await expect(region("beam-summary")).toContainText("96 kN·m");
  const wait = page.waitForEvent("download");
  await page.getByRole("button", { name: "Salvar", exact: true }).click();
  const file = await wait;
  expect(file.suggestedFilename()).toMatch(/\.mathstruct$/);
  const bytes = await readFile((await file.path())!);
  const contents = JSON.parse(bytes.toString());
  expect(
    contents.pages[0].blocks.find((b: { id: string }) => b.id === "span").syntax
      .expression,
  ).toBeTruthy();
  await page.getByRole("button", { name: "Arquivo", exact: true }).click();
  await page.getByRole("button", { name: "Novo documento" }).click();
  await expect(page.locator(".editor-paper [data-region]")).toHaveCount(0);
  await page.getByLabel("Abrir documento MathStruct").setInputFiles({
    name: "viga.mathstruct",
    mimeType: "application/json",
    buffer: bytes,
  });
  await expect(region("beam-summary")).toContainText("96 kN·m");
  await page.reload();
  await expect(region("beam-summary")).toContainText("96 kN·m");
});

test("editor visual aplica LaTeX e a função mantém o valor após reabrir a região", async ({
  page,
}) => {
  await page.goto("/");
  const span = page.locator('.editor-paper [data-region="span"]');
  await span.dblclick();
  const mf = page.locator("math-field");
  await expect(mf).toBeVisible();
  await mf.evaluate((el) => {
    (el as HTMLElement & { value: string }).value =
      "L\\coloneq 8\\,\\mathrm{m}";
  });
  await page.getByRole("button", { name: "Aplicar", exact: true }).click();
  await expect(
    page.locator('.editor-paper [data-region="beam-summary"]'),
  ).toContainText("96 kN·m");
  await page
    .locator('.editor-paper [data-region="moment-function"]')
    .dblclick();
  await expect(mf).toBeVisible();
  await page.getByRole("button", { name: "Aplicar", exact: true }).click();
  await expect(
    page.locator('.editor-paper [data-region="beam-plot"] svg.chart'),
  ).toHaveAttribute("aria-label", /96 kN·m/);
});

test("vínculo entre páginas, impressão em A4 e importação inválida", async ({
  page,
}) => {
  const d = beam();
  const summary: Summary = {
    id: "cover-link",
    kind: "summary",
    x: 0,
    y: 20,
    w: 330,
    label: "Resultado na capa",
    target: "moment",
  };
  d.pages.unshift({ id: "cover", name: "Capa técnica", blocks: [summary] });
  await page.goto("/");
  const input = page.getByLabel("Abrir documento MathStruct");
  await input.setInputFiles({
    name: "capa.mathstruct",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(d)),
  });
  await expect(page.locator(".editor-paper h1")).toHaveText("Capa técnica");
  await expect(page.locator(".editor-paper .linked")).toContainText("54 kN·m");
  await page
    .locator(".editor-paper")
    .getByRole("button", { name: "Ir à equação de origem" })
    .click();
  await expect(
    page.locator('.editor-paper [data-region="moment"]'),
  ).toHaveClass(/selected/);
  await input.setInputFiles({
    name: "ruim.mathstruct",
    mimeType: "application/json",
    buffer: Buffer.from('{"version":99}'),
  });
  await expect(page.getByRole("status")).toContainText("incompatível");
  await expect(page.locator(".editor-paper h1")).toHaveText("Viga biapoiada");
  await page.evaluate(() => {
    window.print = () => document.body.setAttribute("data-printed", "yes");
  });
  await page.getByRole("button", { name: "Exportar PDF" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-printed", "yes");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".app-header")).toBeHidden();
  await expect(
    page.locator(".print-pages .b-equation math mfrac").first(),
  ).toBeVisible();
  await expect(
    page.locator('.print-pages [data-region="moment"] math').last(),
  ).toContainText("54");
  await expect(
    page
      .locator('.print-pages [data-region="span"] math mo')
      .filter({ hasText: ":=" }),
  ).toBeVisible();
  const pdf = await page.pdf({
    preferCSSPageSize: true,
    printBackground: true,
  });
  const content = pdf.toString("latin1");
  expect(content.match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
  expect(content).toMatch(
    /\/MediaBox\s*\[\s*0\s+0\s+59[45](?:\.\d+)?\s+84[12]/,
  );
});

test("adiciona texto, imagem e equação, move na grade e recupera pelo histórico", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Arquivo", exact: true }).click();
  await page.getByRole("button", { name: "Novo documento" }).click();
  await page
    .getByRole("button", { name: "Inserir texto", exact: true })
    .click();
  await page.getByLabel("Conteúdo").fill("Hipótese de projeto");
  const first = page.locator(".editor-paper .b-text");
  await expect(first).toHaveText("Hipótese de projeto");
  const handle = first.getByRole("button", { name: /Mover/ });
  const pos = (await handle.boundingBox())!;
  const before = await first.getAttribute("style");
  await page.mouse.move(pos.x + 5, pos.y + 8);
  await page.mouse.down();
  await page.mouse.move(pos.x + 58, pos.y + 58, { steps: 5 });
  await page.mouse.up();
  expect(await first.getAttribute("style")).not.toBe(before);
  await page.getByRole("button", { name: "Excluir região" }).click();
  await expect(first).toHaveCount(0);
  await page.getByRole("button", { name: "Desfazer", exact: true }).click();
  await expect(first).toHaveText("Hipótese de projeto");
  await page.getByLabel("Carregar imagem").setInputFiles({
    name: "pixel.png",
    mimeType: "image/png",
    buffer: Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl6tGQAAAAASUVORK5CYII=",
      "base64",
    ),
  });
  await expect(page.locator(".editor-paper .b-image img")).toBeVisible();
  await page
    .getByRole("button", { name: "Inserir equação", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Entrada linear", exact: true })
    .click();
  await page.getByLabel("Entrada linear", { exact: true }).fill("a := 5^2");
  await page.getByRole("button", { name: "Aplicar", exact: true }).click();
  await expect(page.locator(".inspector .result-card")).toContainText("25");
});

test("oscilador funciona offline com largura de celular", async ({
  page,
  context,
}) => {
  const outside: string[] = [];
  page.on("request", (req) => {
    if (
      /^https?:/.test(req.url()) &&
      !req.url().startsWith("http://127.0.0.1:1420")
    )
      outside.push(req.url());
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Alternar navegador" }).click();
  await page
    .getByRole("button", { name: "Oscilador amortecido", exact: true })
    .click();
  await expect(page.locator(".editor-paper h1")).toHaveText(
    "Oscilador amortecido",
  );
  await expect(page.locator(".status")).toContainText("Cálculos atualizados");
  await context.setOffline(true);
  await expect(page.locator(".editor-paper .chart")).toHaveAttribute(
    "aria-label",
    /mm/,
  );
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  expect(outside).toEqual([]);
});
