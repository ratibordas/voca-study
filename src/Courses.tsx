import { Picker } from "./Controls";
import { useState } from "react";
import { motion } from "motion/react";
import {
  CircleCheck,
  ArrowRight,
  GraduationCap,
  BookOpenText,
  BookmarkPlus,
  Compass,
  Headphones,
  RotateCcw,
} from "lucide-react";
import { key, levels, type Props, type Report } from "./model";
import { courses, type Lesson } from "./lessons";
import { scenes } from "./scenes";
import { argentina, regions } from "./argentina";
import {
  exam,
  structures,
  readLesson,
  includeSet,
  type Reading,
} from "./study";
import { practice, type Session } from "./practice";
import { Verbs } from "./Verbs";
import { Modal, Audio } from "./ui";
import { ReportCard } from "./ReportCard";
type Unit = Lesson | Reading;
type Run = (s: Session) => void;
export function Courses({ p, run }: { p: Props; run: Run }) {
  const {
    b,
    data: { lang },
    t,
    save,
  } = p;
  const [level, choose] = useState(b.level || "A1");
  const [section, tab] = useState("grammar");
  const [unit, open] = useState<Unit>();
  const [term, search] = useState("");
  const [all, showAll] = useState(false);
  const [test, info] = useState<Report["exam"]>();
  const [filter, narrow] = useState("any"),
    [region, local] = useState(false);
  const global =
    section === "catalog" || section === "ar" || section === "review";
  const library: Unit[] = [
    ...courses[lang],
    ...scenes[lang],
    ...(lang === "es" ? argentina : []),
  ];
  const due = library.filter(
    (l) => (b.results?.[l.id]?.due ?? Infinity) <= Date.now(),
  );
  const catalog =
    section === "catalog"
      ? library
      : section === "ar"
        ? argentina
        : section === "review"
          ? due
          : section === "scenes"
            ? scenes[lang]
            : courses[lang];
  const found: Unit[] = term.trim()
    ? library.filter((l) =>
        key(
          [
            l.title,
            "text" in l ? l.text : l.ru + " " + l.en,
            "words" in l
              ? l.words.map((w) => w.term + " " + w.ru).join(" ")
              : "",
          ].join(" "),
        ).includes(key(term)),
      )
    : catalog.filter((l) => all || l.level === level);
  const list = found.filter(
    (l) =>
      (!region || "group" in l) &&
      (filter === "any" ||
        (filter === "passed"
          ? b.lessons.includes(l.id)
          : filter === "due"
            ? due.includes(l)
            : !b.lessons.includes(l.id))),
  );
  const tabs = [
    ["catalog", t("Все курсы", "All courses")],
    ["grammar", t("Грамматика", "Grammar")],
    ["scenes", t("Ситуации", "Situations")],
    ["verbs", t("Глаголы", "Verbs")],
    ...(lang === "es" ? [["ar", t("🇦🇷 Аргентина", "🇦🇷 Argentina")]] : []),
    ["review", t("Повторить", "Review") + " · " + due.length],
    ["exam", t("Тесты", "Tests")],
  ];
  function go(id: string) {
    narrow("any");
    local(false);
    tab(id);
    showAll(id === "catalog" || id === "ar" || id === "review");
    search("");
  }
  const passed = list.filter((x) => b.lessons.includes(x.id)).length;
  const next =
    list.find((l) => !b.lessons.includes(l.id)) ??
    list.find((l) => due.includes(l));
  const report = b.reports?.find((r) => r.exam === "placement");
  const rows = (lessons: Unit[]) =>
    lessons.map((l) => {
      const result = b.results?.[l.id];
      return (
        <button key={l.id} className="course panel" onClick={() => open(l)}>
          <b>
            {b.lessons.includes(l.id) ? (
              <CircleCheck />
            ) : due.includes(l) ? (
              <RotateCcw />
            ) : (
              l.level
            )}
          </b>
          <div>
            {"group" in l && <small>🇦🇷 Argentina · {l.level}</small>}
            <h3>{l.title}</h3>
            <span>{"ru" in l ? t(l.ru, l.en) : l.text}</span>
            {result && (
              <small>
                {result.right}/{result.total} ·{" "}
                {result.due <= Date.now()
                  ? t("Повторить сейчас", "Review now")
                  : t("Повторить ", "Review ") +
                    new Date(result.due).toLocaleDateString(t("ru", "en"))}
              </small>
            )}
          </div>
          <ArrowRight size={18} />
        </button>
      );
    });
  return (
    <>
      <div className="row between wrap">
        <h1>
          {t("Курсы", "Courses")} · {lang === "en" ? "English" : "Español"}
        </h1>
        <button onClick={() => info("placement")}>
          <Compass size={19} />
          {t("Оценить уровень", "Check my level")}
        </button>
      </div>
      <div className="row wrap courseTabs">
        {tabs.map(([id, name]) => (
          <button
            key={id}
            aria-pressed={!term && section === id}
            onClick={() => go(id)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="row wrap catalogTools">
        {section !== "verbs" && !term && (
          <div className="row wrap">
            {global && (
              <button
                className={all ? "primary" : ""}
                onClick={() => showAll(true)}
              >
                {t("Все", "All")}
              </button>
            )}
            {levels.map((l) => (
              <button
                key={l}
                className={!all && level === l ? "primary" : ""}
                onClick={() => {
                  choose(l);
                  showAll(false);
                }}
              >
                {l}
              </button>
            ))}
          </div>
        )}
        {(term || !["exam", "verbs"].includes(section)) && (
          <>
            <Picker
              label={t("Статус урока", "Lesson status")}
              value={filter}
              options={[
                ["any", t("Любой статус", "Any status")],
                ["new", t("Непройденные", "Unfinished")],
                ["passed", t("Пройдены", "Passed")],
                ["due", t("К повторению", "Due")],
              ]}
              change={(v) => narrow(String(v))}
            />
            {lang === "es" &&
              (section === "catalog" || section === "review" || term) && (
                <label className="row">
                  <input
                    type="checkbox"
                    checked={region}
                    onChange={() => local(!region)}
                  />
                  {t("Только Аргентина", "Argentina only")}
                </label>
              )}
          </>
        )}
        <input
          type="search"
          className="push"
          value={term}
          placeholder={t("Поиск по всем курсам", "Search all courses")}
          onChange={(e) => search(e.target.value)}
        />
      </div>
      <motion.div
        key={section + level + all}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
      >
        {!term && section === "verbs" ? (
          <Verbs lang={lang} t={t} run={run} />
        ) : !term && section === "exam" ? (
          <>
            <section className="panel stack">
              <h2>{t("Входная диагностика", "Placement test")}</h2>
              <p>
                {t(
                  "30 заданий · A1–C1. Узнай, на какой ступени продолжить.",
                  "30 questions · A1–C1. Find your starting point.",
                )}
              </p>
              <button onClick={() => info("placement")}>
                {t("Оценить уровень", "Check my level")}
              </button>
              {report && (
                <>
                  <ReportCard report={report} t={t} />
                  <button
                    className="primary"
                    onClick={() => {
                      if (save({ ...b, level: report.suggested })) {
                        choose(report.suggested);
                        go("grammar");
                      }
                    }}
                  >
                    {t(
                      "Установить уровень и открыть курс",
                      "Set level and start course",
                    )}{" "}
                    · {report.suggested}
                  </button>
                </>
              )}
            </section>
            <section className="panel stack">
              <h2>
                {t("Итоговый тест", "Final test")} · {level}
              </h2>
              <p>
                {t(
                  "20 заданий · для зачёта нужно 16 верных ответов.",
                  "20 questions · pass with 16 correct answers.",
                )}
              </p>
              <button className="primary" onClick={() => info(level)}>
                {t("Пройти тест", "Take test")} · {level}
              </button>
              {b.reports
                ?.filter((r) => r.exam === level)
                .slice(0, 3)
                .map((r) => (
                  <ReportCard key={r.date} report={r} t={t} />
                ))}
            </section>
            <p>
              {t("Дополнительные материалы онлайн", "More resources online")} ·{" "}
              {lang === "en" ? (
                <a
                  target="_blank"
                  rel="noreferrer"
                  href="https://www.cambridgeenglish.org/test-your-english/general-english/"
                >
                  Cambridge English ↗
                </a>
              ) : (
                <>
                  <a
                    target="_blank"
                    rel="noreferrer"
                    href="https://ave.cervantes.es/pruebe-los-cursos-de-espanol-en-linea-ave-global"
                  >
                    Instituto Cervantes · AVE ↗
                  </a>{" "}
                  ·{" "}
                  <a
                    target="_blank"
                    rel="noreferrer"
                    href="https://examenes.cervantes.es/es/dele/preparar-el-examen-dele"
                  >
                    DELE ↗
                  </a>
                </>
              )}
            </p>
          </>
        ) : (
          <>
            {term ? (
              <h2>
                {t("Результаты", "Results")} · {list.length}
              </h2>
            ) : (
              <div className={"pathCard " + (section === "ar" ? "arg" : "")}>
                <div className="stack">
                  <small>
                    {section === "ar"
                      ? "ARGENTINA · ESPAÑOL"
                      : (all ? "A1 – C1" : level) +
                        " / " +
                        tabs.find((x) => x[0] === section)?.[1]}
                  </small>
                  <h2>
                    {section === "ar"
                      ? t("Жизнь в Аргентине", "Life in Argentina")
                      : (next?.title ??
                        (list.length
                          ? t("Все уроки пройдены", "All lessons complete")
                          : t("Пока нечего повторять", "Nothing due yet")))}
                  </h2>
                  {section === "ar" && (
                    <p>
                      {t(
                        "Речь Буэнос-Айреса, история и повседневные дела. В каждом уроке есть набор слов.",
                        "Buenos Aires Spanish, history and everyday life. Each lesson includes a word set.",
                      )}
                    </p>
                  )}
                  {list.length > 0 && (
                    <div className="row">
                      <progress value={passed} max={list.length} />
                      <b>
                        {passed}/{list.length}
                      </b>
                    </div>
                  )}
                  <div className="row wrap">
                    {next && (
                      <button className="primary" onClick={() => open(next)}>
                        <BookOpenText size={18} />
                        {passed || global
                          ? t("Продолжить", "Continue")
                          : t("Начать курс", "Start course")}
                      </button>
                    )}
                    {!global && (
                      <button onClick={() => info(level)}>
                        <GraduationCap size={19} />
                        {t("Итоговый тест", "Final test")} · {level}
                      </button>
                    )}
                  </div>
                </div>
                <img
                  src={section === "ar" ? "./andes.svg" : "./books.svg"}
                  alt=""
                />
              </div>
            )}
            {section === "ar" && !term ? (
              regions.map((pair, i) => {
                const group = list.filter((l) => "group" in l && l.group === i);
                return group.length ? (
                  <section key={i}>
                    <h2>{t(pair[0], pair[1])}</h2>
                    <div className="lessonGrid">{rows(group)}</div>
                  </section>
                ) : null;
              })
            ) : (
              <div className="lessonGrid">{rows(list)}</div>
            )}
          </>
        )}
      </motion.div>
      {unit && (
        <UnitModal
          p={p}
          l={unit}
          close={() => open(undefined)}
          run={(s) => {
            open(undefined);
            run(s);
          }}
        />
      )}
      {test && (
        <Modal
          title={
            test === "placement"
              ? t("Оценка уровня", "Placement")
              : t("Итоговый тест · ", "Final test · ") + test
          }
          close={() => info(undefined)}
        >
          <p>
            {test === "placement"
              ? t(
                  "На каждом уровне 6 вопросов. Предложим начать с первой ступени, где верных ответов меньше пяти.",
                  "Six questions per level. Start at the first level with fewer than five correct answers.",
                )
              : t(
                  "10 заданий по грамматике, 6 на лексику и 4 на понимание текстов. Для зачёта нужно 16 из 20.",
                  "10 grammar, 6 vocabulary and 4 comprehension questions. Pass with 16 out of 20.",
                )}
          </p>
          <p>
            {t(
              "Это ориентир для занятий в Voca. Устную речь, аудирование и свободное письмо тест не оценивает. Сертификат не выдаётся. Не пользуйся подсказками. Разбор появится в конце.",
              "For Voca study planning only. Speaking, listening and free writing are not assessed. No certificate. Avoid looking up words. Answers are reviewed at the end.",
            )}
          </p>
          <button
            className="primary"
            onClick={() => {
              info(undefined);
              tab("exam");
              showAll(false);
              search("");
              run(exam(lang, test, t));
            }}
          >
            {t("Начать тест", "Start test")}
          </button>
        </Modal>
      )}
    </>
  );
}
function UnitModal({
  p,
  l,
  close,
  run,
}: {
  p: Props;
  l: Unit;
  close: () => void;
  run: Run;
}) {
  const {
    data: { lang },
    b,
    t,
    save,
  } = p;
  const [listen, hide] = useState(false);
  const saved = b.words.filter((w) => w.sets.includes(l.id));
  const hasSet =
    "words" in l &&
    l.words.every((w) => saved.some((v) => key(v.term) === key(w.term)));
  return (
    <Modal title={l.title} close={close} wide>
      <div className="stack">
        <small>
          {l.level} ·{" "}
          {t(
            "Для зачёта пройди урок без ошибок.",
            "Complete a perfect round to pass.",
          )}
        </small>
        {"ru" in l ? (
          <>
            <p className="passage">{t(l.ru, l.en)}</p>
            {l.items.slice(0, 2).map(({ question, answers }) => {
              const sentence = question.replace("_", answers[0]);
              return (
                <div key={question} className="row">
                  <Audio lang={lang} text={sentence} t={t} />
                  {sentence}
                </div>
              );
            })}
            <div className="row wrap">
              {(["choice", "type", "order", "proofread", "mixed"] as const).map(
                (form, i) => (
                  <button
                    className={i ? "" : "primary"}
                    key={form}
                    onClick={() => run(structures(l, t, form))}
                  >
                    {b.extra?.tracks?.[l.id]?.includes(form) && "✓ "}
                    {
                      [
                        t("Выбрать ответ", "Multiple choice"),
                        t("Вписать ответ", "Type the answer"),
                        t("Собрать фразы", "Build sentences"),
                        t("Найти верную фразу", "Choose the correct sentence"),
                        t("Закрепить", "Consolidate") +
                          " · " +
                          3 * l.items.length,
                      ][i]
                    }
                  </button>
                ),
              )}
            </div>
          </>
        ) : (
          <>
            <div className="row wrap">
              <Audio lang={lang} text={l.text} t={t} />
              <button onClick={() => hide(!listen)}>
                <Headphones size={18} />
                {listen
                  ? t("Показать текст", "Show transcript")
                  : t("Скрыть текст", "Hide transcript")}
              </button>
            </div>
            {!listen && (
              <div className="passage" lang={lang}>
                {l.text}
              </div>
            )}
            {"words" in l && (
              <>
                <p>{l.tip}</p>
                <details>
                  <summary>
                    {t("Слова урока", "Vocabulary")} · {l.words.length}
                  </summary>
                  {l.words.map((w) => (
                    <div className="entry row wrap" key={w.term}>
                      <Audio text={w.term} lang={lang} t={t} />
                      <b>{w.term}</b> {w.ru}
                    </div>
                  ))}
                </details>
                <div className="row wrap">
                  {hasSet ? (
                    <button
                      onClick={() => run(practice("mix", saved, lang, t))}
                    >
                      {t("Тренировать набор", "Practice set")} · {saved.length}
                    </button>
                  ) : (
                    <button onClick={() => save(includeSet(b, l))}>
                      <BookmarkPlus size={18} />
                      {t("Добавить набор", "Add word set")} · {l.words.length}
                    </button>
                  )}
                  {l.url && (
                    <a target="_blank" rel="noreferrer" href={l.url}>
                      {t("Источник", "Source")} ↗
                    </a>
                  )}
                </div>
                {l.group >= 4 && (
                  <small>
                    {t(
                      "Учебная ситуация. Условия и правила сверяй с официальным источником.",
                      "Learning scenario. Verify current rules with the official source.",
                    )}
                  </small>
                )}
              </>
            )}
            <details>
              <summary>
                {t(
                  "Скажи или напиши своими словами",
                  "Speak or write in your own words",
                )}
              </summary>
              <p>{l.task}</p>
              <textarea
                rows={4}
                aria-label={t("Черновик", "Draft")}
                maxLength={3000}
                value={b.drafts?.[l.id] ?? ""}
                onChange={(e) =>
                  save({
                    ...b,
                    drafts: { ...b.drafts, [l.id]: e.target.value },
                  })
                }
              />
              <p>
                {t(
                  "Самопроверка. Ответь на все части задания, используй две фразы урока и проверь времена.",
                  "Self-check. Cover every point, reuse two expressions and check your tenses.",
                )}
              </p>
            </details>
            <button className="primary" onClick={() => run(readLesson(l))}>
              {t("К заданиям", "Start exercises")}
            </button>
          </>
        )}
      </div>
    </Modal>
  );
}
