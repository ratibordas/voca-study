import { motion } from "motion/react";
import {
  streak,
  dateKey,
  deckName,
  status,
  levels,
  type Book,
  type Lang,
  type T,
  type Props,
} from "./model";
import { recall, errorSummary } from "./memory";
import { courses } from "./lessons";
import { library } from "./library";
import { scenes } from "./scenes";
import { packs } from "./vocab";
import { argentina } from "./argentina";
import { modes, type Session, type Mode } from "./practice";
type Award = NonNullable<NonNullable<Book["extra"]>["awards"]>[number];
type Level = (typeof levels)[number];
export function milestone(
  prev: Book,
  b: Book,
  s: Session,
  lang: Lang,
  finished: boolean,
  perfect: boolean,
  t: T,
): Book {
  const extra = { ...b.extra },
    awards = [...(extra.awards ?? [])];
  const add = (kind: Award["kind"], key: string, title: string) => {
    const id = kind + "-" + key;
    if (!awards.some((x) => x.id === id))
      awards.unshift({ kind, id, title: title.slice(0, 220), at: Date.now() });
  };
  const days = streak(b);
  if (days && days % 7 === 0 && days > streak(prev))
    add("streak", dateKey(), String(days));
  if (finished && s.plan && extra.program) {
    const today = dateKey(),
      p = extra.program,
      done = p.history[today] ?? [];
    if (!done.includes(s.plan))
      extra.program = {
        ...p,
        history: { ...p.history, [today]: [...done, s.plan] },
      };
  }
  if (finished && perfect && s.lesson) {
    const id = s.lesson.id;
    if (s.form) {
      const forms = extra.tracks?.[id] ?? [];
      if (!forms.includes(s.form))
        extra.tracks = { ...extra.tracks, [id]: [...forms, s.form] };
    }
    if (!prev.lessons.includes(id)) {
      add("lesson", id, s.title);
      for (const group of [courses[lang], scenes[lang], library(lang)]) {
        const level = group.find((x) => x.id === id)?.level;
        if (
          level &&
          group
            .filter((x) => x.level === level)
            .every((x) => b.lessons.includes(x.id))
        )
          add(
            "course",
            group[0].id + level,
            level +
              " · " +
              (group === courses[lang]
                ? t("Грамматика", "Grammar")
                : id.startsWith("story-")
                  ? t("Чтение", "Reading")
                  : t("Ситуации", "Situations")),
          );
      }
      if (
        id.startsWith("ar-") &&
        argentina.every((x) => b.lessons.includes(x.id))
      )
        add("course", "ar", "🇦🇷 Argentina");
    }
  }
  if (prev.words !== b.words)
    for (const set of b.sets) {
      const ws = b.words.filter((x) => x.sets.includes(set.id));
      if (
        ws.length &&
        ws.every((x) => status(x) === "known") &&
        prev.words.some((x) => x.sets.includes(set.id) && status(x) !== "known")
      )
        add("set", set.id, deckName(set, t));
    }
  if (
    finished &&
    s.exam &&
    s.exam !== "placement" &&
    b.reports?.[0]?.scores.reduce((a, x) => a + x.right, 0)! >= 16
  ) {
    add("level", s.exam, s.exam);
    const next = levels[levels.indexOf(s.exam) + 1];
    if (next && extra.program?.level === s.exam)
      extra.program = { ...extra.program, level: next };
  }
  return { ...b, extra: { ...extra, awards: awards.slice(0, 2000) } };
}
function Cat({ big = false }: { big?: boolean }) {
  return (
    <motion.svg
      width={big ? 136 : 56}
      viewBox="0 0 130 108"
      aria-hidden
      initial={{ y: 14, scale: 0.6 }}
      animate={{ y: 0, scale: 1 }}
      transition={{ type: "spring", bounce: 0.55 }}
    >
      <circle cx="65" cy="57" r="49" fill="#b5a2fa" />
      <path
        d="M28 59L29 19Q30 15 34 17L52 31Q65 26 78 31L97 17Q102 14 102 23L101 60Q107 87 65 89Q24 87 28 59"
        fill="#333048"
      />
      <path d="M39 32L46 38L38 43M93 32L85 38L94 43" fill="#ffb4c9" />
      <path
        d="M43 55q6-11 12 0m20 0q6-11 12 0M57 67q4 7 8 0q4 7 8 0"
        fill="none"
        stroke="white"
        strokeLinecap="round"
        strokeWidth="3.4"
      />
      <path d="M60 61h10l-5 6" fill="#ffadc4" />
      <motion.g
        initial={{ rotate: -12 }}
        animate={{ rotate: [-12, 6, -4, 0] }}
        transition={{ duration: 0.9 }}
      >
        <path
          d="M65 65l7 13 16 3-12 11 3 15-14-7-14 7 3-15-12-11 16-3Z"
          fill="#ffc457"
        />
        <g fill="#433d60">
          <ellipse cx="43" cy="87" rx="11" ry="10" />
          <ellipse cx="87" cy="87" rx="11" ry="10" />
        </g>
      </motion.g>
      <path
        fill="#ffcd58"
        d="M15 30l4 10 9 3-9 3-4 10-4-10-9-3 9-3zM112 5l3 8 9 3-9 3-3 9-3-9-8-3 8-3z"
      />
    </motion.svg>
  );
}
const title = (a: Award, t: T) =>
  ({
    lesson: t("Урок пройден", "Lesson passed"),
    set: t("Набор выучен", "Set mastered"),
    level: t("Уровень подтверждён", "Level passed"),
    streak: t("Дней подряд", "Day streak"),
    course: t("Курс завершён", "Course complete"),
  })[a.kind] +
  " · " +
  a.title;
