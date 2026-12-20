import { Install, Reminder, Update } from "./Install";
import { prepare, snapshot, release } from "./backup";
import { Program, Library } from "./Program";
import { LayoutGrid, Compass, LibraryBig } from "lucide-react";
import { Analytics } from "./Milestones";
import { SelectionTools } from "./Selection";
import { Picker, Feedback } from "./Controls";
import { notify } from "./feedback";
import { MotionConfig, motion } from "motion/react";
import { exportData } from "./Dictionary";
import { reminderDue, type Book } from "./model";
import { Preferences } from "./Preferences";
import { dailyWords } from "./model";
import { Courses } from "./Courses";
import { ReportCard } from "./ReportCard";
import { XP } from "./model";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  BookMarked,
  ChartNoAxesColumn,
  HardDriveDownload,
  Dumbbell,
  House,
  Moon,
  Settings,
  Sun,
} from "lucide-react";
import "@fontsource-variable/manrope/index.css";
import "./styles.css";
import {
  initial,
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
import { practice, type Session } from "./practice";
import { Voice, Modal } from "./ui";

let previous: string | null = null;
function load() {
  try {
    previous = localStorage.getItem(storageKey);
    if (previous === null) return snapshot(initial);
    const copy = prepare(previous);
    if (copy.comparison > 0) return null;
    return copy.converted;
  } catch {
    return null;
  }
}
const stored = load();
function App() {
  const [data, set] = useState<Data>(stored ?? initial),
    [page, show] = useState(data[data.lang].prefs.start),
    [deck, change] = useState(""),
    [story, openStory] = useState("");
  const [menu, openMenu] = useState(false);
  const [filter, searchModes] = useState("");
  const [settings, config] = useState(false),
    [session, run] = useState<Session>(),
    [selection, select] = useState<Word[]>();
  const [limit, size] = useState(10),
    [review, only] = useState(false),
    [revision, reload] = useState(0);
  const t: T = (ru, en) => (b.english ? en : ru);
  const lang = data.lang,
    b = data[lang];
  useEffect(() => {
    document.documentElement.lang = t("ru", "en");
    const mq = matchMedia("(prefers-color-scheme: light)");
    const apply = () =>
      document.documentElement.classList.toggle(
        "light",
        b.prefs.extra?.autoTheme ? mq.matches : b.light,
      );
    apply();
    mq.addEventListener("change", apply);
    document.documentElement.style.fontSize = (15 * b.prefs.font) / 100 + "px";
    document.documentElement.classList.toggle("compact", b.prefs.compact);
    document.documentElement.classList.toggle("still", b.prefs.still);
    return () => mq.removeEventListener("change", apply);
  }, [b.light, b.english, b.prefs]);
  useEffect(() => {
    const timer = setInterval(() => reload((n) => n + 1), 30000);
    const refresh = () => reload((n) => n + 1);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  useEffect(() => {
    if (
      stored &&
      (previous === null ||
        JSON.parse(previous).version === 1 ||
        JSON.parse(previous).appVersion !== release)
    )
      update(stored);
  }, []);
  if (!stored)
    return (
      <main>
        <Feedback t={t} />
        Не удалось открыть данные. Возможно, их записала более новая Voca.
        Скачай исходный файл и импортируй его для проверки совместимости. /
        Could not open data. A newer version may have saved it. Download the raw
        file and import it to review compatibility.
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
        notify(
          t(
            "Данные изменены в другой вкладке. Обнови страницу.",
            "Data changed in another tab. Reload the page.",
          ),
        );
        return false;
      }
      const raw = JSON.stringify(snapshot(next));
      localStorage.setItem(storageKey, raw);
      previous = raw;
      set(next);
      return true;
    } catch {
      notify(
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
    openMenu(false);
    searchModes("");
    show(n);
    openStory(n === 6 ? id : "");
    change(n === 6 ? "" : id);
    only(false);
    window.scrollTo(0, 0);
  }
  const titles = [
    t("Главная", "Home"),
    t("Словарь", "Dictionary"),
    t("Тренировки", "Practice"),
    t("Курсы", "Courses"),
    t("Прогресс", "Progress"),
    t("Программа", "Plan"),
    t("Библиотека", "Library"),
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
    <MotionConfig reducedMotion={b.prefs.still ? "always" : "user"}>
      <Voice value={b.prefs.voice}>
        <Feedback t={t} />
        <header>
          <div className="bar">
            <button className="brand" onClick={() => nav(0)}>
              <img src="./voca.svg" width={38} alt="" />
              Voca
            </button>
            <nav>
              {(b.prefs.extra?.nav ?? [0, 1, 2, 3, 4]).map((i) => {
                const s = titles[i];
                const Icon = [
                  House,
                  BookMarked,
                  Dumbbell,
                  BookOpen,
                  ChartNoAxesColumn,
                  Compass,
                  LibraryBig,
                ][i];
                return (
                  <button
                    key={i}
                    className={i === page ? "active" : ""}
                    aria-current={i === page ? "page" : undefined}
                    onClick={() => nav(i)}
                  >
                    {i === page && (
                      <motion.span
                        layoutId="tab"
                        className="tabLine"
                        transition={{
                          type: "spring",
                          stiffness: 390,
                          damping: 32,
                        }}
                      />
                    )}
                    <Icon size={19} />
                    {s}
                  </button>
                );
              })}
            </nav>
            <div className="row tools">
              <Picker
                label={t("Изучаемый язык", "Study language")}
                value={lang}
                options={languages.map((l) => [
                  l,
                  l === "en"
                    ? t("🇬🇧 Английский", "🇬🇧 English")
                    : t("🇪🇸 Испанский", "🇪🇸 Spanish"),
                ])}
                change={(v) => {
                  const l = v as Data["lang"];
                  if (update({ ...data, lang: l })) {
                    size(10);
                    nav(data[l].prefs.start);
                  }
                }}
                trigger={
                  <>
                    <span>{lang === "en" ? "🇬🇧" : "🇪🇸"}</span>
                    <b>
                      {lang === "en"
                        ? t("Английский", "English")
                        : t("Испанский", "Spanish")}
                    </b>
                  </>
                }
              />
              <button
                title={t("Все разделы", "All sections")}
                className="icon"
                onClick={() => openMenu(true)}
              >
                <LayoutGrid />
              </button>
              <button
                title={t("Сменить тему", "Switch theme")}
                className="icon"
                onClick={() =>
                  p.save({
                    ...b,
                    light:
                      !document.documentElement.classList.contains("light"),
                    prefs: {
                      ...b.prefs,
                      extra: { ...b.prefs.extra, autoTheme: false },
                    },
                  })
                }
              >
                {b.light ? <Moon /> : <Sun />}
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
        <div className="updateInfo">
          <Update t={t} />
        </div>
        <motion.main
          key={page + lang}
          data-tick={revision}
          initial={{ opacity: 0, y: 7 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
        >
          <Reminder p={p} start={() => nav(5)} />
          {reminderDue(data) && (
            <aside className="backupNotice row wrap">
              <HardDriveDownload />
              <div>
                <b>{t("Пора скачать резервную копию", "Time for a backup")}</b>
                <p>
                  {t(
                    "В JSON войдут оба профиля.",
                    "Both profiles are included.",
                  )}
                </p>
              </div>
              <button
                className="primary push"
                onClick={() => exportData(data, update)}
              >
                {t("Скачать JSON", "Export JSON")}
              </button>
              <button
                onClick={() =>
                  update({ ...data, snooze: Date.now() + 86400000 })
                }
              >
                {t("Завтра", "Tomorrow")}
              </button>
            </aside>
          )}
          {page === 0 && (
            <Dashboard
              run={begin}
              p={p}
              nav={nav}
              settings={() => config(true)}
              choose={(m) =>
                begin(
                  practice(m, m === "mix" ? dailyWords(b) : b.words, lang, t),
                )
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
                <Length t={t} limit={limit} size={size} />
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
              <div className="row wrap catalogTools">
                <input
                  type="search"
                  placeholder={t("Найти тренировку", "Find exercise")}
                  value={filter}
                  onChange={(e) => searchModes(e.target.value)}
                />
                <button onClick={() => nav(6)}>
                  <LibraryBig />
                  {titles[6]}
                </button>
              </div>
              <Modes
                filter={filter}
                t={t}
                words={words}
                choose={(m) => begin(practice(m, words, lang, t, limit))}
              />
              <Reading p={p} run={begin} />
            </>
          )}
          {page === 5 && <Program nav={nav} p={p} run={begin} />}
          {page === 6 && <Library p={p} run={begin} initialStory={story} />}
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
        </motion.main>
        {menu && (
          <Modal
            title={t("Все разделы", "All sections")}
            close={() => openMenu(false)}
          >
            <div className="stack">
              {titles.map((name, i) => (
                <button
                  key={i}
                  className={page === i ? "primary" : ""}
                  onClick={() => nav(i)}
                >
                  {name}
                </button>
              ))}
            </div>
          </Modal>
        )}
        {settings && (
          <Modal title={t("Настройки", "Settings")} close={() => config(false)}>
            <div className="stack">
              <div className="profileBar">
                {lang === "en" ? "🇬🇧 English" : "🇪🇸 Español"} ·{" "}
                {t("Настройки профиля", "Profile settings")}
              </div>
              <label>
                {t("Язык интерфейса", "Interface language")}
                <Picker
                  label={t("Язык интерфейса", "Interface language")}
                  value={Number(b.english)}
                  options={[
                    [0, "Русский"],
                    [1, "English"],
                  ]}
                  change={(v) => p.save({ ...b, english: v === "1" })}
                />
              </label>
              <label>
                {t("Цель на день", "Daily goal")}
                <Picker
                  label={t("Цель на день", "Daily goal")}
                  value={b.goal}
                  options={[25, 50, 100, 200].map((n) => [n, n + " XP"])}
                  change={(v) => p.save({ ...b, goal: +v as Book["goal"] })}
                />
              </label>
              <p>
                {t(
                  `За верный ответ даётся ${XP} XP. Серия растёт за каждый день с верным ответом.`,
                  `Each correct answer earns ${XP} XP. One correct answer a day keeps the streak going.`,
                )}
              </p>
              <Install p={p} />
              <Preferences p={p} titles={titles} />
              <h3>{t("Резервная копия", "Backup")}</h3>
              <p>
                {t(
                  "Данные хранятся только в этом браузере. JSON содержит оба словаря, наборы, тексты, настройки и прогресс. Импорт заменит текущие данные.",
                  "Data stays in this browser. JSON includes both dictionaries, sets, texts, preferences and progress. Import replaces current data.",
                )}
              </p>
              <label>
                {t("Напоминать о копии", "Backup reminder")}
                <Picker
                  label={t("Напоминать о копии", "Backup reminder")}
                  value={b.reminder}
                  options={[0, 1, 3, 7, 14, 30].map((n) => [
                    n,
                    n === 0
                      ? t("Никогда", "Never")
                      : n === 1
                        ? t("Каждый день", "Daily")
                        : n === 3
                          ? t("Каждые 3 дня", "Every 3 days")
                          : t("Каждые ", "Every ") + n + t(" дней", " days"),
                  ])}
                  change={(v) =>
                    p.save({ ...b, reminder: +v as Book["reminder"] })
                  }
                />
              </label>
              <small>
                {data.lastExport
                  ? t("Последний экспорт · ", "Last export · ") +
                    new Date(data.lastExport).toLocaleString(t("ru", "en"))
                  : t("Копию ещё не скачивали", "No exports yet")}
                {b.reminder > 0 &&
                  " · " +
                    t("Напоминание ", "Reminder ") +
                    new Date(
                      Math.max(
                        data.snooze,
                        (data.lastExport || data.since) + b.reminder * 86400000,
                      ),
                    ).toLocaleDateString(t("ru", "en"))}
              </small>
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
            <Length t={t} limit={limit} size={size} />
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
        <SelectionTools key={lang + page} p={p} />
      </Voice>
    </MotionConfig>
  );
}
function Length({
  t,
  limit,
  size,
}: {
  t: T;
  limit: number;
  size: (n: number) => void;
}) {
  return (
    <Picker
      label={t("Размер тренировки", "Practice length")}
      value={limit}
      options={[5, 10, 20, 50, 100000].map((n) => [
        n,
        n === 100000 ? t("Все", "All") : t("До ", "Up to ") + n,
      ])}
      change={(v) => size(+v)}
    />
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
      <Analytics p={p} />
      {!!b.reports?.length && (
        <section className="panel">
          <details>
            <summary>
              {t("Результаты тестов", "Test results")} · {b.reports.length}
            </summary>
            {b.reports.map((r) => (
              <ReportCard key={r.date} report={r} t={t} />
            ))}
          </details>
        </section>
      )}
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
document.addEventListener(
  "pointerdown",
  () => document.documentElement.removeAttribute("data-keyboard"),
  true,
);
document.addEventListener(
  "keydown",
  (e) => {
    if (
      ["Tab", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)
    )
      document.documentElement.setAttribute("data-keyboard", "");
  },
  true,
);
createRoot(document.getElementById("root")!).render(<App />);
