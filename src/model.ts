import { exampleOf } from "./context";
import { updateMemory, wordExtra, type Attempt } from "./memory";
import { notify } from "./feedback";
export const XP = 5;
import { z } from "zod";
import { packs } from "./vocab";
export const languages = ["en", "es"] as const;
export type Lang = (typeof languages)[number];
export type T = (ru: string, en: string) => string;
export const norm = (s: string) =>
  s
    .normalize()
    .trim()
    .toLowerCase()
    .replaceAll("ё", "е")
    .replace(/[.?!¡¿,;:]/g, "")
    .replaceAll("’", "'")
    .replace(/\s+/g, " ");
export const key = (s: string) =>
  s.trim().normalize().toLowerCase().replace(/\s+/g, " ");
const unique = (a: string[]) => new Set(a).size === a.length;
const id = z.string().regex(/^[a-zA-Z0-9-]{1,80}$/);
const count = z.int().nonnegative();
const term = z
  .string()
  .trim()
  .max(200)
  .refine((s) => !!norm(s));
const word = z.object({
  id,
  term,
  extra: wordExtra.optional(),
  star: z.boolean().optional(),
  example: z.string().max(400).optional(),
  ru: z
    .array(term)
    .min(1)
    .max(3)
    .refine((a) => unique(a.map(norm))),
  sets: z.array(id).refine(unique),
  stage: count.max(6),
  due: count.max(8640000000000000),
});
export type Word = z.infer<typeof word>;
const deck = z.object({
  pinned: z.boolean().optional(),
  id,
  name: z.string().trim().min(1).max(60),
  pack: count.max(packs.length - 1).optional(),
});
export type Deck = z.infer<typeof deck>;
const day = z
  .object({ right: count, total: count })
  .refine((d) => d.right <= d.total);
export const levels = ["A1", "A2", "B1", "B2", "C1"] as const;
const report = z.object({
  date: count,
  exam: z.enum(["placement", ...levels]),
  suggested: z.enum(levels),
  scores: z.array(day.extend({ label: z.string().max(70) })).max(10),
  mistakes: z.array(z.string().max(180)).max(40),
});
export type Report = z.infer<typeof report>;
const entries = z
  .object({
    extra: z
      .looseObject({
        program: z
          .object({
            level: z.enum(levels),
            focus: z.enum([
              "balanced",
              "words",
              "grammar",
              "reading",
              "argentina",
            ]),
            minutes: z.union([z.literal(5), z.literal(10), z.literal(20)]),
            start: count,
            history: z.record(
              z.string().regex(/^\d{4}-\d\d-\d\d$/),
              z.array(id).max(12),
            ),
          })
          .optional(),
        awards: z
          .array(
            z.object({
              id: z.string().max(150),
              at: count,
              title: z.string().max(220),
              kind: z.enum(["set", "level", "lesson", "streak", "course"]),
            }),
          )
          .max(2000)
          .optional(),
        skills: z.record(id, day).optional(),
        tracks: z.record(id, z.array(id)).optional(),
      })
      .optional(),
    level: z.enum(["", ...levels]).optional(),
    reading: z.string().max(8000).optional(),
    words: z.array(word),
    sets: z.array(deck),
    days: z.record(z.string().regex(/^\d{4}-\d\d-\d\d$/), day),
    lessons: z.array(id),
    reports: z.array(report).max(30).optional(),
    drafts: z.record(id, z.string().max(3000)).optional(),
    results: z.record(id, day.extend({ due: count, streak: count })).optional(),
  })
  .refine((b) => {
    const ids = new Set(b.sets.map((x) => x.id));
    return (
      ids.size === b.sets.length &&
      unique(b.words.map((x) => x.id)) &&
      unique(b.words.map((x) => key(x.term))) &&
      b.words.every((w) => w.sets.every((i) => ids.has(i)))
    );
  });

