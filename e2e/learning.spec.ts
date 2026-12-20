import { test, expect } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  await page.goto("./");
});
test("plan, fullscreen and library in both profiles", async ({ page }) => {
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Моя программа");
  await click("Чтение");
  await click("Сохранить план");
  await page.locator(".course").first().click();
  await page.getByTitle("На весь экран").click();
  await expect(page.locator("dialog.focused")).toBeVisible();
  for (let i = 0; i < 3; i++) {
    await click("Не знаю");
    await click("Дальше");
  }
  await click("Готово");
  await expect(page.getByText(/Сегодня · 1\/3/)).toBeVisible();
  await page.reload();
  await click("Моя программа");
  await expect(page.getByText(/Сегодня · 1\/3/)).toBeVisible();
  await click("Библиотека");
  await expect(page.locator(".course")).toHaveCount(20);
  await click("C1");
  await page.getByRole("searchbox").fill("hindsight");
  await expect(page.locator(".course")).toHaveCount(1);
  await page.locator(".course").click();
  await click("С диктантом");
  await expect(page.locator("dialog .passage")).toBeVisible();
  await click("×");
  await click("Завершить");
  await page.getByRole("combobox", { name: "Изучаемый язык" }).click();
  await page.getByRole("option", { name: "🇪🇸 Испанский" }).click();
  await click("Курсы");
  await click("Все курсы");
  await page.getByLabel("Только Аргентина").check();
  await expect(page.locator(".course")).toHaveCount(18);
  await click("C1");
  await expect(page.locator(".course")).toHaveCount(2);
});
test("fixed sections, replace navigation and edit card fields", async ({
  page,
}) => {
  await page.evaluate(() => {
    const k = "voca-study-v1",
      d = JSON.parse(localStorage.getItem(k)!);
    d.en.prefs.hidden = ["daily", "sets"];
    d.en.prefs.order = ["quick", "sets", "daily"];
    localStorage.setItem(k, JSON.stringify(d));
  });
  await page.reload();
  await expect(page.locator(".block")).toHaveCount(3);
  await expect(page.locator(".block").first()).toContainText("Ежедневный микс");
  await expect(page.locator(".grip")).toHaveCount(0);
  await page.getByTitle("Настройки", { exact: true }).click();
  await page.getByText("Панель навигации").click();
  await page.getByRole("combobox", { name: "Раздел 3" }).click();
  await page.getByRole("option", { name: "Библиотека" }).click();
  await page.getByLabel("Тема системы").check();
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.reload();
  await expect(page.locator("nav")).toContainText("Библиотека");
  await page.getByRole("button", { name: "Словарь", exact: true }).click();
  await page.locator(".term").first().click();
  await expect(page.getByLabel("Транскрипция")).not.toHaveValue("");
  await page.getByLabel("Перевод примера").fill("Ехать два часа.");
  await page.getByRole("button", { name: "Сохранить", exact: true }).click();
  await page.locator(".term").first().click();
  await expect(page.getByLabel("Перевод примера")).toHaveValue(
    "Ехать два часа.",
  );
});
test("home widgets resume the plan and open the next unread story", async ({
  page,
}) => {
  await page.evaluate(() => {
    const k = "voca-study-v1",
      d = JSON.parse(localStorage.getItem(k)!);
    d.en.extra = {
      program: {
        level: "A1",
        minutes: 5,
        focus: "reading",
        start: 10,
        history: {},
      },
    };
    d.en.lessons = ["story-0"];
    d.en.prefs.font = 130;
    d.en.prefs.still = true;
    localStorage.setItem(k, JSON.stringify(d));
  });
  await page.reload();
  const plan = page.locator(".planWidget"),
    library = page.locator(".readingWidget");
  await expect(plan).toContainText("Сегодня 0/2");
  await expect(library).toContainText("Пройдено 1/20");
  const size = async (width: number) => {
    await page.setViewportSize({ width, height: 780 });
    const a = await plan.boundingBox(),
      b = await library.boundingBox();
    expect(a).toBeTruthy();
    expect(b).toBeTruthy();
    if (width <= 430) expect(a!.y + a!.height).toBeLessThan(b!.y);
    else expect(a!.x + a!.width).toBeLessThan(b!.x);
    expect(b!.x + b!.width).toBeLessThanOrEqual(width);
  };
  for (const width of [1280, 768, 390, 320]) await size(width);
  await library.getByText("A late breakfast").click();
  await expect(page.getByRole("dialog")).toContainText("Sam is still in bed");
  await page.keyboard.press("Escape");
  await page.locator("nav button").first().click();
  await plan.locator(".widgetAction").click();
  for (let i = 0; i < 3; i++) {
    await page.getByRole("button", { name: "Не знаю", exact: true }).click();
    await page.getByRole("button", { name: "Дальше", exact: true }).click();
  }
  await page.getByRole("button", { name: "Готово", exact: true }).click();
  await expect(plan).toContainText("Сегодня 1/2");
  await page.reload();
  await expect(plan).toContainText("Сегодня 1/2");
  await expect(library).toContainText("Пройдено 1/20");
});
