import { useState } from "react";
import { ArrowUpRight, Check, BookOpen, Compass } from "lucide-react";
import {
  levels,
  status,
  dateKey,
  type Book,
  type Props,
  type Lang,
  type T,
} from "./model";
import { practice, type Session } from "./practice";
import { readingLevel, library, storyQuiz, type Story } from "./library";
import { courses } from "./lessons";
import { argentina } from "./argentina";
import { exam, readLesson, structures } from "./study";
import { Audio, Modal } from "./ui";
import { Picker } from "./Controls";
import { packs } from "./vocab";
type View = { p: Props; run: (session: Session) => void };
type Plan = NonNullable<NonNullable<Book["extra"]>["program"]>;
const focusNames = (t: T) => ({
  balanced: t("Всего понемногу", "Balanced"),
  words: t("Словарь", "Words"),
  grammar: t("Грамматика", "Grammar"),
  reading: t("Чтение", "Reading"),
  argentina: "🇦🇷 Argentina",
});
export function itinerary(b: Book, lang: Lang, t: T, plan: Plan) {
  const { level, minutes, focus } = plan;
  const due = b.words.filter((w) => status(w) === "due");
  const packIds = b.sets
    .filter((s) => s.pack === undefined || packs[s.pack][2] === level)
    .map((s) => s.id);
  const words = b.words.filter(
    (w) => !w.sets.length || w.sets.some((x) => packIds.includes(x)),
  );
  const skills = b.extra?.skills;
  const weak = (["type", "choice", "reverse", "translate"] as const)
    .filter((k) => (skills?.[k]?.total ?? 0) >= 3)
    .sort(
      (x, y) =>
        skills![x].right / skills![x].total -
        skills![y].right / skills![y].total,
    )[0];
  const n = minutes === 5 ? 5 : 10;
  const grammar = courses[lang].filter((x) => x.level === level);
  const texts = library(lang).filter((x) => x.level === level);
  function pick<L extends { id: string }>(list: L[]) {
    return (
      list.find(
        (x) =>
          (b.results?.[x.id]?.due ?? Infinity) <= Date.now() &&
          (b.results?.[x.id]?.right ?? 0) < (b.results?.[x.id]?.total ?? 0),
      ) ??
      list.find((x) => !b.lessons.includes(x.id)) ??
      list
        .slice()
        .sort(
          (a, c) =>
            (b.results?.[a.id]?.due ?? 0) - (b.results?.[c.id]?.due ?? 0),
        )[0]
    );
  }
  const l = pick(grammar),
    story = pick(texts),
    ar = pick(argentina);
  const options = [
    {
      id: "review",
      name: t("Повторить по сроку", "Due for review") + " · " + due.length,
      ok: !!due.length,
      go: () => practice("mix", due, lang, t, n),
    },
    {
      id: "words",
      name: t("Слова", "Words") + " · " + level,
      ok: !!words.length,
      go: () => practice("mix", words, lang, t, n),
    },
    {
      id: "grammar",
      name: l.title,
      ok: true,
      go: () => structures(l, t, "choice"),
    },
    {
      id: "reading",
      name: story.title,
      ok: true,
      go: () => storyQuiz(story, lang, t),
    },
    {
      id: "argentina",
      name: "🇦🇷 " + ar.title,
      ok: lang === "es" && focus === "argentina",
      go: () => readLesson(ar),
    },
    {
      id: "weak",
      name: t("Работа над ошибками", "Error practice"),
      ok: !!weak && !!b.words.some((w) => w.extra?.memory?.errors),
      go: () =>
        practice(
          weak,
          b.words.filter((w) => w.extra?.memory?.errors),
          lang,
          t,
          n,
        ),
    },
    {
      id: "exam",
      name: t("Проверить уровень", "Test yourself") + " · " + level,
      ok: grammar.every((x) => b.lessons.includes(x.id)),
      go: () => exam(lang, level, t),
    },
  ];
  const order = [
    "review",
    focus,
    "exam",
    "weak",
    "words",
    "grammar",
    "reading",
  ];
  const done = plan.history[dateKey()] ?? [];
  const count = minutes === 5 ? 2 : minutes === 10 ? 3 : 5;
  return {
    done,
    tasks: options
      .filter((x) => x.ok && !done.includes(x.id))
      .sort((a, c) => order.indexOf(a.id) - order.indexOf(c.id))
      .slice(0, Math.max(0, count - done.length)),
  };
}
export function Program({ p, run, nav }: View & { nav: (i: number) => void }) {
  const {
      b,
      t,
      data: { lang },
      save,
    } = p,
    plan = b.extra?.program;
  const suggestion = b.reports?.find((x) => x.exam === "placement")?.suggested;
  const [custom, edit] = useState(!plan);
  const [level, set] = useState<Plan["level"]>(
    plan?.level || suggestion || b.level || "A1",
  );
  const [focus, aim] = useState<Plan["focus"]>(plan?.focus ?? "balanced");
  const [minutes, time] = useState<Plan["minutes"]>(plan?.minutes ?? 10);
  const { done, tasks } = plan
    ? itinerary(b, lang, t, plan)
    : { done: [], tasks: [] };
  const names = focusNames(t);
  return (
    <>
      <div className="row between wrap">
        <h1>{t("Моя программа", "My plan")}</h1>
        <button onClick={() => nav(2)}>
          {t("Свободная тренировка", "Free practice")}{" "}
          <ArrowUpRight size={16} />
        </button>
      </div>
      {custom || !plan ? (
        <section className="panel stack">
          <h2>{t("Составим план", "Build your plan")}</h2>
          <p>
            {t(
              "Сначала повторим забывающееся. Затем подберём занятия по цели и истории ошибок.",
              "Review due words first, then follow your focus and practice weaker skills.",
            )}
          </p>
          <div className="row wrap">
            <Picker
              label={t("Стартовый уровень", "Starting level")}
              value={level}
              options={levels.map((x) => [x, x])}
              change={(v) => set(v as typeof level)}
            />
            <button onClick={() => run(exam(lang, "placement", t))}>
              {t("Оценить уровень", "Check my level")}
            </button>
            {suggestion && (
              <button onClick={() => set(suggestion)}>
                {t("По тесту", "Suggested")} · {suggestion}
              </button>
            )}
          </div>
          <div className="row wrap">
            {Object.entries(names)
              .filter(([id]) => id !== "argentina" || lang === "es")
              .map(([id, name]) => (
                <button
                  key={id}
                  className={focus === id ? "primary" : ""}
                  onClick={() => aim(id as typeof focus)}
                >
                  {name}
                </button>
              ))}
          </div>
          <div className="row wrap">
            {([5, 10, 20] as const).map((x) => (
              <button
                key={x}
                className={minutes === x ? "primary" : ""}
                onClick={() => time(x)}
              >
                ~{x} {t("мин", "min")}
              </button>
            ))}
          </div>
          <div className="row">
            <button
              className="primary"
              onClick={() => {
                if (
                  save({
                    ...b,
                    extra: {
                      ...b.extra,
                      program: {
                        level,
                        minutes,
                        focus,
                        start: plan?.start ?? Date.now(),
                        history: plan?.history ?? {},
                      },
                    },
                  })
                )
                  edit(false);
              }}
            >
              {t("Сохранить план", "Save plan")}
            </button>
            {plan && (
              <button onClick={() => edit(false)}>
                {t("Отмена", "Cancel")}
              </button>
            )}
          </div>
        </section>
      ) : (
        <>
          <div
            className={"pathCard " + (plan.focus === "argentina" ? "arg" : "")}
          >
            <div className="stack">
              <small>
                {plan.level} · {names[plan.focus]} · ~{plan.minutes}{" "}
                {t("мин", "min")}
              </small>
              <h2>
                {tasks.length
                  ? t("Сегодня", "Today")
                  : t("План выполнен!", "Plan complete!")}{" "}
                · {done.length}/{done.length + tasks.length}
              </h2>
              <progress
                value={done.length}
                max={Math.max(1, done.length + tasks.length)}
              />
              <button onClick={() => edit(true)}>
                {t("Изменить план", "Edit plan")}
              </button>
            </div>
            <img
              src={plan.focus === "argentina" ? "./andes.svg" : "./books.svg"}
              alt=""
            />
          </div>
          <div className="lessonGrid">
            {tasks.map((task, i) => (
              <button
                className="course panel"
                key={task.id}
                onClick={() => run({ ...task.go(), plan: task.id })}
              >
                <b>{i + done.length + 1}</b>
                <div>
                  <small>
                    {names[task.id as keyof typeof names] ??
                      t("Практика", "Practice")}
                  </small>
                  <h3>{task.name}</h3>
                </div>
                <ArrowUpRight />
              </button>
            ))}
          </div>
          <p>
            {t("Дней с заданиями", "Active days")} ·{" "}
            {Object.keys(plan.history).length} · {t("Выполнено", "Completed")}{" "}
            {Object.values(plan.history).flat().length}
          </p>
          <div className="row wrap">
            <button onClick={() => nav(3)}>
              <Compass />
              {t("Курсы и тесты", "Courses & tests")}
            </button>
            <button onClick={() => nav(6)}>
              <BookOpen />
              {t("Библиотека", "Library")}
            </button>
          </div>
        </>
      )}
    </>
  );
}
export function Library({
  p,
  run,
  initialStory,
}: View & { initialStory?: string }) {
  const {
    t,
    b,
    data: { lang },
  } = p;
  const [story, read] = useState<Story | undefined>(() =>
    library(lang).find((x) => x.id === initialStory),
  );
  const [level, set] = useState(story?.level || readingLevel(b)),
    [term, find] = useState(""),
    [fresh, filter] = useState(false);
  const list = library(lang).filter(
    (x) =>
      (term
        ? (x.title + " " + x.text).toLowerCase().includes(term.toLowerCase())
        : x.level === level) &&
      (!fresh || !b.lessons.includes(x.id)),
  );
  return (
    <>
      <h1>{t("Библиотека", "Library")}</h1>
      <div className="row wrap catalogTools">
        {levels.map((x) => (
          <button
            key={x}
            onClick={() => {
              set(x);
              find("");
            }}
            className={!term && x === level ? "primary" : ""}
          >
            {x}
          </button>
        ))}
        <label className="row">
          <input
            type="checkbox"
            checked={fresh}
            onChange={() => filter(!fresh)}
          />
          {t("Непройденные", "Unfinished")}
        </label>
        <input
          type="search"
          className="push"
          value={term}
          placeholder={t("Поиск по 100 текстам", "Search 100 texts")}
          onChange={(e) => find(e.target.value)}
        />
      </div>
      <div className="lessonGrid">
        {list.map((x) => (
          <button className="course panel" key={x.id} onClick={() => read(x)}>
            <b>{b.lessons.includes(x.id) ? <Check /> : x.level}</b>
            <div>
              <h3>{x.title}</h3>
              <span>{x.text}</span>
            </div>
            <ArrowUpRight />
          </button>
        ))}
      </div>
      {!list.length && <p>{t("Ничего не найдено", "No results")}</p>}
      {story && (
        <Modal title={story.title} close={() => read(undefined)} wide>
          <p className="passage">
            {story.text} <Audio lang={lang} text={story.text} t={t} />
          </p>
          <div className="row wrap">
            {[false, true].map((audio) => (
              <button
                key={String(audio)}
                className={audio ? "" : "primary"}
                onClick={() => {
                  run(storyQuiz(story, lang, t, audio));
                  read(undefined);
                }}
              >
                {audio
                  ? t("С диктантом", "Include dictation")
                  : t("К упражнениям", "Practice text")}
              </button>
            ))}
          </div>
        </Modal>
      )}
    </>
  );
}
