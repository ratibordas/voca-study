import { chromium, webkit, devices } from "@playwright/test";
import assert from "node:assert/strict";
const url = "http://127.0.0.1:5282/src/lab.html";
for (const engine of ["Edge", "WebKit"]) {
  const browser = await (engine === "Edge"
    ? chromium.launch({ channel: "msedge" })
    : webkit.launch());
  try {
    const ctx = await browser.newContext();
    const p = await ctx.newPage();
    p.setDefaultTimeout(5000);
    const endpoints = [],
      errors = [];
    let failure = false;
    p.on("pageerror", (e) => errors.push(e.message));
    await ctx.route("http://127.0.0.1:11434/**", async (route) => {
      const req = route.request(),
        api = new URL(req.url()).pathname;
      const headers = {
        "Access-Control-Allow-Origin": "http://127.0.0.1:5282",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      };
      if (req.method() === "OPTIONS")
        return route.fulfill({ status: 204, headers });
      endpoints.push(api);
      if (api === "/api/tags")
        return route.fulfill({
          headers,
          json: { models: [{ name: "qwen3:0.6b", size: 523000000 }] },
        });
      assert.equal(api, "/api/generate");
      const data = req.postDataJSON();
      assert.equal(data.keep_alive, 0);
      assert.equal(data.stream, false);
      assert.equal(JSON.parse(data.prompt).expected, undefined);
      return route.fulfill({
        headers,
        json: {
          done: true,
          response: failure ? '{"answer":7}' : '{"answer":1}',
        },
      });
    });
    await p.goto(url);
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).click();
    const batch = () => click("Прогнать 120 примеров");
    await batch();
    await click("Остановить");
    await batch();
    await p.evaluate(() => {
      Object.defineProperty(document, "hidden", {
        value: true,
        configurable: true,
      });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await p.getByText("Выполнение остановлено").waitFor();
    await batch();
    await p.getByText(/Вкладка скрыта/).waitFor();
    await p.evaluate(() => {
      delete document.hidden;
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await batch();
    await click("Остановить");
    await p.getByText("Выполнение остановлено").waitFor();
    await batch();
    await p.getByText("Обработано · 120/120").waitFor();
    assert.deepEqual(endpoints, []);
    await click("qwen3:0.6b");
    assert.deepEqual(endpoints, []);
    await click("Запросить у Ollama");
    await p.getByText(/Совпало с ключом/).waitFor();
    assert.deepEqual(endpoints, ["/api/tags", "/api/generate"]);
    failure = true;
    await click("Запросить у Ollama");
    await p.getByText(/Нет подходящего локального ответа/).waitFor();
    assert.equal(await p.evaluate(() => localStorage.length), 0);
    await p.reload();
    await p.getByRole("button", { name: "Проверить пример" }).waitFor();
    assert.equal(endpoints.length, 4);
    assert.deepEqual(errors, []);
    const mobile = await browser.newPage(devices["iPhone 14"]);
    await mobile.goto(url);
    await mobile
      .getByText("На сенсорных устройствах доступна только имитация.")
      .waitFor({ timeout: 4000 });
    assert.equal(
      await mobile.getByRole("button", { name: "qwen3:1.7b" }).isDisabled(),
      true,
    );
    assert.equal(
      await mobile.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );
    console.log(
      engine,
      "Cancel, 120 simulated cases, no model traffic in mock mode, local HTTP stub success, invalid response, no storage, mobile guard OK",
    );
  } finally {
    await browser.close();
  }
}