import { modeIds } from "./modes";
const block = z.enum(["daily", "quick", "sets"]);
const preferences = z.object({
  extra: z
    .looseObject({
      reminderTime: z
        .string()
        .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
        .optional(),
      reminderOff: z.string().max(10).optional(),
      autoTheme: z.boolean().optional(),
      autoSpeak: z.boolean().optional(),
      fullscreen: z.boolean().optional(),
      nav: z
        .array(count.max(6))
        .length(5)
        .refine((a) => new Set(a).size === 5)
        .optional(),
    })
    .optional(),
  voice: z.enum(["en-US", "en-GB", "es-ES", "es-AR", "es-MX"]).optional(),
  font: z.int().min(90).max(130),
  start: count.max(4),
  compact: z.boolean(),
  still: z.boolean(),
  order: z.array(block).length(3).refine(unique),
  hidden: z.array(block).max(2).refine(unique),
  quick: z.array(z.enum(modeIds)).min(1).max(4).refine(unique),
});
export const defaults: z.infer<typeof preferences> = {
  font: 100,
  start: 0,
  compact: false,
  still: false,
  order: ["daily", "quick", "sets"],
  hidden: [],
  quick: modeIds.slice(0, 4),
};
const settings = z.object({
  prefs: preferences.default(defaults),
  english: z.boolean(),
  light: z.boolean(),
  goal: z.union([z.literal(25), z.literal(50), z.literal(100), z.literal(200)]),
  reminder: z
    .union([
      z.literal(0),
      z.literal(1),
      z.literal(3),
      z.literal(7),
      z.literal(14),
      z.literal(30),
    ])
    .default(7),
});
const profile = entries.and(settings);
export type Book = z.infer<typeof profile>;
const current = z.object({
  version: z.literal(2),
  appVersion: z.string().max(80).optional(),
  lang: z.enum(languages),
  en: profile,
  es: profile,
  since: count,
  lastExport: count,
  snooze: count,
});
const legacy = z
  .object({
    version: z.literal(1),
    appVersion: z.string().max(80).optional(),
    lang: z.enum(languages),
    en: entries,
    es: entries,
  })
  .and(settings)
  .transform(({ version, appVersion, lang, en, es, ...options }) => ({
    version: 2 as const,
    appVersion,
    lang,
    en: { ...en, ...options },
    es: { ...es, ...structuredClone(options) },
    since: Date.now(),
    lastExport: 0,
    snooze: 0,
  }));
export const schema = z.union([current, legacy]);
export function reminderDue(data: z.infer<typeof current>, now = Date.now()) {
  const period = data[data.lang].reminder;
  return (
    period > 0 &&
    now >= data.snooze &&
    now >= (data.lastExport || data.since) + period * 86400000
  );
}
export type Data = z.infer<typeof schema>;
function seed(lang: Lang): Book {
  const sets = packs.map(([name], i) => ({ name, id: "pack-" + i, pack: i }));
  const words = packs.flatMap((p, i) =>
    p[3].split("\n").map((row, j) => {
      const [en, es, ru, exEn, exEs] = row.split("|");
      return {
        example:
          (lang === "en" ? exEn : exEs) ??
          exampleOf(lang, lang === "en" ? en : es),
        term: lang === "en" ? en : es,
        id: "w-" + i + "-" + j,
        ru: ru.split("/"),
        sets: [sets[i].id],
        stage: 0,
        due: 0,
      };
    }),
  );
  return {
    words,
    sets,
    days: {},
    lessons: [],
    english: false,
    light: false,
    goal: 50,
    reminder: 7,
    prefs: structuredClone(defaults),
  };
}
export const initial: Data = {
  version: 2,
  lang: "en",
  since: Date.now(),
  lastExport: 0,
  snooze: 0,
  en: seed("en"),
  es: seed("es"),
};
export const storageKey = "voca-study-v1";
export const deckName = (s: Deck, t: T) =>
  s.pack == null ? s.name : t(packs[s.pack][0], packs[s.pack][1]);
