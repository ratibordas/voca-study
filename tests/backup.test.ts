import test from "node:test";
import assert from "node:assert/strict";
import { initial, grade, record } from "../src/model";
import { prepare, snapshot, release, compareVersions } from "../src/backup";
test("compare SemVer numerically, including release candidates", () => {
  for (const [a, b] of [
    ["1.1.2", "1.10.0"],
    ["1.1.9", "1.1.10"],
    ["1.1.0-rc.2", "1.1.0-rc.10"],
    ["1.1.0-beta", "1.1.0"],
  ]) {
    assert.equal(compareVersions(a, b), -1);
    assert.equal(compareVersions(b, a), 1);
  }
  assert.equal(compareVersions(release, release), 0);
});
test("unversioned v1 and v2 move both profiles forward, conversion is idempotent", () => {
  for (const data of [
    initial,
    { ...initial, version: 1, english: false, light: true, goal: 100 },
  ]) {
    const before = JSON.stringify(data),
      result = prepare(before);
    assert.equal(result.comparison, -1);
    assert.equal(result.converted.appVersion, release);
    assert.equal(result.converted.version, 2);
    assert.deepEqual(result.converted.en.words, JSON.parse(before).en.words);
    assert.deepEqual(result.converted.es.words, JSON.parse(before).es.words);
    const again = prepare(JSON.stringify(result.converted));
    assert.equal(again.comparison, 0);
    assert.deepEqual(again.converted, result.converted);
    assert.equal(JSON.stringify(data), before);
  }
});
test("downgrade and reimport preserve optional extensions, schedules, progress and distinct preferences", () => {
  const data = snapshot(JSON.parse(JSON.stringify(initial)));
  data.es = record(data.es, true);
  data.es.prefs.extra = {
    autoTheme: true,
    nav: [0, 1, 2, 5, 6],
    futureTheme: "amber",
  };
  data.en.extra = { futurePlan: [1, 3, 6] };
  const word = grade(data.en.words[1], false, 123);
  data.en.words[1] = {
    ...word,
    extra: { ...word.extra, ipa: "text", future: 42 },
  };
  const result = prepare(JSON.stringify({ ...data, appVersion: "1.99.0" }));
  assert.equal(result.comparison, 1);
  assert.deepEqual(result.converted, JSON.parse(JSON.stringify(data)));
  assert.deepEqual(
    prepare(JSON.stringify(result.converted)).converted,
    JSON.parse(JSON.stringify(data)),
  );
});
test("unknown schemas, bad metadata and invalid nested values fail before restoration", () => {
  for (const payload of [
    "null",
    "{}",
    '{"version":',
    ...[
      { ...initial, version: 3 },
      { ...initial, appVersion: 1 },
      { ...initial, appVersion: "1.2.x" },
      { ...initial, appVersion: "1.1.1/../" },
      {
        ...initial,
        es: {
          ...initial.es,
          words: [
            { ...initial.es.words[0], extra: { memory: { errors: -1 } } },
          ],
        },
      },
      {
        ...initial,
        en: {
          ...initial.en,
          prefs: { ...initial.en.prefs, extra: { nav: [0, 0, 0, 0, 0] } },
        },
      },
    ].map((x) => JSON.stringify(x)),
  ])
    assert.throws(() => prepare(payload));
});
import { readFileSync } from "node:fs";
test("real 1.1 export carries both profiles, errors and program into the current release", () => {
  const raw = readFileSync("tests/fixtures/v1.1.0.json", "utf8");
  const { comparison, converted } = prepare(raw);
  assert.equal(comparison, -1);
  assert.deepEqual(converted, { ...JSON.parse(raw), appVersion: release });
  assert.equal(converted.en.words[0].extra?.memory?.errors, 1);
  assert.equal(converted.es.prefs.voice, "es-AR");
});
