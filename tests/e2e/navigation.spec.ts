import { expect, test, type Locator, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import {
  blank,
  createBlock,
  type Point,
  type Worksheet,
} from "../../src/core/model";

const canvas = (page: Page) =>
  page.getByRole("region", { name: "Área de cálculo livre" });
const zoom = (page: Page) => page.getByRole("meter", { name: "Zoom atual" });
const region = (page: Page, id: string) =>
  canvas(page).locator('[data-region="' + id + '"]');

function memory(x = 3500, y = 2400) {
  const doc = blank();
  doc.blocks = [
    {
      ...createBlock("equation", 52, 60),
      id: "carga",
      kind: "equation",
      label: "Carga",
      source: "q := 6",
      precision: 4,
      substitution: false,
      unit: "",
    },
    {
      ...createBlock("equation", x, y),
      id: "dobro",
      kind: "equation",
      label: "Dobro",
      source: "2*q",
      precision: 4,
      substitution: false,
      unit: "",
    },
  ];
  return doc;
}
async function open(page: Page, doc: Worksheet) {
  await page.goto("/");
  await page.getByLabel("Abrir documento MathStruct").setInputFiles({
    name: "memoria.mathstruct",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(doc)),
  });
  await expect(page.locator(".outline-list button")).toHaveCount(
    doc.blocks.length,
  );
}
async function save(page: Page) {
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Salvar", exact: true }).click();
  return readFile((await (await download).path())!, "utf8");
}
async function point(el: Locator, fx = 0.5, fy = 0.5): Promise<Point> {
  const r = (await el.boundingBox())!;
  return { x: r.x + r.width * fx, y: r.y + r.height * fy };
}
async function near(el: Locator, target: Point, fx = 0.5, fy = 0.5) {
  await expect
    .poll(async () => {
      const p = await point(el, fx, fy);
      return Math.max(Math.abs(p.x - target.x), Math.abs(p.y - target.y));
    })
    .toBeLessThanOrEqual(1.5);
}

test("a roda mantém o símbolo sob o ponteiro e a digitação usa as coordenadas ampliadas", async ({
  page,
}) => {
  const doc = memory();
  await open(page, doc);
  await page
    .locator(".outline-list")
    .getByRole("button", { name: "Dobro" })
    .click();
  const equation = region(page, "dobro"),
    symbol = equation.locator(".formula-line math-span").first();
  await expect(symbol).toBeInViewport();
  await page.evaluate(() => document.fonts.ready);
  const anchor = await point(symbol, 0.3);
  await page.mouse.move(anchor.x, anchor.y);
  await page.keyboard.down("Control");
  for (const level of [
    110, 120, 130, 120, 110, 100, 90, 80, 70, 80, 90, 100, 110,
  ]) {
    const previous = Number((await zoom(page).innerText()).replace("%", ""));
    await page.mouse.wheel(0, level > previous ? -100 : 100);
    await expect(zoom(page)).toHaveText(level + "%");
    await near(symbol, anchor, 0.3);
  }
  await page.keyboard.up("Control");
  const topLeft = await point(equation, 0, 0);
  const click = {
    x: Math.round(topLeft.x + 110),
    y: Math.round(topLeft.y + 132),
  };
  await page.mouse.click(click.x, click.y);
  await page.keyboard.type("7");
  await page.getByRole("button", { name: "Aplicar", exact: true }).click();
  const saved: Worksheet = JSON.parse(await save(page));
  const added = saved.blocks.at(-1)!;
  expect(added).toMatchObject({ kind: "equation", source: "7" });
  expect(added.x).toBeCloseTo(doc.blocks[1].x + (click.x - topLeft.x) / 1.1, 1);
  expect(added.y).toBeCloseTo(doc.blocks[1].y + (click.y - topLeft.y) / 1.1, 1);
});

test("enquadra duas regiões e volta à selecionada por mouse e teclado, preservando a memória e o histórico", async ({
  page,
}) => {
  const doc = memory();
  await open(page, doc);
  const select = page
    .locator(".outline-list")
    .getByRole("button", { name: "Dobro" });
  await select.focus();
  await page.keyboard.press("Enter");
  const selected = region(page, "dobro"),
    other = region(page, "carga");
  await expect(selected).toBeInViewport();
  await page.getByLabel("Descrição", { exact: true }).fill("Valor duplicado");
  await selected.focus();
  const focus = await point(selected);
  for (const level of [110, 120, 130]) {
    await page.keyboard.press("Control+=");
    await expect(zoom(page)).toHaveText(level + "%");
    await near(selected, focus);
  }
  const original = await save(page);
  const fit = page.getByRole("button", { name: "Enquadrar conteúdo" });
  const back = page.getByRole("button", { name: "Voltar à seleção" });
  for (const keyboard of [false, true]) {
    if (keyboard) {
      // With a selection, arrows now move regions (MS-35). Clear it to pan.
      await page.keyboard.press("Escape");
      await canvas(page).focus();
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("ArrowDown");
      await page
        .locator(".outline-list")
        .getByRole("button", { name: "Valor duplicado", exact: true })
        .focus();
      await page.keyboard.press("Enter");
      await page.keyboard.press("Alt+1");
    } else await fit.click();
    await expect(other).toBeInViewport({ ratio: 1 });
    await expect(selected).toBeInViewport({ ratio: 1 });
    expect(Number(await zoom(page).getAttribute("aria-valuenow"))).toBeLessThan(
      60,
    );
    if (keyboard) await page.keyboard.press("Alt+2");
    else await back.click();
    await expect(zoom(page)).toHaveText("130%");
    await expect(selected).toBeFocused();
    const center = await canvas(page).evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + el.clientWidth / 2, y: r.top + el.clientHeight / 2 };
    });
    await near(selected, center);
    await expect(selected.locator(".formula-line")).toHaveAttribute(
      "aria-label",
      / = 12$/,
    );
  }
  await page.keyboard.press("Control+0");
  await expect(zoom(page)).toHaveText("100%");
  expect(await save(page)).toBe(original);
  await page.getByRole("button", { name: "Desfazer", exact: true }).click();
  await expect(page.getByLabel("Descrição", { exact: true })).toHaveValue(
    "Dobro",
  );
  await expect(
    page.getByRole("button", { name: "Desfazer", exact: true }),
  ).toBeDisabled();
});

