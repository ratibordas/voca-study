import { z } from "zod";
import { fsrs, Rating, createEmptyCard, type Card, State } from "ts-fsrs";
import type { Word, T } from "./model";
const n = z.int().nonnegative(),
  time = n.max(8640000000000000);
const scheduler = fsrs({ enable_fuzz: false });
const reasons = [
  "meaning",
  "spelling",
  "accent",
  "recall",
  "timeout",
  "skip",
  "listening",
  "order",
] as const;
export const reasonNames = (t: T) => [
  t("Значение", "Meaning"),
  t("Написание", "Spelling"),
  t("Диакритика", "Accents"),
  t("Не вспомнил", "Recall"),
  t("Время", "Timeout"),
  t("Пропуск", "Skipped"),
  t("На слух", "Listening"),
  t("Порядок", "Order"),
];
const card = z.object({
  due: time,
  last_review: time,
  state: n.max(3),
  stability: z.number().min(0).max(1e6),
  difficulty: z.number().min(0).max(10),
  reps: n,
  lapses: n,
  elapsed_days: n,
  scheduled_days: n,
  learning_steps: n,
});
const mistake = z.object({
  at: time,
  kind: z.enum(reasons),
  mode: z.string().max(32),
  value: z.string().max(100),
});
export const wordExtra = z.looseObject({
  ipa: z.string().max(240).optional(),
  exampleRu: z.string().max(500).optional(),
  collocations: z.string().max(500).optional(),
  memory: z
    .object({
      card: card.optional(),
      attempts: n,
      errors: n,
      byKind: z.partialRecord(z.enum(reasons), n),
      recent: z.array(mistake).max(5),
      probability: z.number().min(0).max(1),
      asOf: time,
    })
    .optional(),
});
export type Attempt = {
  mode: string;
  value: string;
  answer: string;
  timeout?: boolean;
};
function classify(a: Attempt) {
  if (a.timeout) return "timeout";
  if (a.mode === "cards") return "recall";
  if (!a.value) return "skip";
  if (["audio", "dictation"].includes(a.mode)) return "listening";
  if (["letters", "sentence", "restore"].includes(a.mode)) return "order";
  const plain = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  if (plain(a.value) === plain(a.answer)) return "accent";
  return ["type", "context", "gap", "missing", "proof"].includes(a.mode)
    ? "spelling"
    : "meaning";
}
type Stored = z.infer<typeof card>;
const restore = (c: Stored): Card => ({
  ...c,
  due: new Date(c.due),
  last_review: new Date(c.last_review),
  state: c.state as State,
});
function probability(c: Stored | undefined, now: number) {
  return c
    ? scheduler.get_retrievability(
        restore(c),
        Math.max(now, c.last_review),
        false,
      )
    : 0;
}
export const recall = (w: Word, now = Date.now()) =>
  probability(w.extra?.memory?.card, now);
export function updateMemory(
  w: Word,
  correct: boolean,
  now: number,
  a?: Attempt,
): Word {
  const old = w.extra?.memory;
  if (correct && w.due > now && !a) return w;
  const recent = [...(old?.recent ?? [])],
    byKind = { ...old?.byKind };
  if (!correct) {
    const detail = a ?? { mode: "cards", value: "", answer: "" };
    const kind = classify(detail);
    byKind[kind] = (byKind[kind] ?? 0) + 1;
    recent.unshift({
      at: now,
      kind,
      mode: detail.mode,
      value: detail.value.slice(0, 100),
    });
  }
  let c = old?.card,
    stage = w.stage,
    due = w.due;
  if (!correct || due <= now) {
    const base = c && c.last_review <= now ? restore(c) : createEmptyCard(now);
    const next = scheduler.next(
      base,
      now,
      correct ? Rating.Good : Rating.Again,
    ).card;
    c = { ...next, due: +next.due, last_review: now };
    stage = correct ? Math.min(6, stage + 1) : 1;
    due = correct ? c.due : now;
  }
  const memory = {
    attempts: (old?.attempts ?? 0) + 1,
    errors: (old?.errors ?? 0) + Number(!correct),
    byKind,
    recent: recent.slice(0, 5),
    card: c,
    asOf: now,
    probability: probability(c, now),
  };
  return { ...w, stage, due, extra: { ...w.extra, memory } };
}
export const errorSummary = (w: Word, t: T) =>
  reasons
    .map((s, i) =>
      w.extra?.memory?.byKind[s]
        ? reasonNames(t)[i] + " × " + w.extra.memory.byKind[s]
        : "",
    )
    .filter(Boolean)
    .join(" · ");
