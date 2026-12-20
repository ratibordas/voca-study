import assert from "node:assert/strict";
import test from "node:test";
import cases from "../src/lab-samples.json";
import { allowed, decode, payload, infer } from "../src/experiment";
test("120 curated prompts have complete keys kept out of model input", () => {
  for (const lang of ["en", "es"]) {
    const all = cases.filter((x) => x.lang === lang);
    assert.deepEqual(
      ["context", "simple", "none"].map(
        (k) => all.filter((s) => s.kind === k).length,
      ),
      [40, 10, 10],
    );
    assert.equal(all.filter((x) => x.expected === 1).length, 25);
    for (const s of all) {
      const r = payload("qwen3:0.6b", s);
      assert.ok(s.sentence.toLowerCase().includes(s.term));
      assert.equal(r.keep_alive, 0);
      assert.equal(JSON.parse(r.prompt).expected, undefined);
      assert.equal(decode(JSON.stringify({ answer: s.expected })), s.expected);
    }
  }
});
test("malformed model output, out-of-bounds choices, remote hosts and oversized weights", () => {
  for (const x of [
    '{"answer":"1"}',
    '{"answer":1,"meta":"text"}',
    '{"answer":3}',
    "false",
    "1",
    "null",
    "{}",
    "",
  ])
    assert.throws(() => decode(x));
  assert.equal(allowed("localhost", "qwen3:1.7b", 1400000000), true);
  assert.equal(allowed("localhost", "qwen3:1.7b", 2000000001), false);
  assert.equal(allowed("localhost", "qwen3:4b", 1999000000), false);
  assert.equal(allowed("ratibordas.github.io", "qwen3:0.6b", 523000000), false);
});
test("mock runtime, two calls per request, no downloads and no calls after cancellation", async (ctx) => {
  const calls: string[] = [];
  const token = new AbortController();
  ctx.mock.method(
    globalThis,
    "fetch",
    async (url: string, options: RequestInit) => {
      calls.push(url);
      assert.equal(options.redirect, "error");
      assert.equal(options.credentials, "omit");
      if (url.endsWith("/tags"))
        return Response.json({
          models: [{ name: "qwen3:0.6b", size: 523000000 }],
        });
      assert.equal(JSON.parse(options.body as string).keep_alive, 0);
      return Response.json({ done: true, response: '{"answer":2}' });
    },
  );
  const next = await infer("127.0.0.1", "qwen3:0.6b", cases[0], token.signal);
  assert.equal(next.answer, 2);
  token.abort();
  await assert.rejects(() =>
    infer("127.0.0.1", "qwen3:0.6b", cases[1], token.signal),
  );
  assert.deepEqual(calls, [
    "http://127.0.0.1:11434/api/tags",
    "http://127.0.0.1:11434/api/generate",
  ]);
});
