import { test, expect, type Page } from "@playwright/test";
async function pick(page: Page, name: string, label: string) {
  await page.getByRole("combobox", { name, exact: true }).click();
  await page.getByRole("option", { name: label, exact: true }).click();
}
async function confirmDialog(page: Page, name: string) {
  await page
    .getByRole("dialog", { name: "Подтверждение" })
    .getByRole("button", { name, exact: true })
    .click();
}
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
  await page.getByTitle("Удалить слово").click();
  await confirmDialog(page, "Удалить");
  await expect(page.locator(".entry")).toHaveCount(0);
  await page.locator("input[type=file]").setInputFiles(file);
  await confirmDialog(page, "Восстановить");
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
  await pick(page, "Изучаемый язык", "🇪🇸 Испанский");
  await click("Словарь");
  await search.fill("raincoat");
  await expect(page.locator(".entry")).toHaveCount(0);
});
test("bulk deletion excludes entries hidden after training", async ({
  page,
}) => {
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Словарь");
  await pick(page, "Набор", "Путешествия");
  await pick(page, "Статус", "Новые");
  await page.getByText("Выбрать все", { exact: false }).click();
  await click("Тренировать · 24");
  await page.locator("dialog .tile").first().click();
  await click("Показать перевод");
  await click("Помню");
  await click("Дальше");
  await click("×");
  await confirmDialog(page, "Завершить");
  await expect(page.locator(".entry")).toHaveCount(23);
  await click("Удалить");
  await confirmDialog(page, "Удалить");
  await pick(page, "Статус", "Все статусы");
  await expect(page.locator(".entry")).toHaveCount(1);
});
test("offline reload and Spanish suggestions", async ({ page, context }) => {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  await pick(page, "Изучаемый язык", "🇪🇸 Испанский");
  await page.getByRole("button", { name: "Словарь" }).click();
  await page.getByRole("button", { name: "Добавить слово" }).click();
  await page.getByPlaceholder("Слово или фраза").fill("mariposa");
  await expect(page.getByRole("button", { name: "бабочка" })).toBeVisible();
});
test("personal layout, language and start page survive reload", async ({
  page,
}) => {
  await page.getByTitle("Настройки", { exact: true }).click();
  await pick(page, "Размер текста", "130%");
  await pick(page, "Открывать при запуске", "Словарь");
  await page.getByText(/Упражнения быстрого старта/).click();
  await page.getByRole("checkbox", { name: "Карточки", exact: true }).uncheck();
  await pick(page, "Язык интерфейса", "English");
  await page.keyboard.press("Escape");
  await page.reload();
  await expect(page.getByRole("searchbox")).toBeVisible();
  await page.getByRole("button", { name: "Home", exact: true }).click();
  await expect(page.locator("html")).toHaveCSS("font-size", "19.5px");
  await expect(page.locator(".hero")).toBeVisible();
  await expect(page.locator(".block").first()).toContainText("Daily mix");
  await expect(page.locator(".tile")).toHaveCount(3);
});
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const dialog = (page: Page) => page.locator("dialog[open]").last();
const read = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem("voca-study-v1")!));
test("word builder keyboard, backspace, confirmation and shortcut", async ({
  page,
}) => {
  await button(page, "Словарь").click();
  await page.getByRole("searchbox").fill("airport");
  await button(page, "Тренировать · 1").click();
  await dialog(page)
    .locator(".tile")
    .filter({ hasText: "Собери слово" })
    .click();
  const field = dialog(page).getByRole("textbox");
  await page.keyboard.type("airpX");
  await page.keyboard.press("Backspace");
  await expect(field).toHaveValue("airp");
  await page.keyboard.press("Escape");
  await confirmDialog(page, "Отмена");
  await page.keyboard.type("ort");
  await expect(field).toHaveValue("airport");
  await expect(page.locator(".picked button")).toHaveCount(7);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toContainText("Верно!");
  await page.keyboard.press("Enter");
  await expect(button(page, "Готово")).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(dialog(page)).toHaveCount(0);
});
test("profile isolation, backup reminder and pointer vs keyboard focus", async ({
  page,
}) => {
  await button(page, "Настройки").click();
  await pick(page, "Напоминать о копии", "Каждый день");
  await pick(page, "Цель на день", "100 XP");
  await pick(page, "Размер текста", "130%");
  await page.keyboard.press("Escape");
  await expect(button(page, "Настройки")).toHaveCSS("outline-style", "none");
  // Safari can restrict Tab to text inputs, so start on a screen with an input.
  await button(page, "Словарь").click();
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveCSS("outline-style", "solid");
  await pick(page, "Изучаемый язык", "🇪🇸 Испанский");
  await expect(page.locator("html")).toHaveCSS("font-size", "15px");
  const state = await read(page);
  expect(state.es.goal).toBe(50);
  expect(state.en.goal).toBe(100);
  expect(state.es.reminder).toBe(7);
  await page.evaluate(() => {
    const k = "voca-study-v1",
      d = JSON.parse(localStorage.getItem(k)!);
    d.since = Date.now() - 2 * 86400000;
    localStorage.setItem(k, JSON.stringify(d));
  });
  await page.reload();
  await expect(page.locator(".backupNotice")).toHaveCount(0);
  await pick(page, "Изучаемый язык", "🇬🇧 Английский");
  await expect(page.locator(".backupNotice")).toBeVisible();
  const download = page.waitForEvent("download");
  await page.locator(".backupNotice button.primary").click();
  await download;
  await page.reload();
  await expect(page.locator(".backupNotice")).toHaveCount(0);
  expect((await read(page)).lastExport).toBeGreaterThan(0);
});
test("placement and final use delayed feedback and persist distinct reports", async ({
  page,
}) => {
  await button(page, "Курсы").click();
  await button(page, "Оценить уровень").click();
  for (const size of [30, 20]) {
    if (size === 20) {
      await button(page, "B2").click();
      await button(page, "Пройти тест · B2").click();
    }
    await button(page, "Начать тест").click();
    for (let i = 0; i < size; i++) {
      await expect(dialog(page).locator("progress").first()).toHaveAttribute(
        "value",
        String(i),
      );
      if (await dialog(page).getByRole("textbox").count())
        await button(page, "Не знаю").click();
      else await page.keyboard.press("1");
    }
    await expect(dialog(page).locator(".report")).toBeVisible();
    await button(page, "Готово").click();
  }
  await page.reload();
  await button(page, "Прогресс").click();
  await page.getByText("Результаты тестов", { exact: false }).click();
  await expect(page.locator(".report")).toHaveCount(2);
  expect(
    (await read(page)).en.reports.map((r: { exam: string }) => r.exam),
  ).toEqual(["B2", "placement"]);
});
test("Argentina draft, desktop selection and nested practice return to reading", async ({
  page,
}) => {
  await pick(page, "Изучаемый язык", "🇪🇸 Испанский");
  await button(page, "Курсы").click();
  await button(page, "🇦🇷 Аргентина").click();
  await page
    .locator(".course")
    .filter({ hasText: "Una ronda de mate" })
    .click();
  await page.getByText("Скажи или напиши своими словами").click();
  await page.getByLabel("Черновик").fill("¿Tomamos un mate?");
  await dialog(page).locator(".passage").scrollIntoViewIfNeeded();
  const point = await page.locator(".passage").evaluate((el) => {
    const node = el.firstChild!,
      r = new Range(),
      idx = node.textContent!.indexOf("yerba");
    r.setStart(node, idx);
    r.setEnd(node, idx + 5);
    const rect = r.getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  });
  await page.mouse.dblclick(point.x, point.y);
  await expect(page.locator(".clipMenu")).toContainText("yerba");
  await button(page, "В словарь").click();
  await expect(page.getByPlaceholder("Слово или фраза")).toHaveValue("yerba");
  await page.getByLabel("RU 1").fill("трава для мате");
  await button(page, "Сохранить и тренировать").click();
  await page.keyboard.press("Space");
  await page.keyboard.press("2");
  await expect(page.getByRole("status")).toContainText("Верно!");
  await page.keyboard.press("Enter");
  await button(page, "Готово").click();
  await button(page, "Добавить набор · 6").click();
  await expect(button(page, "Тренировать набор · 6")).toBeVisible();
  await button(page, "К заданиям").click();
  await page.keyboard.press("1");
  await expect(page.getByRole("status")).toBeVisible();
  await page.reload();
  const state = await read(page);
  expect(state.es.drafts["ar-mate"]).toContain("Tomamos");
  expect(
    state.es.words.filter((w: { sets: string[] }) =>
      w.sets.includes("ar-mate"),
    ),
  ).toHaveLength(6);
});
test.describe("touch", () => {
  test.use({
    hasTouch: true,
    viewport: { width: 375, height: 760 },
    isMobile: true,
  });
  test("large type, dialog picker, touch menu and tablet reflow", async ({
    page,
  }) => {
    await button(page, "Настройки").tap();
    await pick(page, "Размер текста", "130%");
    await page.getByRole("combobox", { name: "Цель на день" }).tap();
    await expect(page.locator(".menu")).toBeVisible();
    const box = (await page.locator(".menu").boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(375);
    await page.getByRole("option", { name: "25 XP", exact: true }).tap();
    await page.keyboard.press("Escape");
    await button(page, "Курсы").tap();
    await button(page, "Ситуации").tap();
    await page.locator(".course").first().tap();
    await page.locator(".passage").scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    const point = await page.locator(".passage").evaluate((el) => {
      const node = el.firstChild!,
        r = new Range(),
        i = node.textContent!.indexOf("blue");
      r.setStart(node, i);
      r.setEnd(node, i + 4);
      const box = r.getBoundingClientRect();
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    });
    if (test.info().project.name === "edge") {
      const client = await page.context().newCDPSession(page);
      await client.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [point],
      });
      await page.waitForTimeout(800);
      await client.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    } else {
      // WebKit has no DevTools touch dispatch. Select a range and exercise the actual touch action.
      await page.locator(".passage").evaluate((el) => {
        const node = el.firstChild!,
          i = node.textContent!.indexOf("blue"),
          selection = window.getSelection()!;
        selection.setBaseAndExtent(node, i, node, i + 4);
      });
    }
    await expect(page.locator(".clipMenu")).toContainText("синий");
    await page.locator(".clipMenu .primary").tap();
    await expect(page.getByPlaceholder("Слово или фраза")).toBeVisible();
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    for (const width of [360, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      for (const name of [
        "Курсы",
        "Тренировки",
        "Словарь",
        "Прогресс",
        "Главная",
      ]) {
        await button(page, name).tap();
        await page.waitForTimeout(260);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          ),
          width + " " + name,
        ).toBeLessThanOrEqual(1);
      }
    }
  });
});
test("v1 is persisted immediately and unsafe concurrent writes are rejected", async ({
  page,
}) => {
  await page.evaluate(() => {
    const k = "voca-study-v1";
    const d = JSON.parse(localStorage.getItem(k)!);
    localStorage.setItem(
      k,
      JSON.stringify({
        version: 1,
        lang: "es",
        en: d.en,
        es: d.es,
        goal: 100,
        english: false,
        light: false,
      }),
    );
  });
  await page.reload();
  const migrated = await read(page);
  expect(migrated.version).toBe(2);
  expect(migrated.en.goal).toBe(100);
  await page.reload();
  expect((await read(page)).since).toBe(migrated.since);
  await page.evaluate(() => {
    const k = "voca-study-v1",
      d = JSON.parse(localStorage.getItem(k)!);
    d.es.goal = 200;
    localStorage.setItem(k, JSON.stringify(d));
  });
  await button(page, "Сменить тему").click();
  await expect(dialog(page)).toContainText("другой вкладке");
  expect((await read(page)).es.goal).toBe(200);
});
test("sprint pauses during nested edit and retains the updated word on timeout", async ({
  page,
}) => {
  await button(page, "Словарь").click();
  await page.getByRole("searchbox").fill("airport");
  await button(page, "Тренировать · 1").click();
  await dialog(page).locator(".tile").filter({ hasText: "Спринт" }).click();
  await page.locator(".quiz h1").evaluate((el) => {
    const r = new Range();
    r.selectNodeContents(el);
    getSelection()!.removeAllRanges();
    getSelection()!.addRange(r);
  });
  await button(page, "Карточка").click();
  await page.getByLabel("RU 1").fill("терминал аэропорта");
  await page.waitForTimeout(5200);
  await expect(page.locator(".countdown")).toHaveCount(1);
  await button(page, "Сохранить").click();
  await expect(page.getByRole("status")).toContainText("терминал аэропорта", {
    timeout: 6500,
  });
  expect(
    (await read(page)).en.words.find(
      (w: { term: string }) => w.term === "airport",
    ).ru[0],
  ).toBe("терминал аэропорта");
});
test("regional speech preference and bilingual level controls stay in the profile", async ({
  page,
}) => {
  await pick(page, "Изучаемый язык", "🇪🇸 Испанский");
  await button(page, "Настройки").click();
  await pick(page, "Произношение", "Español · Argentina");
  await pick(page, "Язык интерфейса", "English");
  await page.getByRole("combobox", { name: "Text size", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toBeVisible();
  await expect(page.locator(".menu")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await button(page, "Courses").click();
  await button(page, "🇦🇷 Argentina").click();
  await button(page, "C1").click();
  await expect(page.locator(".course")).toHaveCount(2);
  expect((await read(page)).es.prefs.voice).toBe("es-AR");
  await pick(page, "Study language", "🇬🇧 English");
  await expect(button(page, "Главная")).toBeVisible();
});
test("type a full lesson, use sentence builder with keyboard, and keep the grade", async ({
  page,
}) => {
  await button(page, "Курсы").click();
  const unit = page
    .locator(".course")
    .filter({ has: page.getByRole("heading", { name: "To be", exact: true }) });
  await unit.click();
  await button(page, "Вписать ответ").click();
  const answers: Record<string, string> = {
    I: "am",
    You: "are",
    My: "are",
    It: "is",
  };
  for (let i = 0; i < 4; i++) {
    const prompt = await page.locator(".quiz h1").innerText();
    await page.keyboard.type(answers[prompt.split(" ")[0]]);
    await page.keyboard.press("Enter");
    await expect(page.getByRole("status")).toContainText("Верно!");
    await page.keyboard.press("Enter");
  }
  await button(page, "Готово").click();
  await expect(unit).toContainText("4/4");
  await unit.click();
  await button(page, "Собрать фразы").click();
  const tokens = await page.locator(".bank button").allTextContents();
  const phrase = [
    "I am at home",
    "You are right",
    "My shoes are blue",
    "It is cold",
  ].find((x) =>
    x
      .split(" ")
      .every((word) => tokens.some((v) => v.replace(".", "") === word)),
  )!;
  await page.keyboard.type(phrase);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toContainText("Верно!");
  await page.reload();
  expect((await read(page)).en.lessons).toContain("lesson-0");
});
