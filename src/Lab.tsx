import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { FlaskConical, Play, Square, ChevronRight } from "lucide-react";
import "@fontsource-variable/manrope/index.css";
import "./styles.css";
import "./lab.css";
import samples from "./lab-samples.json";
import { models, type Model, decode, infer } from "./experiment";

type Result = { choice: number; ms: number; size?: number; correct: boolean };
function Lab() {
  const [mode, choose] = useState<Model | "mock">("mock");
  const [n, select] = useState(0);
  const [busy, working] = useState(false);
  const [note, say] = useState("");
  const [report, show] = useState<Result[]>([]);
  const active = useRef<AbortController | null>(null);
  const sample = samples[n];
  const mock = mode === "mock";
  const mobile =
    navigator.maxTouchPoints > 0 || matchMedia("(pointer:coarse)").matches;
  function stop() {
    active.current?.abort();
    active.current = null;
    working(false);
    say("Выполнение остановлено");
  }
  useEffect(() => {
    const leave = () => {
      if (document.hidden && active.current) stop();
    };
    const close = () => {
      if (active.current) stop();
    };
    window.addEventListener("pagehide", close);
    document.addEventListener("visibilitychange", leave);
    return () => {
      close();
      window.removeEventListener("pagehide", close);
      document.removeEventListener("visibilitychange", leave);
    };
  }, []);
  function reset() {
    show([]);
    say("");
  }
  async function run(batch = false) {
    if (document.hidden) {
      say("Вкладка скрыта. Откройте стенд на переднем плане.");
      return;
    }
    if (active.current || (!mock && mobile)) return;
    reset();
    const controller = new AbortController();
    active.current = controller;
    working(true);
    const { signal } = controller;
    const timer = setTimeout(() => {
      if (active.current === controller) {
        stop();
        say("Превышено время ожидания. Попробуйте снова.");
      }
    }, 45000);
    try {
      const results: Result[] = [];
      for (const item of batch ? samples : [sample]) {
        signal.throwIfAborted();
        const start = performance.now();
        let choice: number, size: number | undefined;
        if (mode === "mock") {
          await new Promise((resolve) => setTimeout(resolve, batch ? 8 : 350));
          choice = decode(JSON.stringify({ answer: item.expected }));
        } else {
          const result = await infer(location.hostname, mode, item, signal);
          choice = result.answer;
          size = result.bytes;
        }
        signal.throwIfAborted();
        results.push({
          choice,
          ms: Math.round(performance.now() - start),
          size,
          correct: choice === item.expected,
        });
        show([...results]);
      }
      say(
        batch
          ? "Проверка формата завершена"
          : mock
            ? "Имитация завершена"
            : "Ответ получен. Запрошена выгрузка модели.",
      );
    } catch {
      if (!signal.aborted) {
        show([]);
        say(
          "Нет подходящего локального ответа. Проверьте Ollama, размер модели и доступ с localhost. Загрузка весов не выполнялась.",
        );
      }
    } finally {
      clearTimeout(timer);
      if (active.current === controller) {
        active.current = null;
        working(false);
      }
    }
  }
  return (
    <>
      <div className="row between wrap">
        <b className="row">
          <FlaskConical /> Voca · 1.3.0-experimental.1
        </b>
        <small>Локальный стенд · 120 фраз</small>
      </div>
      <h1>Перевод в контексте</h1>
      <div className="row wrap">
        {(["mock", ...models] as const).map((x) => (
          <button
            key={x}
            className={mode === x ? "primary" : ""}
            disabled={busy || (mobile && x !== "mock")}
            onClick={() => {
              choose(x);
              reset();
            }}
          >
            {x === "mock" ? "Имитация" : x}
          </button>
        ))}
      </div>
      <p>
        {mock
          ? "Имитатор возвращает готовый ключ. Проверяется формат ответа и управление запуском. Качество модели здесь не измеряется."
          : "Только установленная модель Ollama на 127.0.0.1. Веса до 2 ГБ. Фактическое потребление памяти может быть выше. После каждого ответа запрашивается выгрузка."}
      </p>
      {mobile && <p>На сенсорных устройствах доступна только имитация.</p>}
      <section className="panel stack">
        <div className="row between wrap">
          <b>
            {sample.lang.toUpperCase()} · {n + 1} / {samples.length}
          </b>
          <button
            disabled={busy}
            onClick={() => {
              reset();
              select((n + 1) % samples.length);
            }}
          >
            Следующая фраза
            <ChevronRight size={16} />
          </button>
        </div>
        <h2>{sample.sentence}</h2>
        <div className="row wrap">
          <b>{sample.term} →</b>
          {[...sample.choices, "ни один"].map((label, i) => (
            <span
              className={
                report.length === 1 && report[0].choice === (i + 1) % 3
                  ? "labChoice chosen"
                  : "labChoice"
              }
              key={i}
            >
              {label}
            </span>
          ))}
        </div>
        <select
          aria-label="Тестовая фраза"
          value={n}
          disabled={busy}
          onChange={(e) => {
            reset();
            select(+e.target.value);
          }}
        >
          {samples.map((s, i) => (
            <option key={i} value={i}>
              {i + 1} · {s.term} · {s.sentence}
            </option>
          ))}
        </select>
        <div className="row wrap">
          {busy ? (
            <button onClick={stop}>
              <Square size={15} />
              Остановить
            </button>
          ) : (
            <>
              <button className="primary" onClick={() => run()}>
                <Play size={16} />
                {mock ? "Проверить пример" : "Запросить у Ollama"}
              </button>
              {mock && (
                <button onClick={() => run(true)}>Прогнать 120 примеров</button>
              )}
            </>
          )}
        </div>
        <div aria-live="polite">{busy ? "Выполняется…" : note}</div>
        {report.length === 1 && !busy && (
          <p>
            {mock
              ? "Ответ по ключу"
              : report[0].correct
                ? "Совпало с ключом"
                : "Расхождение с ключом"}{" "}
            · {report[0].ms} мс{" "}
            {report[0].size
              ? " · " + Math.round(report[0].size / 1e6) + " МБ весов"
              : ""}
          </p>
        )}
        {(report.length > 1 || busy) && (
          <>
            <progress max={120} value={report.length} />
            <b>Обработано · {report.length}/120</b>
          </>
        )}
      </section>
      <p>
        При скрытии вкладки текущий запрос отменяется. Фонового запуска,
        автозагрузки моделей и обращения к личному словарю нет.
      </p>
    </>
  );
}
if (
  import.meta.env.DEV &&
  ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)
)
  createRoot(document.getElementById("lab")!).render(<Lab />);
