import { test, expect } from "@playwright/test";
test.use({
  hasTouch: true,
  isMobile: true,
  viewport: { width: 320, height: 740 },
  reducedMotion: "reduce",
});
test("mobile filters and navigation stay inside the viewport at 130%", async ({
  page,
}) => {
  await page.goto("./");
  await page.evaluate(() => {
    const k = "voca-study-v1",
      d = JSON.parse(localStorage.getItem(k)!);
    d.lang = "es";
    d.es.prefs.font = 130;
    d.es.prefs.still = true;
    d.es.prefs.extra = { nav: [0, 1, 2, 3, 6] };
    localStorage.setItem(k, JSON.stringify(d));
  });
  await page.reload();
  await page.evaluate(() => document.fonts.ready);
  const tab = (name: string) =>
    page.locator("nav").getByRole("button", { name, exact: true });
  for (const width of [320, 360, 390, 430, 768]) {
    await page.setViewportSize({ width, height: 760 });
    await tab("Библиотека").tap();
    await expect(page.getByLabel("Непройденные")).toBeVisible();
    await page.getByLabel("Непройденные").tap();
    await expect(page.getByLabel("Непройденные")).toHaveCSS("width", "18px");
    const check = async () =>
      expect(
        await page.evaluate(() => {
          const bad: string[] = [];
          for (const el of document.querySelectorAll(
            "nav button,.catalogTools label,.filters button,header .tools button",
          )) {
            const range = document.createRange();
            range.selectNodeContents(el);
            const r = range.getBoundingClientRect();
            if (
              r.left < -1 ||
              r.right > innerWidth + 1 ||
              (r.bottom > innerHeight + 1 && el.closest("nav")) ||
              el.scrollWidth > el.clientWidth + 2
            )
              bad.push(el.textContent ?? "?");
          }
          if (document.documentElement.scrollWidth > innerWidth)
            bad.push("document");
          return bad;
        }),
      ).toEqual([]);
    await check();
    await tab("Курсы").tap();
    await page.getByRole("button", { name: "Все курсы", exact: true }).tap();
    await page.getByLabel("Только Аргентина").tap();
    await expect(page.locator(".course")).toHaveCount(18);
    await check();
    await tab("Словарь").tap();
    await check();
    await tab("Тренировки").tap();
    await check();
  }
});
