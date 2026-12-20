import { milestone, Celebration } from "./Milestones";
import { exampleOf, contextFor } from "./context";
import { Maximize, Minimize } from "lucide-react";
import { score, finishLesson } from "./study";
import { ReportCard } from "./ReportCard";

import { motion, LayoutGroup } from "motion/react";
import { matchTokens, completeToken } from "./keyboard";
import { confirmAction } from "./feedback";
import { XP } from "./model";
import { useState, useEffect, useRef, useEffectEvent } from "react";
import { Check, Volume2, X, Trophy, RotateCcw } from "lucide-react";
import { norm, speak, record, type Props } from "./model";
import { modes, type Session, type Item } from "./practice";
import { Modal, Audio } from "./ui";
export function Quiz({
  session,
  close,
  t,
  b,
  data,
  save,
}: Props & { session: Session; close: () => void }) {
  const [items, setItems] = useState(session.items),
    [i, index] = useState(0),
    [wrong, miss] = useState<Item[]>([]);
  const [result, set] = useState<boolean | null>(null),
    [input, type] = useState(""),
    [show, reveal] = useState(false),
    [exiting, pause] = useState(false);
  const q = items[i],
    w = q?.w && (b.words.find((entry) => entry.id === q.w?.id) ?? q.w),
    m = q?.mode,
    lang = data.lang,
    done = i === items.length,
    answered = result !== null;
  const [full, expand] = useState(!!b.prefs.extra?.fullscreen);
  const [before, start] = useState(() => b.extra?.awards?.[0]?.id);
  const award = b.extra?.awards?.[0];
  const root = useRef<HTMLDivElement>(null);
  const test = session.exam;
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const target = el.querySelector("input") ?? el;
    target.focus({ preventScroll: true });
    const dialog = el.closest("dialog");
    if (dialog) dialog.scrollTop = 0;
  }, [i, items]);
  const listening = m === "audio" || m === "dictation" || m === "hear";
  useEffect(() => {
    if (listening) speak(w?.term ?? q.answers[0], lang, t, b.prefs.voice);
    return () => window.speechSynthesis?.cancel();
  }, [q]);
  const timeoutAnswer = useEffectEvent(() => answer("", false, true));
  useEffect(() => {
    if (m !== "sprint" || answered || exiting) return;
    // Pause while the learner is reading a selection or editing another card.
    const bar = root.current?.querySelector<HTMLElement>(".countdown");
    let remaining = 5000,
      previous = performance.now();
    const timer = setInterval(() => {
      const paused =
        document.hidden ||
        document.querySelectorAll("dialog[open]").length > 1 ||
        !!document.querySelector(".clipMenu");
      const now = performance.now();
      if (!paused) remaining -= now - previous;
      previous = now;
      if (bar)
        bar.style.transform = "scaleX(" + Math.max(0, remaining / 5000) + ")";
      if (remaining <= 0) {
        clearInterval(timer);
        timeoutAnswer();
      }
    }, 50);
    return () => clearInterval(timer);
  }, [q, answered, exiting]);
  function answer(
    value: string,
    correct = q.answers.some((a) => norm(a) === norm(value)),
    timeout = false,
  ) {
    if (answered) return;
    const errors = correct ? wrong : [...wrong, q];
    const complete = i === items.length - 1 && items === session.items;
    const lesson = complete ? session.lesson : undefined;
    let book = record(
      b,
      correct,
      w?.id,
      !errors.length ? lesson?.id : undefined,
      { mode: m, value, answer: q.answers[0], timeout },
    );
    if (lesson)
      book = finishLesson(
        book,
        lesson.id,
        items.length - errors.length,
        items.length,
      );
    if (test && complete)
      book = {
        ...book,
        reports: [score(test, items, errors), ...(book.reports ?? [])].slice(
          0,
          30,
        ),
      };
    book = milestone(b, book, session, lang, complete, !errors.length, t);
    if (!save(book)) return;
    if (!test && b.prefs.extra?.autoSpeak) {
      const phrase =
        m === "collocation"
          ? q.answers[0]
          : (w?.term ??
            (q.prompt.includes("_")
              ? q.prompt.split("  (")[0].replace(/_+/, q.answers[0])
              : q.answers[0]));
      speak(phrase, lang, t, b.prefs.voice);
    }
    miss(errors);
    if (test) {
      next(i + 1);
      return;
    }
    type(value);
    set(correct);
  }
  function next(n: number) {
    index(n);
    type("");
    set(null);
    reveal(false);
  }
  const exit = async () => {
    if (done) return close();
    pause(true);
    if (
      await confirmAction(
        t(
          "Завершить тренировку? Ответы уже сохранены.",
          "End practice? Answers are saved.",
        ),
        t("Завершить", "Finish"),
      )
    )
      close();
    else pause(false);
  };
  const tokens = q?.tokens,
    letters = m === "letters";
  const used = tokens ? matchTokens(input, tokens, letters) : [];
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        exiting ||
        e.isComposing ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        root.current?.closest("dialog") !==
          Array.from(document.querySelectorAll("dialog[open]")).at(-1) ||
        document.querySelector(".clipMenu") ||
        document.querySelector(".decision")
      )
        return;
      const target = e.target as HTMLElement;
      const field = target instanceof HTMLInputElement;
      const focusedButton =
        target.closest("button") &&
        document.documentElement.hasAttribute("data-keyboard");
      if (e.repeat && (!field || e.key === "Enter")) {
        e.preventDefault();
        return;
      }
      if (focusedButton && (e.key === "Enter" || e.key === " ")) return;
      const k = e.key;
      if (done) {
        if (k === "Enter" && !e.repeat) {
          e.preventDefault();
          close();
        }
        return;
      }
      if (k === "Enter" && answered) {
        e.preventDefault();
        if (!e.repeat) next(i + 1);
        return;
      }
      if (answered) return;
      if (k === "F2") {
        e.preventDefault();
        if (w || listening)
          speak(w?.term ?? q.answers[0], lang, t, b.prefs.voice);
        return;
      }
      if (field) return;
      if (k === "Enter" || k === " ") {
        e.preventDefault();
        if (e.repeat) return;
        if (m === "cards" && !show) reveal(true);
        else if (k === "Enter" && input.trim()) answer(input);
        else if (k === "Enter" && q.options) answer("", false);
        return;
      }
      if (m === "cards" && show && ["1", "2"].includes(k)) {
        e.preventDefault();
        answer("", k === "2");
        return;
      }
      if (q.options && /^[1-9]$/.test(k) && q.options[+k - 1]) {
        e.preventDefault();
        answer(q.options[+k - 1]);
        return;
      }
      if (
        !q.options &&
        m !== "cards" &&
        (k.length === 1 || k === "Backspace")
      ) {
        e.preventDefault();
        type(k === "Backspace" ? input.slice(0, -1) : input + k);
        root.current?.querySelector<HTMLInputElement>("input")?.focus();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  });
  const title = session.title;
  const retry = (list: Item[]) => {
    start(award?.id);
    setItems(list);
    miss([]);
    next(0);
  };
  if (done)
    return (
      <Modal title={title} close={close}>
        <div className="quiz" ref={root} tabIndex={-1}>
          <motion.div
            initial={{ scale: 0.4, rotate: -18 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", bounce: 0.45 }}
          >
            {award && award.id !== before ? (
              <Celebration award={award} b={b} t={t} lang={lang} />
            ) : (
              <Trophy size={60} color="#eda94e" />
            )}
          </motion.div>
          <h1>
            {wrong.length
              ? t("Тренировка завершена", "Practice complete")
              : t("Отличная работа!", "Great job!")}
          </h1>
          <h3>
            {items.length - wrong.length} / {items.length} · +
            {(items.length - wrong.length) * XP} XP
          </h3>
          {test && b.reports?.[0] && <ReportCard report={b.reports[0]} t={t} />}
          {session.lesson && !b.lessons.includes(session.lesson.id) && (
            <p>
              {t(
                "Для зачёта пройди весь урок без ошибок.",
                "Get all questions right in one round to pass.",
              )}
            </p>
          )}
          {wrong.map((x, j) => (
            <p key={j}>
              {x.w ? (
                x.w.term + " — " + x.w.ru.join(", ")
              ) : (
                <>
                  {x.prompt.includes("_")
                    ? x.prompt.replace("_", x.answers[0])
                    : x.prompt + " → " + x.answers[0]}
                  {x.hint && <small className="full">{x.hint}</small>}
                </>
              )}
            </p>
          ))}
          {!test && !!wrong.length && (
            <button className="primary" onClick={() => retry(wrong)}>
              <RotateCcw />
              {t("Повторить ошибки", "Retry mistakes")}
            </button>
          )}
          {!test && (
            <button onClick={() => retry(session.items)}>
              {t("Ещё раз", "Try again")}
            </button>
          )}
          <button onClick={close}>{t("Готово", "Done")}</button>
        </div>
      </Modal>
    );
  return (
    <Modal title={title} close={exit} wide full={full}>
      <div className="row">
        <button
          className="icon"
          title={t("На весь экран", "Full screen")}
          aria-pressed={full}
          onClick={() => expand(!full)}
        >
          {full ? <Minimize size={18} /> : <Maximize size={18} />}
        </button>
        <progress max={items.length} value={i + Number(answered)} />
        <small>
          {i + 1} / {items.length}
        </small>
      </div>
      <motion.div
        className="quiz"
        ref={root}
        tabIndex={-1}
        key={i}
        initial={{ opacity: 0, x: 18 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.2 }}
      >
        <b>
          {q.level && q.level + " · "}
          {m === "reading"
            ? t("Выбери ответ", "Choose the answer")
            : m === "restore"
              ? t("Восстанови порядок", "Reconstruct the sequence")
              : m === "grammar"
                ? t("Заполни пропуск", "Fill the gap")
                : m === "verb"
                  ? t("Введи форму глагола", "Type the verb form")
                  : m === "hear"
                    ? title
                    : modes(t)[m][1]}
        </b>
        {m === "sprint" && !answered && <div className="countdown" />}
        {q.passage && (
          <div className="passage">
            {q.passage} {!test && <Audio text={q.passage} lang={lang} t={t} />}
          </div>
        )}
        {listening ? (
          <button
            className="listen"
            onClick={() =>
              speak(w?.term ?? q.answers[0], lang, t, b.prefs.voice)
            }
          >
            <Volume2 aria-label={t("Озвучить", "Play audio")} size={38} />
          </button>
        ) : (
          <h1 className={q.prompt.length > 50 ? "long" : ""}>
            {q.prompt}{" "}
            {w && ["choice", "translate", "cards", "check"].includes(m) && (
              <Audio lang={lang} text={w.term} t={t} />
            )}
          </h1>
        )}
        {q.hint &&
          m !== "grammar" &&
          m !== "verb" &&
          m !== "reading" &&
          m !== "restore" && <h2>{q.hint}</h2>}
        {m === "cards" ? (
          show ? (
            <>
              <motion.h2
                initial={{ rotateX: 80, opacity: 0 }}
                animate={{ rotateX: 0, opacity: 1 }}
              >
                {w!.ru.join(" · ")}
              </motion.h2>
              <Example />
              {!answered && (
                <div className="row">
                  <button onClick={() => answer("", false)}>
                    {t("Не помню", "Again")}
                  </button>
                  <button className="primary" onClick={() => answer("", true)}>
                    {t("Помню", "Got it")}
                  </button>
                </div>
              )}
            </>
          ) : (
            <button className="primary" onClick={() => reveal(true)}>
              {t("Показать перевод", "Show meaning")}
            </button>
          )
        ) : q.options ? (
          <div className="answers">
            {q.options.map((o, j) => (
              <button
                key={o}
                disabled={answered}
                className={
                  answered
                    ? q.answers.includes(o)
                      ? "ok"
                      : input === o
                        ? "bad"
                        : ""
                    : ""
                }
                onClick={() => answer(o)}
              >
                <kbd>{j + 1}</kbd>
                {o}
              </button>
            ))}
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (answered) next(i + 1);
              else if (input.trim()) answer(input);
            }}
          >
            <input
              autoFocus
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder={
                tokens
                  ? t("Набери ответ или выбери плитки", "Type or select tiles")
                  : t("Твой ответ", "Your answer")
              }
              value={input}
              readOnly={answered}
              onChange={(e) => type(e.target.value)}
            />
            {tokens && (
              <LayoutGroup id={"puzzle" + i}>
                <div className="row wrap picked">
                  {used.map((id, j) => (
                    <motion.button
                      layoutId={"token" + id}
                      transition={{
                        type: "spring",
                        stiffness: 480,
                        damping: 36,
                      }}
                      disabled={answered}
                      type="button"
                      key={id}
                      onClick={() => {
                        const start =
                          used
                            .slice(0, j)
                            .map((k) => tokens[k])
                            .join(letters ? "" : " ").length +
                          (j && !letters ? 1 : 0);
                        type(
                          (
                            input.slice(0, start) +
                            input.slice(start + tokens[id].length)
                          )
                            .replace(/  +/g, " ")
                            .trimStart(),
                        );
                      }}
                    >
                      {tokens[id] === " " ? "␣" : tokens[id]}
                    </motion.button>
                  ))}
                </div>
                <div className="row wrap bank">
                  {tokens.map((x, id) => (
                    <motion.button
                      layoutId={used.includes(id) ? undefined : "token" + id}
                      key={id}
                      type="button"
                      disabled={answered || used.includes(id)}
                      onClick={() =>
                        type(
                          letters
                            ? input + x
                            : completeToken(input, tokens, used, id),
                        )
                      }
                    >
                      {x === " " ? "␣" : x}
                    </motion.button>
                  ))}
                </div>
              </LayoutGroup>
            )}
            {!answered && (
              <button disabled={!input.trim()} className="primary">
                {t("Проверить", "Check")}
              </button>
            )}
          </form>
        )}
        {answered ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0, x: result ? 0 : [0, -4, 4, 0] }}
            role="status"
            className={"feedback " + (result ? "ok" : "bad")}
          >
            <strong>
              {result ? <Check /> : <X />}
              {result
                ? t("Верно!", "Correct!")
                : t("Запомни ответ", "Remember the answer")}
            </strong>
            {w ? (
              <>
                <div>
                  {w.term} — {w.ru.join(", ")}{" "}
                  <Audio text={w.term} lang={lang} t={t} />
                </div>
                {m !== "cards" && <Example />}
              </>
            ) : (
              <>
                <p>
                  {m === "grammar"
                    ? q.prompt.replace("_", q.answers[0])
                    : q.answers[0]}
                </p>
                {(m === "grammar" || m === "reading" || m === "restore") && (
                  <Audio
                    lang={lang}
                    text={
                      q.prompt.includes("_")
                        ? q.prompt.replace("_", q.answers[0])
                        : q.answers[0]
                    }
                    t={t}
                  />
                )}
                {q.hint}
              </>
            )}
            <button className="primary" autoFocus onClick={() => next(i + 1)}>
              {t("Дальше", "Next")}
            </button>
          </motion.div>
        ) : (
          m !== "cards" && (
            <button className="link" onClick={() => answer("", false)}>
              {t("Не знаю", "Skip")}
            </button>
          )
        )}
        <small className="shortcuts">
          {answered
            ? t("Enter · дальше", "Enter · next")
            : m === "cards"
              ? show
                ? t("1 · не помню   2 · помню", "1 · again   2 · got it")
                : t("Пробел · открыть карточку", "Space · reveal card")
              : q.options
                ? t("Цифры · выбрать ответ", "Number keys · choose")
                : t("Enter · проверить", "Enter · check")}
          {(w || listening) && t("   F2 · озвучить", "   F2 · listen")}
        </small>
      </motion.div>
    </Modal>
  );
  function Example() {
    if (!w) return null;
    const example = w.example ?? exampleOf(lang, w.term);
    const data = contextFor(lang, w.term, example);
    return (
      <div>
        <small className="full">{w.extra?.ipa ?? data.ipa}</small>
        {example && (
          <>
            {example} <Audio t={t} text={example} lang={lang} />
          </>
        )}
        <small className="full">{w.extra?.exampleRu ?? data.exampleRu}</small>
        <small className="full">
          {w.extra?.collocations ?? data.collocations}
        </small>
      </div>
    );
  }
}