export function Medal({ b, t }: { b: Book; t: T }) {
  const award = b.extra?.awards?.find(
    (a) => a.kind !== "lesson" && Date.now() - a.at < 7 * 86400000,
  );
  return award ? (
    <div className="medal row">
      <Cat />
      <b>{title(award, t)}</b>
    </div>
  ) : null;
}
export function Celebration({
  award,
  b,
  t,
  lang,
}: {
  award: Award;
  b: Book;
  t: T;
  lang: Lang;
}) {
  const level = award.title as Level;
  const count = (items: { id: string; level: string }[]) =>
    items.filter((x) => x.level === level && b.lessons.includes(x.id)).length;
  const sets = b.sets.filter(
    (x) => x.pack !== undefined && packs[x.pack][2] === level,
  );
  return (
    <div className="celebration">
      <Cat big />
      <h2>{title(award, t)}</h2>
      {award.kind === "level" && (
        <p>
          {t("Выучено слов", "Words learned")} ·{" "}
          {
            b.words.filter(
              (w) => w.stage >= 4 && sets.some((x) => w.sets.includes(x.id)),
            ).length
          }{" "}
          · {t("Темы", "Topics")} · {count(courses[lang])} ·{" "}
          {t("Тексты", "Texts")} · {count(library(lang))} ·{" "}
          {t("Ситуации", "Situations")} · {count(scenes[lang])}
        </p>
      )}
    </div>
  );
}
export function Analytics({ p: { b, t } }: { p: Props }) {
  const seen = b.words.filter((w) => w.extra?.memory?.card);
  const weak = seen
    .filter((w) => w.extra!.memory!.errors)
    .sort((x, y) => recall(x) - recall(y))
    .slice(0, 8);
  return (
    <section className="panel">
      <details>
        <summary>{t("Память и навыки", "Memory and skills")} · FSRS</summary>
        <p>
          {t("С оценкой памяти", "With memory data")} · {seen.length} ·{" "}
          {t("К повторению за 24 ч", "Due within 24h")} ·{" "}
          {
            b.words.filter((x) => x.stage && x.due <= Date.now() + 86400000)
              .length
          }
        </p>
        {seen.length > 0 && (
          <p>
            {t(
              "Средняя вероятность вспомнить сейчас",
              "Mean estimated recall now",
            )}{" "}
            ≈{" "}
            {Math.round(
              (100 * seen.reduce((sum, x) => sum + recall(x), 0)) / seen.length,
            )}
            %
          </p>
        )}
        {Object.entries(b.extra?.skills ?? {}).map(([id, s]) => (
          <div className="row" key={id}>
            <span>
              {modes(t)[id as Mode]?.[0] ??
                (
                  {
                    grammar: t("Грамматика", "Grammar"),
                    reading: t("Чтение", "Reading"),
                    restore: t("Порядок", "Order"),
                    verb: t("Глаголы", "Verbs"),
                    hear: t("Диктант", "Dictation"),
                  } as Record<string, string>
                )[id] ??
                id}
            </span>
            <progress value={s.right} max={s.total || 1} />
            <small>
              {s.right}/{s.total}
            </small>
          </div>
        ))}
        {weak.map((x) => (
          <p key={x.id}>
            <b>{x.term}</b> · {Math.round(100 * recall(x))}% ·{" "}
            {errorSummary(x, t)}
          </p>
        ))}
      </details>
      {!!b.extra?.awards?.length && (
        <details>
          <summary>
            {t("Достижения", "Milestones")} · {b.extra.awards.length}
          </summary>
          {b.extra.awards.slice(0, 25).map((a) => (
            <p key={a.id}>
              {new Date(a.at).toLocaleDateString()} · {title(a, t)}
            </p>
          ))}
        </details>
      )}
    </section>
  );
}