export const dateKey = (d = new Date()) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
export function shifted(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
}
export function streak(b: Book) {
  let n = 0,
    start = b.days[dateKey()]?.right ? 0 : 1;
  while (b.days[dateKey(shifted(-n - start))]?.right) n++;
  return n;
}
const knownStage = 4;
export function markKnown(w: Word, now = Date.now()) {
  return { ...w, stage: knownStage, due: now + 7 * 86400000 };
}
export function status(w: Word, now = Date.now()) {
  if (!w.stage) return "new";
  if (w.due <= now) return "due";
  return w.stage >= knownStage ? "known" : "learning";
}
export const labels = (t: T) => ({
  new: t("Новые", "New"),
  learning: t("В процессе", "Learning"),
  due: t("Повторить", "Review"),
  known: t("Выучено", "Learned"),
});
export const grade = (
  w: Word,
  correct: boolean,
  now = Date.now(),
  attempt?: Attempt,
) => updateMemory(w, correct, now, attempt);
export function record(
  b: Book,
  correct: boolean,
  wordId?: string,
  lesson?: string,
  attempt?: Attempt,
): Book {
  const k = dateKey(),
    d = b.days[k] ?? { right: 0, total: 0 };
  const skill = attempt && b.extra?.skills?.[attempt.mode];
  return {
    ...b,
    extra: attempt
      ? {
          ...b.extra,
          skills: {
            ...b.extra?.skills,
            [attempt.mode]: {
              right: (skill?.right ?? 0) + Number(correct),
              total: (skill?.total ?? 0) + 1,
            },
          },
        }
      : b.extra,
    words: wordId
      ? b.words.map((w) =>
          w.id === wordId ? grade(w, correct, Date.now(), attempt) : w,
        )
      : b.words,
    days: {
      ...b.days,
      [k]: { total: d.total + 1, right: d.right + Number(correct) },
    },
    lessons:
      lesson && !b.lessons.includes(lesson)
        ? [...b.lessons, lesson]
        : b.lessons,
  };
}
export function download(data: unknown) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(
      [typeof data === "string" ? data : JSON.stringify(data, null, 2)],
      { type: "application/json" },
    ),
  );
  a.download = "voca-" + dateKey() + ".json";
  a.hidden = true;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export function speak(s: string, lang: Lang, t: T, preferred?: string) {
  if (!window.speechSynthesis)
    return notify(t("Озвучка недоступна", "Audio unavailable"));
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(s);
  const code = preferred?.startsWith(lang + "-")
    ? preferred
    : lang === "en"
      ? "en-US"
      : "es-ES";
  const voices = speechSynthesis
    .getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith(lang));
  const matches = voices.filter(
    (v) => v.lang.replace("_", "-").toLowerCase() === code.toLowerCase(),
  );
  const voice =
    matches.find((v) => v.localService) ??
    matches[0] ??
    voices.find((v) => v.localService);
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? code;
  u.rate = 0.88;
  u.onerror = (e) => {
    if (!["interrupted", "canceled"].includes(e.error))
      notify(
        t(
          "Проверьте системные голоса и подключение",
          "Check system voices and connection",
        ),
      );
  };
  speechSynthesis.speak(u);
}
export type Props = {
  data: Data;
  b: Book;
  t: T;
  save: (b: Book) => boolean;
  update: (data: Data) => boolean;
};

export function dailyWords(b: Book) {
  if (!b.level) return b.words;
  const allowed = new Set(
    b.sets
      .filter(
        (s) =>
          s.pack == null ||
          levels.indexOf(packs[s.pack][2] as (typeof levels)[number]) <=
            levels.indexOf(b.level as (typeof levels)[number]),
      )
      .map((s) => s.id),
  );
  return b.words.filter(
    (w) =>
      !w.sets.length ||
      w.sets.some((id) => allowed.has(id)) ||
      status(w) === "due",
  );
}
