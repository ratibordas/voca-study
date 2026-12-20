import { expect, test, devices } from "@playwright/test";
for (const name of ["iPhone 14", "iPad Pro 11"]) {
  test(
    name + " · switch profiles, add a regional set, train and rotate",
    async ({ browser, baseURL }) => {
      const context = await browser.newContext({ ...devices[name], baseURL });
      try {
        const page = await context.newPage();
        const button = (name: string) =>
          page.getByRole("button", { name, exact: true });
        const check = async () => {
          await page.waitForTimeout(300);
          const overflows = await page.evaluate(() =>
            [
              document.documentElement,
              ...document.querySelectorAll("dialog[open]"),
            ].map((el) => el.scrollWidth - el.clientWidth),
          );
          expect(Math.max(...overflows)).toBeLessThanOrEqual(1);
        };
        await page.goto("./");
        await page.getByRole("combobox", { name: "Изучаемый язык" }).tap();
        await page.getByRole("option", { name: "🇪🇸 Испанский" }).tap();
        await button("Курсы").tap();
        await button("🇦🇷 Аргентина").tap();
        await check();
        await page
          .locator(".course")
          .filter({ hasText: "Una ronda de mate" })
          .tap();
        await button("Добавить набор · 6").tap();
        await check();
        await button("Тренировать набор · 6").tap();
        await page.locator("dialog .answers button").first().tap();
        await button("Дальше").tap();
        await page.setViewportSize(devices[name + " landscape"].viewport);
        await check();
        await page.locator("dialog .answers button").first().tap();
        await expect(page.getByRole("status")).toBeVisible();
        await page.getByRole("button", { name: "×", exact: true }).tap();
        await button("Завершить").tap();
        await page.reload();
        await button("Словарь").tap();
        await page.getByRole("searchbox").fill("bombilla");
        await expect(page.locator(".entry")).toContainText("трубочка для мате");
        await check();
      } finally {
        await context.close();
      }
    },
  );
}
