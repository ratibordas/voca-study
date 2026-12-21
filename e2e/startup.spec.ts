import { test, expect } from "@playwright/test";
import { createServer } from "node:http";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import pkg from "../package.json" with { type: "json" };
const { version } = pkg;

const storage = "voca-study-v1";

test("a stale HTML response during install cannot poison the next launch", async ({
  page,
  context,
}) => {
  const html = await readFile("dist/index.html", "utf8");
  let first = true;
  // The initial navigation works. A different CDN node then returns the previous HTML.
  const server = createServer(async (req, res) => {
    const file =
      new URL(req.url!, "http://localhost").pathname.slice(1) || "index.html";
    res.setHeader("Cache-Control", "no-store");
    if (file === "index.html") {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.end(
        first ? html : '<script type="module" src="./obsolete.js"></script>',
      );
      first = false;
      return;
    }
    const mime: Record<string, string> = {
      js: "text/javascript",
      css: "text/css",
      svg: "image/svg+xml",
      webmanifest: "application/manifest+json",
    };
    try {
      const data = await readFile("dist/" + file);
      res.setHeader(
        "Content-Type",
        mime[file.split(".").pop()!] || "application/octet-stream",
      );
      res.end(data);
    } catch {
      res.writeHead(404).end();
    }
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  try {
    const url =
      "http://127.0.0.1:" + (server.address() as AddressInfo).port + "/";
    await page.goto(url);
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    const original = await page.evaluate(
      (k) => localStorage.getItem(k),
      storage,
    );
    expect(original).toBeTruthy();
    const next = await context.newPage();
    await page.close();
    await context.setOffline(true);
    for (const path of ["?retry=1", "index.html"]) {
      await next.goto(url + path);
      await expect(next.locator(".hero")).toBeVisible();
      expect(await next.evaluate((k) => localStorage.getItem(k), storage)).toBe(
        original,
      );
    }
  } finally {
    server.close();
  }
});

test("missing JavaScript opens the independent start page with both profiles", async ({
  page,
}) => {
  const previous = await readFile("tests/fixtures/v1.1.0.json", "utf8");
  await page.addInitScript(
    ([k, raw]) => {
      if (!localStorage.getItem(k)) localStorage.setItem(k, raw);
    },
    [storage, previous],
  );
  await page.route("**/assets/*.js", (route) => route.abort());
  await page.goto("./", { waitUntil: "commit" });
  await expect(page).toHaveURL(/start\.html/);
  await expect(page.locator(".hero")).toBeVisible();
  const data = await page.evaluate(
    (k) => JSON.parse(localStorage.getItem(k)!),
    storage,
  );
  expect(data).toEqual({ ...JSON.parse(previous), appVersion: version });
});

test("a script that never mounts still allows downloading the original JSON", async ({
  page,
}) => {
  const original = await readFile("tests/fixtures/v1.1.0.json", "utf8");
  await page.addInitScript(
    ([k, raw]) => localStorage.setItem(k, raw),
    [storage, original],
  );
  await page.route("**/assets/*.js", (route) =>
    route.fulfill({ contentType: "text/javascript", body: "/* no mount */" }),
  );
  await page.goto("./");
  await expect(page.locator("#retry")).toBeVisible({ timeout: 9000 });
  const file = page.waitForEvent("download");
  await page.locator("#backup").click();
  expect(await readFile(await (await file).path(), "utf8")).toBe(original);
  expect(await page.evaluate((k) => localStorage.getItem(k), storage)).toBe(
    original,
  );
});
