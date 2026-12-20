import { test } from "node:test";
import assert from "node:assert/strict";
import {
  schema,
  initial,
  languages,
  grade,
  status,
  dateKey,
  record,
  norm,
} from "../src/model";
import { modeIds, practice, grammar, eligible } from "../src/practice";
import { courses } from "../src/lessons";
const backup = () => JSON.parse(JSON.stringify(initial));
test("restore both languages, optional notes and progress", () => {
  const state = backup();
  state.es.reading = "test";
  state.en.words[1].ru = ["а", "б", "в"];
  state.en.words[1].star = true;
  state.en = record(state.en, true, state.en.words[1].id, "lesson-1");
  assert.deepEqual(schema.parse(state), state);
});
test("reject extra translations, empty text, broken references and duplicate IDs", () => {
  for (const bad of [
    { ru: [] },
    { ru: ["?"] },
    { ru: ["x", "y", "z", "q"] },
    { sets: ["unknown"] },
    { id: "w-0-1" },
    { term: " Airport " },
    { stage: 7 },
    { due: -1 },
  ]) {
    const state = backup();
    Object.assign(state.en.words[0], bad);
    assert.equal(schema.safeParse(state).success, false, JSON.stringify(bad));
  }
});
test("due boundaries and no early promotion", () => {
  const w = initial.es.words[1];
  assert.equal(status(w), "new");
  let next = grade(w, true, 100);
  assert.equal(status(next, 600099), "learning");
  assert.equal(status(next, 600100), "due");
  assert.equal(grade(next, true, 500), next);
  for (let i = 0; i < 3; i++) next = grade(next, true, next.due);
  assert.equal(status(next, next.due - 1), "known");
  assert.equal(status(grade(next, false, 5), 5), "due");
});
test("local date, score, course and language isolation", () => {
  assert.equal(dateKey(new Date(2026, 0, 3, 23, 59)), "2026-01-03");
  const b = record(record(initial.en, false), true, undefined, "x");
  assert.deepEqual(b.days[dateKey()], { right: 1, total: 2 });
  assert.deepEqual(b.lessons, ["x"]);
  assert.deepEqual(initial.es.days, {});
});
for (const lang of languages) {
  test(lang + " modes and grammar have usable answers", () => {
    const words = initial[lang].words;
    for (const mode of modeIds) {
      const { items } = practice(mode, words, lang, (x) => x, 1000);
      assert.equal(items.length, words.filter((w) => eligible(mode, w)).length);
      assert.ok(items.length > 0);
      for (const item of items) {
        assert.ok(
          item.answers.every((a) => norm(a)),
          JSON.stringify(item),
        );
        if (item.options)
          assert.ok(
            item.options.includes(item.answers[0]) &&
              new Set(item.options).size === item.options.length,
          );
      }
    }
    for (const lesson of courses[lang]) {
      assert.ok(lesson.items.length >= 4);
      for (const item of grammar(lesson, (x) => x).items) {
        assert.equal(item.prompt.split("_").length, 2);
        assert.equal(item.options?.length, 3);
        assert.ok(item.options!.includes(item.answers[0]));
      }
    }
  });
}
test("every example includes its own word and lesson IDs are unique", () => {
  for (const lang of languages) {
    const examples = initial[lang].words.filter((w) => w.example);
    assert.equal(examples.length, 48);
    assert.deepEqual(
      examples.filter((w) => !eligible("context", w)).map((w) => w.term),
      [],
    );
    const lessons = courses[lang];
    assert.equal(new Set(lessons.map((l) => l.id)).size, lessons.length);
  }
});
test("set practice prioritises due items and never asks about another set", () => {
  const list = initial.en.words.slice(0, 9);
  list.push(grade(initial.en.words[10], false));
  const items = practice("mix", list, "en", (x) => x).items;
  assert.equal(items[0].w?.id, list.at(-1)?.id);
  assert.ok(items.every((q) => list.includes(q.w!)));
});
import { verbs } from "../src/Verbs";
test("verb practice has both forms and a distinct prompt per verb", () => {
  for (const lang of languages) {
    const rows = verbs(lang);
    assert.ok(rows.every((row) => row.length === 4 && row.every(Boolean)));
    assert.equal(new Set(rows.map((row) => row[0])).size, rows.length);
  }
});
import { dailyWords, defaults } from "../src/model";
test("old backups use default preferences and invalid home layouts are rejected", () => {
  const data = backup();
  data.version = 1;
  Object.assign(data, { english: true, light: false, goal: 25 });
  delete data.prefs;
  assert.deepEqual(schema.parse(data).en.prefs, defaults);
  data.prefs = { ...defaults, order: ["quick", "quick", "daily"] };
  assert.equal(schema.safeParse(data).success, false);
});
test("beginner mix excludes advanced packs but retains overdue and custom entries", () => {
  const b = initial.en;
  const word = b.words.at(-1)!;
  const words = [
    b.words[0],
    word,
    { ...word, id: "custom", sets: [] },
    grade({ ...word, id: "due" }, false),
  ];
  assert.deepEqual(
    dailyWords({ ...b, words, level: "A1" }).map((w) => w.id),
    [words[0].id, "custom", "due"],
  );
});
