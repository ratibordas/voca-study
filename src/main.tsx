import { Preferences } from "./Preferences";
import { dailyWords, levels } from "./model";
import { Verbs } from "./Verbs";
import { XP } from "./model";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  BookMarked,
  ChartNoAxesColumn,
  CheckCircle2,
  ChevronDown,
  Dumbbell,
  House,
  Moon,
  Play,
  Settings,
  Sun,
  ChevronRight,
} from "lucide-react";
import "@fontsource-variable/manrope/index.css";
import "./styles.css";
import {
  initial,
  schema,
  storageKey,
  status,
  labels,
  download,
  languages,
  dateKey,
  shifted,
  type Data,
  type T,
  type Word,
  type Props,
} from "./model";
import { Dashboard, Modes, Sets, Week } from "./Dashboard";
import { Backup, Dictionary, SetSelect } from "./Dictionary";
import { Reading } from "./Reading";
import { Quiz } from "./Quiz";
import { practice, grammar, type Session } from "./practice";
import { Modal } from "./ui";
import { courses, type Lesson } from "./lessons";
let previous: string | null = null;
function load() {
  try {
    previous = localStorage.getItem(storageKey);
    return previous === null ? initial : schema.parse(JSON.parse(previous));
  } catch {
    return null;
  }
}
const stored = load();
function App() {
  const [data, set] = useState<Data>(stored ?? initial),
    [page, show] = useState(data.prefs.start),
    [deck, change] = useState("");
  const [settings, config] = useState(false),
    [session, run] = useState<Session>(),
    [selection, select] = useState<Word[]>();
  const [limit, size] = useState(10),
    [review, only] = useState(false),
    [revision, reload] = useState(0);
  const t: T = (ru, en) => (data.english ? en : ru);
  const lang = data.lang,
    b = data[lang];
  useEffect(() => {
    document.documentElement.lang = t("ru", "en");
    document.documentElement.className = data.light ? "light" : "";
    document.documentElement.style.fontSize =
      (15 * data.prefs.font) / 100 + "px";
    document.documentElement.classList.toggle("compact", data.prefs.compact);
    document.documentElement.classList.toggle("still", data.prefs.still);
  }, [data.light, data.english, data.prefs]);
  useEffect(() => {
    const timer = setInterval(() => reload((n) => n + 1), 30000);
    return () => clearInterval(timer);
  }, []);
  if (!stored)
    return (
      <main>
        Не удалось прочитать словарь. Проверь доступ к хранилищу. / Could not
        read dictionary. Check storage access.
        <Backup
          data={data}
          b={b}
          update={update}
          t={(a, b) => a + " / " + b}
          save={() => false}
          recovery
        />
        {previous && (
          <button onClick={() => download(previous)}>
            Скачать исходные данные / Download raw data
          </button>
        )}
      </main>
    );
  function update(next: Data) {
    try {
      if (localStorage.getItem(storageKey) !== previous) {
        alert(
          t(
            "Данные изменены в другой вкладке. Обнови страницу.",
            "Data changed in another tab. Reload the page.",
          ),
        );
        return false;
      }
      const raw = JSON.stringify(next);
      localStorage.setItem(storageKey, raw);
      previous = raw;
      set(next);
      return true;
    } catch {
      alert(
        t(
          "Не удалось записать изменения. Проверь свободное место и скачай копию.",
          "Could not save. Check free space and export a backup.",
        ),
      );
      return false;
    }
  }
  const p: Props = {
    data,
    b,
    t,
    save: (book) => update({ ...data, [lang]: book }),
    update,
  };
  function nav(n: number, id = "") {
    show(n);
    change(id);
    only(false);
    window.scrollTo(0, 0);
  }
  const titles = [
    t("Главная", "Home"),
    t("Словарь", "Dictionary"),
    t("Тренировки", "Practice"),
    t("Курсы", "Courses"),
    t("Прогресс", "Progress"),
  ];
  const words = b.words.filter(
    (w) => (!deck || w.sets.includes(deck)) && (!review || status(w) === "due"),
  );
  function begin(s: Session) {
    if (!s.items.length) return;
    select(undefined);
    run(s);
  }
  return (
    <>
      <header>
        <div className="bar">
          <button className="brand" onClick={() => nav(0)}>
            <img src="./voca.svg" width={38} alt="" />
            Voca
          </button>
          <nav>
            {titles.map((s, i) => {
              const Icon = [
                House,
                BookMarked,
                Dumbbell,
                BookOpen,
                ChartNoAxesColumn,
              ][i];
              return (
                <button
                  key={i}
                  className={i === page ? "active" : ""}
                  onClick={() => nav(i)}
                >
                  <Icon size={19} />
                  {s}
                </button>
              );
            })}
          </nav>
          <div className="row tools">
            <label className="language">
              <span>{lang === "en" ? "🇬🇧" : "🇪🇸"}</span>
              <b>
                {lang === "en"
                  ? t("Английский", "English")
                  : t("Испанский", "Spanish")}
              </b>
              <ChevronDown size={16} />
              <select
                aria-label={t("Изучаемый язык", "Study language")}
                value={lang}
                onChange={(e) => {
                  if (update({ ...data, lang: e.target.value as Data["lang"] }))
                    nav(page);
                }}
              >
                {languages.map((v) => (
                  <option key={v} value={v}>
                    {v === "en"
                      ? t("Английский", "English")
                      : t("Испанский", "Spanish")}
                  </option>
                ))}
              </select>
            </label>
            <button
              title={t("Сменить тему", "Switch theme")}
              className="icon"
              onClick={() => update({ ...data, light: !data.light })}
            >
              {data.light ? <Moon /> : <Sun />}
            </button>
            <button
              className="icon"
              title={t("Настройки", "Settings")}
              onClick={() => config(true)}
            >
              <Settings />
            </button>
          </div>
        </div>
      </header>
      <main key={page + lang} data-tick={revision}>
        {page === 0 && (
          <Dashboard
            p={p}
            nav={nav}
            settings={() => config(true)}
            choose={(m) =>
              begin(practice(m, m === "mix" ? dailyWords(b) : b.words, lang, t))
            }
          />
        )}
        {page === 1 &&
          (deck === "*" ? (
            <>
              <div className="row between">
                <h1>{t("Мои наборы", "My sets")}</h1>
                <button onClick={() => change("")}>
                  {t("Словарь", "Dictionary")}
                </button>
              </div>
              <section>
                <Sets t={t} b={b} open={change} />
              </section>
            </>
          ) : (
            <Dictionary p={p} deck={deck} change={change} start={select} />
          ))}
        {page === 2 && (
          <>
            <h1>{titles[2]}</h1>
            <section className="row wrap">
              <SetSelect b={b} t={t} value={deck} change={change} />
              <Length />
              <label className="row">
                <input
                  type="checkbox"
                  checked={review}
                  onChange={(e) => only(e.target.checked)}
                />
                {t("Только повторение", "Due only")}
              </label>
              <small>
                {t("Доступно", "Available")} · {words.length}
              </small>
            </section>
            <Modes
              t={t}
              words={words}
              choose={(m) => begin(practice(m, words, lang, t, limit))}
            />
            <Reading p={p} run={begin} />
          </>
        )}
        {page === 3 && <Courses p={p} run={begin} />}
        {page === 4 && (
          <Progress
            p={p}
            review={() => {
              nav(2);
              only(true);
            }}
          />
        )}
      </main>
      {settings && (
        <Modal title={t("Настройки", "Settings")} close={() => config(false)}>
          <div className="stack">
            <label>
              {t("Язык интерфейса", "Interface language")}
              <select
                value={Number(data.english)}
                onChange={(e) =>
                  update({ ...data, english: e.target.value === "1" })
                }
              >
                <option value="0">Русский</option>
                <option value="1">English</option>
              </select>
            </label>
            <label>
              {t("Цель на день", "Daily goal")}
              <select
                value={data.goal}
                onChange={(e) =>
                  update({
                    ...data,
                    goal: Number(e.target.value) as Data["goal"],
                  })
                }
              >
                {[25, 50, 100, 200].map((v) => (
                  <option key={v} value={v}>
                    {v} XP
                  </option>
                ))}
              </select>
            </label>
            <p>
              {t(
                `За верный ответ даётся ${XP} XP. Серия растёт за каждый день с верным ответом.`,
                `Each correct answer earns ${XP} XP. One correct answer a day keeps the streak going.`,
              )}
            </p>
            <Preferences p={p} titles={titles} />
            <h3>{t("Резервная копия", "Backup")}</h3>
            <p>
              {t(
                "Данные хранятся только в этом браузере. JSON содержит оба словаря, наборы, тексты, настройки и прогресс. Импорт заменит текущие данные.",
                "Data stays in this browser. JSON includes both dictionaries, sets, texts, preferences and progress. Import replaces current data.",
              )}
            </p>
            <Backup {...p} />
          </div>
        </Modal>
      )}
      {selection && (
        <Modal
          title={t("Тренировать", "Practice") + " · " + selection.length}
          close={() => select(undefined)}
          wide
        >
          <Length />
          <Modes
            words={selection}
            t={t}
            choose={(m) => begin(practice(m, selection, lang, t, limit))}
          />
        </Modal>
      )}
      {session && (
        <Quiz {...p} session={session} close={() => run(undefined)} />
      )}
    </>
  );
  function Length() {
    return (
      <select
        aria-label={t("Размер тренировки", "Practice length")}
        value={limit}
        onChange={(e) => size(+e.target.value)}
      >
        {[5, 10, 20, 50, 100000].map((n) => (
          <option key={n} value={n}>
            {n === 100000 ? t("Все", "All") : t("До ", "Up to ") + n}
          </option>
        ))}
      </select>
    );
  }
}
function Courses({ p, run }: { p: Props; run: (s: Session) => void }) {
  const { t, data, b } = p;
  const [level, choose] = useState(b.level || "A1"),
    [lesson, open] = useState<Lesson>();
  const list = courses[data.lang].filter((l) => l.level === level);
  return (
    <>
      <h1>
        {t("Курсы", "Courses")} · {data.lang === "en" ? "English" : "Español"}
      </h1>
      <section className="row wrap">
        {levels.map((l) => (
          <button
            key={l}
            className={l === level ? "primary" : ""}
            onClick={() => choose(l)}
          >
            {l}
          </button>
        ))}
      </section>
      <h2>
        {t("Грамматика", "Grammar")} ·{" "}
        {list.filter((l) => b.lessons.includes(l.id)).length}/{list.length}
      </h2>
      {list.map((l, i) => (
        <button key={l.id} className="panel course" onClick={() => open(l)}>
          <b>{b.lessons.includes(l.id) ? <CheckCircle2 /> : i + 1}</b>
          <div>
            <h3>{l.title}</h3>
            <span>{t(l.ru, l.en)}</span>
          </div>
          <ChevronRight />
        </button>
      ))}
      <Verbs lang={data.lang} t={t} run={run} />
      {lesson && (
        <Modal title={lesson.title} close={() => open(undefined)}>
          <p>{t(lesson.ru, lesson.en)}</p>
          <h3>
            {lesson.items[0].question.replace("_", lesson.items[0].answers[0])}
          </h3>
          <p>
            {t(
              "Для зачёта ответь на все вопросы без ошибок.",
              "Get every answer right in one round to pass.",
            )}
          </p>
          <button
            className="primary"
            onClick={() => {
              open(undefined);
              run(grammar(lesson, t));
            }}
          >
            <Play />
            {t("Начать", "Start")}
          </button>
        </Modal>
      )}
    </>
  );
}
function Progress({ p, review }: { p: Props; review: () => void }) {
  const { t, b } = p;
  const [period, range] = useState(7);
  const days = period
    ? Array.from(
        { length: period },
        (_, i) => b.days[dateKey(shifted(-i))],
      ).filter(Boolean)
    : Object.values(b.days);
  const sum = days.reduce(
    (a, d) => ({ total: a.total + d.total, right: a.right + d.right }),
    { total: 0, right: 0 },
  );
  return (
    <>
      <h1>{t("Прогресс", "Progress")}</h1>
      <section className="panel stack">
        <div className="row wrap">
          {[7, 30, 0].map((n) => (
            <button
              key={n}
              className={period === n ? "primary" : ""}
              onClick={() => range(n)}
            >
              {n ? n + t(" дней", " days") : t("Всё время", "All time")}
            </button>
          ))}
        </div>
        <h2>
          {sum.right * XP} XP · {sum.right} / {sum.total}{" "}
          {t("верно", "correct")}
        </h2>
        <Week b={b} t={t} />
      </section>
      <section className="panel stack">
        <h2>{t("Словарь", "Dictionary")}</h2>
        {Object.entries(labels(t)).map(([s, title]) => {
          const n = b.words.filter((w) => status(w) === s).length;
          return (
            <div key={s}>
              <div className="row between">
                {title}
                <b>{n}</b>
              </div>
              <progress value={n} max={b.words.length || 1} />
            </div>
          );
        })}
        <p>
          {t(
            "Интервалы повторения — 10 минут, 1, 3, 7, 14 и 30 дней. После четырёх этапов слово считается выученным до следующего повторения. Ошибки можно повторить сразу.",
            "Review after 10 minutes, 1, 3, 7, 14 and 30 days. After four stages, words count as learned until due again. Mistakes are due immediately.",
          )}
        </p>
        <button
          className="primary"
          disabled={!b.words.some((w) => status(w) === "due")}
          onClick={review}
        >
          {t("Повторить", "Review")}
        </button>
      </section>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js").catch(console.warn);
