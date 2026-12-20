import test from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  levels,
  languages,
  schema,
  reminderDue,
  norm,
  type Data,
} from "../src/model";
import {
  exam,
  score,
  structures,
  finishLesson,
  readLesson,
  includeSet,
} from "../src/study";
import { argentina } from "../src/argentina";
import { scenes } from "../src/scenes";
import { courses } from "../src/lessons";
import { matchTokens, completeToken } from "../src/keyboard";
import type { Item } from "../src/practice";
const t = (s: string) => s;
function usable(q: Item) {
  assert.ok(
    q.answers.length && q.answers.every((x) => x && norm(x)),
    JSON.stringify(q),
  );
  if (q.options) {
    assert.equal(
      new Set(q.options.map(norm)).size,
      q.options.length,
      JSON.stringify(q),
    );
    assert.ok(q.options.includes(q.answers[0]));
  }
  if (q.tokens)
    assert.equal(
      matchTokens(q.answers[0], q.tokens, q.mode === "letters").length,
      q.tokens.length,
      JSON.stringify(q),
    );
}
test("migration isolates all prefs, respects snooze and export date", () => {
  const data = schema.parse({
    ...initial,
    version: 1,
    english: true,
    goal: 100,
    light: true,
    prefs: initial.en.prefs,
  });
  assert.equal(data.version, 2);
  assert.equal(data.es.goal, 100);
  data.en.prefs.hidden.push("quick");
  assert.ok(!data.es.prefs.hidden.length);
  data.since = 1;
  const week = 7 * 86400000;
  assert.ok(!reminderDue(data, week));
  assert.ok(reminderDue(data, week + 1));
  data.snooze = week + 55;
  assert.ok(!reminderDue(data, week + 2));
  data.lastExport = week + 1;
  assert.ok(!reminderDue(data, week + 56));
  data.en.reminder = 0;
  assert.ok(!reminderDue(data, week * 4));
  data.lang = "es";
  assert.ok(reminderDue(data, week * 4));
});
test("token matching respects repeated letters and partially typed sentences", () => {
  assert.deepEqual(
    matchTokens("letter", ["e", "t", "r", "l", "t", "e"], true),
    [3, 0, 1, 4, 5, 2],
  );
  assert.deepEqual(
    matchTokens("Go go home", ["home", "go", "go"], false),
    [1, 2, 0],
  );
  assert.equal(completeToken("go", ["go", "home"], [0], 1), "go home");
});
for (const lang of languages) {
  test(lang + " lesson mechanics, assessment coverage and thresholds", () => {
    const library = [
      ...courses[lang],
      ...scenes[lang],
      ...(lang === "es" ? argentina : []),
    ];
    assert.equal(library.length, new Set(library.map((l) => l.id)).size);
    for (const l of library) {
      assert.ok(l.title && levels.some((v) => v === l.level));
      if ("ru" in l)
        for (const form of ["choice", "type", "order"] as const)
          structures(l, t, form).items.forEach(usable);
      else {
        assert.ok(l.task && l.text);
        readLesson(l).items.forEach(usable);
      }
    }
    const state: Data = structuredClone(initial);
    for (const l of levels) {
      assert.ok(courses[lang].filter((x) => x.level === l).length >= 10);
      const qs = exam(lang, l, t).items;
      assert.equal(qs.length, 20);
      qs.forEach(usable);
      const report = score(l, qs, qs);
      assert.deepEqual(
        report.scores.map((x) => x.total),
        [10, 6, 4],
      );
      assert.equal(report.mistakes.length, 20);
      state[lang].reports = [report];
      assert.deepEqual(schema.parse(state), state);
    }
    const qs = exam(lang, "placement", t).items;
    assert.equal(qs.length, 30);
    qs.forEach(usable);
    assert.equal(score("placement", qs, qs).suggested, "A1");
    assert.equal(score("placement", qs, qs.slice(6, 8)).suggested, "A2");
    assert.equal(score("placement", qs, qs.slice(6, 7)).suggested, "C1");
  });
}
test("Argentina sets preserve existing translations, work twice and round trip", () => {
  let b = structuredClone(initial.es);
  b.words.push({
    id: "personal",
    term: "Vos",
    stage: 4,
    due: 123,
    ru: ["личный перевод"],
    sets: [],
  });
  for (const l of argentina) {
    assert.equal(l.words.length, 6);
    assert.ok(l.words.every((x) => x.ru && x.term));
    b = includeSet(b, l);
    assert.deepEqual(includeSet(b, l), b);
  }
  const w = b.words.find((w) => w.id === "personal")!;
  assert.deepEqual([w.stage, w.due, w.ru[0]], [4, 123, "личный перевод"]);
  assert.ok(w.sets.includes("ar-vos"));
  const updated = finishLesson(b, "ar-vos", 9, 9, 100);
  assert.equal(updated.results!["ar-vos"].due, 86400100);
  const next = finishLesson(updated, "ar-vos", 7, 9, 300);
  assert.equal(next.results!["ar-vos"].due, 300);
  assert.deepEqual(
    schema
      .parse(JSON.parse(JSON.stringify({ ...initial, es: next })))
      .es.words.map((w) => w.term),
    next.words.map((w) => w.term),
  );
});
import { ranked } from "../src/glossary";
test("beginner readings and regional vocabulary take precedence over dictionary noise", () => {
  assert.equal(ranked("en", "Blue", ["грустный"])[0], "синий");
  assert.equal(ranked("es", "bombilla", [])[0], "трубочка для мате");
  assert.ok(
    ranked("en", "tea", ["[[чашка]] [[чай|чая]]"]).includes("чашка чая"),
  );
});
