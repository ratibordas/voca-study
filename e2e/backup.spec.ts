import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import pkg from "../package.json" with {type:"json"};const {version}=pkg;
const key = "voca-study-v1";
for (const source of [undefined, "1.0.0", "1.99.0"])
  test(
    "convert " + source + ", cancel, export and restore",
    async ({ page }) => {
      await page.goto("./");
      const read = () => page.evaluate((k) => localStorage.getItem(k)!, key);
      const original = await read(),
        data = JSON.parse(original);
      data.appVersion = source;
      data.es.words[0].ru = ["дальний путь"];
      data.en.words[0].star = true;
      data.en.extra = { future: ["reading"] };
      const load = () =>
        page
          .locator("input[type=file]")
          .setInputFiles({
            name: "profile.json",
            mimeType: "application/json",
            buffer: Buffer.from(JSON.stringify(data)),
          });
      const click = (name: string) =>
        page.getByRole("button", { name, exact: true }).click();
      await click("Словарь");
      await load();
      await expect(page.getByRole("dialog")).toContainText(
        source === "1.99.0" ? "более новой" : "Обновим",
      );
      await click("Отмена");
      expect(await read()).toEqual(original);
      await load();
      const file = page.waitForEvent("download");
      await click("Скачать исправленную копию");
      const converted = JSON.parse(
        await readFile(await (await file).path(), "utf8"),
      );
      expect(converted.appVersion).toEqual(version);
      expect(converted.es.words[0].ru).toEqual(["дальний путь"]);
      expect(await read()).toEqual(original);
      await Promise.all([
        page.waitForEvent("load"),
        click("Преобразовать и восстановить"),
      ]);
      expect(JSON.parse(await read())).toEqual(converted);
    },
  );
test("future local data and bad files are recoverable without overwriting", async ({
  page,
}) => {
  await page.goto("./");
  const newer = await page.evaluate((k) => {
    const raw = JSON.stringify({
      ...JSON.parse(localStorage.getItem(k)!),
      appVersion: "2.1.0",
    });
    localStorage.setItem(k, raw);
    return raw;
  }, key);
  await page.reload();
  await expect(page.getByText("Скачать исходные данные")).toBeVisible();
  await page
    .locator("input[type=file]")
    .setInputFiles({
      name: "broken.json",
      mimeType: "application/json",
      buffer: Buffer.from('{"version":5}'),
    });
  await expect(page.getByRole("dialog")).toContainText("неподдерживаемый");
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toEqual(
    newer,
  );
});
