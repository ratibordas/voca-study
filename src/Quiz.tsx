import { XP } from "./model";
import { useState, useEffect } from "react";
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
    [used, useTokens] = useState<number[]>([]);
  const q = items[i],
    w = q?.w,
    m = q?.mode,
    lang = data.lang,
    done = i === items.length,
    answered = result !== null;
  const listening = m === "audio" || m === "dictation" || m === "hear";
  useEffect(() => {
    if (listening) speak(w?.term ?? q.answers[0], lang, t);
    return () => window.speechSynthesis?.cancel();
  }, [q]);
  useEffect(() => {
    if (m !== "sprint" || answered) return;
    const timeout = setTimeout(() => answer("", false), 5000);
    return () => clearTimeout(timeout);
  }, [q, answered]);
  function answer(
    value: string,
    correct = q.answers.some((a) => norm(a) === norm(value)),
  ) {
    if (answered) return;
    const passed =
      i === items.length - 1 &&
      !wrong.length &&
      correct &&
      session.lesson &&
      items.length === session.items.length;
    if (
      !save(record(b, correct, w?.id, passed ? session.lesson?.id : undefined))
    )
      return;
    type(value);
    set(correct);
    if (!correct) miss([...wrong, q]);
  }
  function next(n: number) {
    index(n);
    type("");
    set(null);
    reveal(false);
    useTokens([]);
  }
  const exit = () => {
    if (
      done ||
      confirm(
        t(
          "Завершить тренировку? Ответы уже сохранены.",
          "End practice? Answers are saved.",
        ),
      )
    )
      close();
  };
  const title = session.title;
  const retry = (list: Item[]) => {
    setItems(list);
    miss([]);
    next(0);
  };
  if (done)
    return (
      <Modal title={title} close={close}>
        <div className="quiz">
          <Trophy size={60} color="#eda94e" />
          <h1>
            {wrong.length
              ? t("Тренировка завершена", "Practice complete")
              : t("Отличная работа!", "Great job!")}
          </h1>
          <h3>
            {items.length - wrong.length} / {items.length} · +
            {(items.length - wrong.length) * XP} XP
          </h3>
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
              {x.w
                ? x.w.term + " — " + x.w.ru.join(", ")
                : x.mode === "grammar"
                  ? x.prompt.replace("_", x.answers[0])
                  : x.answers[0]}
            </p>
          ))}
          {!!wrong.length && (
            <button className="primary" onClick={() => retry(wrong)}>
              <RotateCcw />
              {t("Повторить ошибки", "Retry mistakes")}
            </button>
          )}
          <button onClick={() => retry(session.items)}>
            {t("Ещё раз", "Try again")}
          </button>
          <button onClick={close}>{t("Готово", "Done")}</button>
        </div>
      </Modal>
    );
  const tokens = q.tokens,
    combined = used.map((id) => tokens![id]).join(m === "letters" ? "" : " ");
  return (
    <Modal title={title} close={exit} wide>
      <div className="row">
        <progress max={items.length} value={i + Number(answered)} />
        <small>
          {i + 1} / {items.length}
        </small>
      </div>
      <div className="quiz" key={i}>
        <b>
          {m === "grammar"
            ? t("Заполни пропуск", "Fill the gap")
            : m === "verb"
              ? t("Введи форму глагола", "Type the verb form")
              : m === "restore" || m === "hear"
                ? title
                : modes(t)[m][1]}
        </b>
        {m === "sprint" && !answered && <div className="countdown" />}
        {listening ? (
          <button
            className="listen"
            onClick={() => speak(w?.term ?? q.answers[0], lang, t)}
          >
            <Volume2 aria-label={t("Озвучить", "Play audio")} size={38} />
          </button>
        ) : (
          <h1>
            {q.prompt}{" "}
            {w && ["choice", "translate", "cards", "check"].includes(m) && (
              <Audio lang={lang} text={w.term} t={t} />
            )}
          </h1>
        )}
        {q.hint && m !== "grammar" && <h2>{q.hint}</h2>}
        {m === "cards" ? (
          show ? (
            <>
              <h2>{w!.ru.join(" · ")}</h2>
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
            {q.options.map((o) => (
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
                {o}
              </button>
            ))}
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (answered) next(i + 1);
              else answer(tokens ? combined : input);
            }}
          >
            {tokens ? (
              <>
                <div className="row wrap picked">
                  {used.map((id) => (
                    <button
                      disabled={answered}
                      type="button"
                      key={id}
                      onClick={() => useTokens(used.filter((x) => x !== id))}
                    >
                      {tokens[id] === " " ? "␣" : tokens[id]}
                    </button>
                  ))}
                </div>
                <div className="row wrap">
                  {tokens.map((x, id) => (
                    <button
                      key={id}
                      type="button"
                      disabled={answered || used.includes(id)}
                      onClick={() => useTokens([...used, id])}
                    >
                      {x === " " ? "␣" : x}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <input
                autoFocus
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                placeholder={t("Твой ответ", "Your answer")}
                value={input}
                readOnly={answered}
                onChange={(e) => type(e.target.value)}
              />
            )}
            {!answered && (
              <button
                disabled={
                  tokens ? used.length !== tokens.length : !input.trim()
                }
                className="primary"
              >
                {t("Проверить", "Check")}
              </button>
            )}
          </form>
        )}
        {answered ? (
          <div role="status" className={"feedback " + (result ? "ok" : "bad")}>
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
                {q.hint}
              </>
            )}
            <button className="primary" autoFocus onClick={() => next(i + 1)}>
              {t("Дальше", "Next")}
            </button>
          </div>
        ) : (
          m !== "cards" && (
            <button className="link" onClick={() => answer("", false)}>
              {t("Не знаю", "Skip")}
            </button>
          )
        )}
      </div>
    </Modal>
  );
  function Example() {
    return w?.example ? (
      <div>
        {w.example} <Audio t={t} text={w.example} lang={lang} />
      </div>
    ) : null;
  }
}