test("a mão e o botão central percorrem os dois eixos sem mover regiões nem iniciar edição", async ({
  page,
}) => {
  const doc = memory(620, 360);
  doc.blocks.push({
    ...createBlock("text", 100, 160),
    kind: "text",
    id: "nota",
    style: "body",
    text: "Texto selecionável na memória",
  });
  await open(page, doc);
  await region(page, "nota").click();
  const original = await save(page);
  const active = region(page, "dobro"),
    first = await point(active);
  const hand = page.getByRole("button", { name: "Ferramenta de mão" });
  const start = await point(active, 0.25);
  await hand.click();
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x - 105, start.y - 73, { steps: 5 });
  await page.mouse.up();
  await near(active, { x: first.x - 105, y: first.y - 73 });
  await expect(region(page, "nota")).toHaveClass(/selected/);
  await expect(canvas(page).locator(".insertion")).toHaveCount(0);
  await hand.click();
  const now = await point(active);
  await page.mouse.move(now.x, now.y);
  await page.mouse.down({ button: "middle" });
  await page.mouse.move(now.x + 52, now.y + 44, { steps: 4 });
  await page.mouse.up({ button: "middle" });
  await near(active, { x: first.x - 53, y: first.y - 29 });
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const note = region(page, "nota").locator(".note"),
    textStart = await point(note, 0, 0.5);
  await page.mouse.move(textStart.x + 1, textStart.y);
  await page.mouse.down();
  await page.mouse.move(textStart.x + 92, textStart.y, { steps: 8 });
  await page.mouse.up();
  expect(
    await page.evaluate(() => window.getSelection()?.toString()),
  ).toContain("Texto");
  expect(await save(page)).toBe(original);
  await expect(
    page.getByRole("button", { name: "Desfazer", exact: true }),
  ).toBeDisabled();
});

test("o enquadramento alcança distâncias maiores que o limite CSS e a volta recupera tamanho legível", async ({
  page,
}) => {
  await open(page, memory(86_400_000.25, 47_200_000.75));
  await page
    .locator(".outline-list")
    .getByRole("button", { name: "Dobro" })
    .click();
  const selected = region(page, "dobro");
  await expect(selected).toBeInViewport();
  await page.keyboard.press("Alt+1");
  const other = region(page, "carga");
  await expect(other).toBeInViewport({ ratio: 1 });
  await expect(selected).toBeInViewport({ ratio: 1 });
  expect((await point(selected)).x - (await point(other)).x).toBeGreaterThan(
    400,
  );
  await expect(zoom(page)).toHaveText("< 0,01%");
  await page.keyboard.press("Alt+2");
  await expect(selected.locator(".formula-line")).toBeInViewport();
  await expect(zoom(page)).toHaveText("100%");
  await expect(selected).toBeFocused();
});

test.describe("navegação por toque", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 720 } });
  test("a mão percorre a folha vazia e o enquadramento recupera a origem", async ({
    page,
  }) => {
    await open(page, blank());
    const stage = canvas(page);
    await expect(
      page.getByRole("button", { name: "Voltar à seleção" }),
    ).toBeDisabled();
    const hand = page.getByRole("button", { name: "Ferramenta de mão" });
    await hand.tap();
    const cdp = await page.context().newCDPSession(page);
    const start = await point(stage, 0.7, 0.7);
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [start],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: start.x - 110, y: start.y - 98 }],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect
      .poll(() => stage.evaluate((el) => el.scrollLeft))
      .toBeGreaterThan(90);
    expect(await stage.evaluate((el) => el.scrollTop)).toBeGreaterThan(80);
    await expect(stage.locator(".insertion")).toHaveCount(0);
    await page.getByRole("button", { name: "Aumentar zoom" }).tap();
    await page.getByRole("button", { name: "Enquadrar conteúdo" }).tap();
    await expect(zoom(page)).toHaveText("100%");
    expect(await stage.evaluate((el) => [el.scrollLeft, el.scrollTop])).toEqual(
      [0, 0],
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(390);
    await hand.tap();
    const insertion = await point(stage, 0.25, 0.25);
    await page.touchscreen.tap(insertion.x, insertion.y);
    await expect(stage.locator(".insertion")).toBeInViewport();
    await cdp.detach();
  });
});
