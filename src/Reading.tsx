import { useState } from "react";
import { key, type Props } from "./model";
import { practice, shuffle, type Session } from "./practice";
import { Audio } from "./ui";
import { Editor } from "./Dictionary";
const stories = {
  en: "We arrive at the station in the morning. I buy a ticket and a map. The train is late. We have breakfast in a small café. I order coffee and an apple. Then we hear the train.",
  es: "Llegamos a la estación por la mañana. Compro un billete y un mapa. El tren llega tarde. Desayunamos en un café pequeño. Pido un café y una manzana. Luego oímos el tren.",
};
export function Reading({ p, run }: { p: Props; run: (s: Session) => void }) {
  const { data, b, t, save } = p;
  const text = b.reading ?? stories[data.lang],
    write = (value: string) => save({ ...b, reading: value }),
    [draft, edit] = useState<{ term: string; example: string }>();
  const sentences =
    text
      .match(/[^.!?\n]+[.!?]*/g)
      ?.map((s) => s.trim())
      .filter(Boolean) ?? [];
  const restore = t("Восстановить текст", "Restore text"),
    listen = t("Собрать на слух", "Listen and build");
  const audio = sentences
    .filter((s) => s.split(/\s+/).length > 1 && s.length <= 200)
    .slice(0, 15);
  return (
    <section className="panel stack">
      <h2>{t("Чтение", "Reading")}</h2>
      <p>
        {t(
          "Вставь свой текст или читай пример. Нажми на слово, чтобы открыть его в словаре с контекстом.",
          "Paste your text or read the example. Click a word to open it in the dictionary with context.",
        )}
      </p>
      <details>
        <summary>{t("Свой текст", "Custom text")}</summary>
        <textarea
          rows={6}
          maxLength={8000}
          value={text}
          onChange={(e) => write(e.target.value)}
        />
        <button
          onClick={(e) => {
            e.currentTarget.closest("details")!.open = false;
          }}
        >
          {t("Готово", "Done")}
        </button>{" "}
        <button onClick={() => write(stories[data.lang])}>
          {t("Пример", "Example")}
        </button>
      </details>
      <div className="reader">
        {sentences.map((s, i) => (
          <span key={i}>
            {s.split(/([\p{L}’'-]+)/u).map((v, j) =>
              j % 2 ? (
                <button
                  key={j}
                  onClick={() =>
                    !window.getSelection()?.toString() &&
                    edit({ example: s.slice(0, 400), term: v.slice(0, 200) })
                  }
                >
                  {v}
                </button>
              ) : (
                v
              ),
            )}{" "}
            <Audio text={s} lang={data.lang} t={t} />{" "}
          </span>
        ))}
      </div>
      <div className="row wrap">
        <button
          disabled={sentences.length < 2}
          onClick={() =>
            run({
              title: restore,
              items: [
                {
                  mode: "restore",
                  prompt: restore,
                  tokens: shuffle(sentences.slice(0, 8)),
                  answers: [sentences.slice(0, 8).join(" ")],
                },
              ],
            })
          }
        >
          {restore}
        </button>
        <button
          disabled={!audio.length}
          onClick={() =>
            run({
              title: listen,
              items: audio.map((s) => ({
                mode: "hear",
                prompt: listen,
                tokens: shuffle(s.split(/\s+/)),
                answers: [s],
              })),
            })
          }
        >
          {listen}
        </button>
      </div>
      {draft && (
        <Editor
          p={p}
          word={b.words.find((w) => key(w.term) === key(draft.term))}
          draft={draft.term}
          train={(w) => run(practice("cards", [w], data.lang, t))}
          example={draft.example}
          close={() => edit(undefined)}
        />
      )}
    </section>
  );
}
