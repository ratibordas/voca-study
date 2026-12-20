import { test, expect } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  await page.goto("./");
});
test("download, delete, restore, train and isolate languages", async ({
  page,
}) => {
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Словарь");
  await click("Добавить слово");
  await page.getByPlaceholder("Слово или фраза").fill("raincoat");
  await click("дождевик");
  await click("плащ");
  await click("+ Перевод");
  await page.getByLabel("RU 3").fill("непромокаемый плащ");
  await click("Сохранить");
  const out = page.waitForEvent("download");
  await click("Скачать JSON");
  const file = await (await out).path();
  const search = page.getByRole("searchbox");
  await search.fill("raincoat");
  page.once("dialog", (d) => d.accept());
  await page.getByTitle("Удалить слово").click();
  await expect(page.locator(".entry")).toHaveCount(0);
  page.once("dialog", (d) => d.accept());
  await page.locator("input[type=file]").setInputFiles(file);
  await click("Словарь");
  await search.fill("дождевик");
  await expect(page.locator(".entry")).toContainText("непромокаемый плащ");
  await click("Тренировать · 1");
  await page.locator("dialog .tile").first().click();
  await click("Показать перевод");
  await click("Помню");
  await click("Дальше");
  await click("Готово");
  await expect(page.locator(".entry")).toContainText("В процессе");
  await page.getByLabel("Изучаемый язык").selectOption("es");
  await search.fill("raincoat");
  await expect(page.locator(".entry")).toHaveCount(0);
});
test("bulk deletion excludes entries hidden after training", async ({
  page,
}) => {
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Словарь");
  await page.getByLabel("Набор", { exact: true }).selectOption("pack-0");
  await page.locator(".filters select").last().selectOption("new");
  await page.getByText("Выбрать все", { exact: false }).click();
  await click("Тренировать · 24");
  await page.locator("dialog .tile").first().click();
  await click("Показать перевод");
  await click("Помню");
  await click("Дальше");
  page.once("dialog", (d) => d.accept());
  await click("×");
  await expect(page.locator(".entry")).toHaveCount(23);
  page.once("dialog", (d) => d.accept());
  await click("Удалить");
  await page.locator(".filters select").last().selectOption("");
  await expect(page.locator(".entry")).toHaveCount(1);
});
test("offline reload and Spanish suggestions", async ({ page, context }) => {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  await page.getByLabel("Изучаемый язык").selectOption("es");
  await page.getByRole("button", { name: "Словарь" }).click();
  await page.getByRole("button", { name: "Добавить слово" }).click();
  await page.getByPlaceholder("Слово или фраза").fill("mariposa");
  await expect(page.getByRole("button", { name: "бабочка" })).toBeVisible();
});
test("personal layout, language and start page survive reload", async ({
  page,
}) => {
  await page.getByTitle("Настройки", { exact: true }).click();
  await page.getByLabel("Размер текста").selectOption("130");
  await page.getByLabel("Открывать при запуске").selectOption("1");
  await page.getByText("Главная и быстрый старт").click();
  await page.getByTitle("Ниже", { exact: true }).first().click();
  await page.getByLabel("Микс и цель").uncheck();
  await page.getByLabel("Язык интерфейса").selectOption("1");
  await page.keyboard.press("Escape");
  await page.reload();
  await expect(page.getByRole("searchbox")).toBeVisible();
  await page.getByRole("button", { name: "Home", exact: true }).click();
  await expect(page.locator("html")).toHaveCSS("font-size", "19.5px");
  await expect(page.locator(".hero")).toHaveCount(0);
  await expect(page.locator(".block").first()).toContainText("Quick start");
});
