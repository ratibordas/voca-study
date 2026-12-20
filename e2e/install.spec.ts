import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
test("installed mode offline and daily calendar download", async ({
  page,
  context,
}) => {
  await page.goto("./");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.getByTitle("Настройки", { exact: true }).click();
  await page.getByText("Установка и офлайн").click();
  await expect(page.getByText("Готово к работе без сети")).toBeVisible();
  await page.getByText("Напоминание о занятии").click();
  await page.locator("input[type=time]").fill("00:00");
  await page.getByText("Напоминать в Voca").click();
  const event = page.waitForEvent("download");
  await page.getByText("В календарь · .ics").click();
  const file = await event;
  expect(file.suggestedFilename()).toBe("voca-daily.ics");
  expect(await readFile(await file.path(), "utf8")).toContain("BEGIN:VALARM");
  await page.keyboard.press("Escape");
  await expect(page.getByText("Время для занятия")).toBeVisible();
  await page.getByText("Пропустить сегодня").click();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText("Время для занятия")).toHaveCount(0);
  await expect(page.getByText("Моя программа")).toBeVisible();
  expect(
    await page.evaluate(async () =>
      (await fetch("./manifest.webmanifest")).json(),
    ),
  ).toMatchObject({ scope: "./", display: "standalone" });
});
