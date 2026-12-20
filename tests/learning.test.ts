import test from "node:test";
import assert from "node:assert/strict";
import {
  schema,
  initial,
  dateKey,
  languages,
  levels,
  grade,
  record,
  norm,
  shifted,
  type Book,
} from "../src/model";
import { recall } from "../src/memory";
import { library, storyQuiz } from "../src/library";
import { contextFor } from "../src/context";
import { itinerary } from "../src/Program";
import { milestone } from "../src/Milestones";
import { matchTokens } from "../src/keyboard";
import { structures } from "../src/study";
import { courses } from "../src/lessons";
const t = (x: string) => x;
test("stable v2, FSRS due, errors, early correct, portable metadata", () => {
  const w = initial.es.words[0];
  let word = grade(w, true, 1000);
  assert.equal(word.due, 601000);
  assert.ok(recall(word, 1000) > recall(word, 1000 + 86400000));
  const a = { mode: "type", value: "si", answer: "sí" };
  word = grade(word, true, 4000, a);
  assert.equal(word.due, 601000);
  word = grade(word, false, 7000, a);
  assert.equal(word.extra?.memory?.byKind.accent, 1);
  for (let i = 0; i < 6; i++)
    word = grade(word, false, 9000 + i, { ...a, timeout: true });
  assert.equal(word.extra?.memory?.recent.length, 5);
  assert.equal(word.extra?.memory?.attempts, 9);
  const data = JSON.parse(JSON.stringify(initial));
  data.es.words[0] = word;
  assert.deepEqual(schema.parse(data), data);
  assert.equal(
    schema.safeParse({
      ...data,
      es: { ...data.es, extra: { program: { minutes: -2 } } },
    }).success,
    false,
  );
  assert.ok(schema.safeParse(initial).success);
});
for (const lang of languages)
  test(lang + " 100 distinct texts, IPA and all lesson modes", () => {
    const all = library(lang);
    assert.equal(all.length, 100);
    for (const k of ["id", "text", "title"] as const)
      assert.equal(new Set(all.map((x) => x[k])).size, 100);
    for (const level of levels)
      assert.equal(all.filter((x) => x.level === level).length, 20);
    for (const l of all) {
      const s = storyQuiz(l, lang, t, true);
      assert.equal(s.items.length, 4);
      for (const q of s.items) {
        assert.ok(norm(q.answers[0]), l.id);
        if (q.tokens)
          assert.equal(
            matchTokens(q.answers[0], q.tokens, false).length,
            q.tokens.length,
            l.id,
          );
        if (q.options) assert.ok(q.options.includes(q.answers[0]));
      }
    }
    for (const w of initial[lang].words) {
      const info = contextFor(lang, w.term, w.example);
      assert.ok(info.ipa, w.term);
      if (w.example) assert.ok(info.exampleRu && info.collocations, w.term);
    }
    for (const l of courses[lang]) {
      assert.equal(structures(l, t, "mixed").items.length, 3 * l.items.length);
      for (const q of structures(l, t, "proofread").items)
        assert.ok(q.options!.includes(q.answers[0]));
    }
  });
test("due words first, program and free sessions isolated, first-week and set celebration", () => {
  const b = structuredClone(initial.en);
  b.extra = {
    program: {
      level: "A1",
      minutes: 5,
      focus: "grammar",
      start: 100,
      history: {},
    },
  };
  b.words = [grade(b.words[0], false)];
  for (let i = 1; i <= 6; i++)
    b.days[dateKey(shifted(-i))] = { total: 1, right: 1 };
  const plan = b.extra.program!;
  const { tasks } = itinerary(b, "en", t, plan);
  assert.deepEqual(
    tasks.map((x) => x.id),
    ["review", "grammar"],
  );
  const next = milestone(
    b,
    record(b, true),
    tasks[0].go(),
    "en",
    true,
    true,
    t,
  );
  assert.equal(next.extra!.awards![0].kind, "streak");
  assert.deepEqual(next.extra!.program!.history, {});
  const result = milestone(
    next,
    next,
    { ...tasks[0].go(), plan: "review" },
    "en",
    true,
    true,
    t,
  );
  assert.deepEqual(result.extra!.program!.history[dateKey()], ["review"]);
  const known: Book = {
    ...result,
    words: [{ ...result.words[0], stage: 4, due: Date.now() + 60000 }],
  };
  assert.equal(
    milestone(result, known, tasks[0].go(), "en", true, true, t).extra!
      .awards![0].kind,
    "set",
  );
  assert.ok(schema.safeParse({ ...initial, en: result }).success);
});
