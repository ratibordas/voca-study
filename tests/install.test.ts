import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { calendar, studyDue } from "../src/calendar";
import { initial, dateKey } from "../src/model";
test("local calendar, year boundary, no personal data or invalid times", () => {
  const d = new Date(2026, 11, 31, 21, 0);
  const text = calendar("18:30", (x) => x, d);
  assert.ok(text.includes("DTSTART:20270101T183000\r\n"));
  assert.ok(text.includes("TRIGGER:PT0S\r\n"));
  assert.ok(text.includes("RRULE:FREQ=DAILY\r\n"));
  assert.ok(!text.includes("journey"));
  assert.throws(() => calendar("25:00", (x) => x, d));
  assert.throws(() => calendar("19:00\nATTACH:", (x) => x, d));
});
test("local profile reminder obeys time, correct answers and dismissal", () => {
  const b = structuredClone(initial.en),
    at = new Date(2026, 11, 31, 21, 0);
  assert.ok(!studyDue(b, at));
  b.prefs.extra = { reminderTime: "21:00" };
  assert.ok(studyDue(b, at));
  assert.ok(!studyDue(b, new Date(+at - 1)));
  b.prefs.extra.reminderOff = dateKey(at);
  assert.ok(!studyDue(b, at));
  const next = new Date(2027, 0, 1, 21);
  assert.ok(studyDue(b, next));
  b.days[dateKey(next)] = { right: 1, total: 2 };
  assert.ok(!studyDue(b, next));
});
test("manifest URLs and actual PNG dimensions", () => {
  const file = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8"));
  assert.equal(file.scope, "./");
  assert.equal(file.start_url, "./");
  assert.equal(file.id, "/voca-study/");
  assert.equal(file.display, "standalone");
  for (const { src, sizes } of [
    ...file.icons,
    { src: "apple-touch-icon.png", sizes: "180x180" },
  ]) {
    const bytes = readFileSync("public/" + src);
    assert.equal(bytes.subarray(1, 4).toString(), "PNG");
    assert.equal(bytes.readUInt32BE(16) + "x" + bytes.readUInt32BE(20), sizes);
  }
});
