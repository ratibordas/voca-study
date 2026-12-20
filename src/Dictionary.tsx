import { Picker } from "./Controls";
import { notify, confirmAction, askName } from "./feedback";
import { useMeanings } from "./lexicon";
import { useState } from "react";
import {
  Download,
  Upload,
  Trash2,
  Plus,
  Search,
  Play,
  FolderPlus,
  Star,
  Pencil,
} from "lucide-react";
import { Audio, Modal } from "./ui";
import {
  schema,
  markKnown,
  status,
  key,
  norm,
  labels,
  download,
  deckName,
  type Props,
  type Word,
  type Deck,
} from "./model";
import { isPhrase } from "./practice";

export function exportData(data: Props["data"], update: Props["update"]) {
  const next = { ...data, lastExport: Date.now(), snooze: 0 };
  download(next);
  update(next);
}
export function Backup({
  data,
  t,
  update,
  recovery = false,
}: Props & { recovery?: boolean }) {
  async function load(file: File) {
    try {
      const next = schema.parse(JSON.parse(await file.text()));
      if (
        (await confirmAction(
          t(
            "Заменить оба словаря, курсы и прогресс из файла? Сначала скачай текущую копию.",
            "Replace both dictionaries, courses and progress from file? Download your current backup first.",
          ) +
            "\nEN " +
            next.en.words.length +
            " · ES " +
            next.es.words.length,
          t("Восстановить", "Restore"),
        )) &&
        update(next)
      )
        location.reload();
    } catch {
      notify(
        t(
          "Неверный файл Voca. Данные сохранены без изменений.",
          "Invalid Voca file. No changes made.",
        ),
      );
    }
  }
  return (
    <div className="row wrap">
      {!recovery && (
        <button onClick={() => exportData(data, update)}>
          <Download />
          {t("Скачать JSON", "Export JSON")}
        </button>
      )}
      <label className="upload">
        {<Upload />}
        {t("Импорт", "Import")}
        <input
          type="file"
          accept="application/json,.json"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) load(f);
            e.target.value = "";
          }}
        />
      </label>
    </div>
  );
}
export function SetSelect({
  b,
  t,
  value,
  change,
}: {
  b: Props["b"];
  t: Props["t"];
  value: string;
  change: (s: string) => void;
}) {
  return (
    <Picker
      label={t("Набор", "Set")}
      value={value}
      options={[
        ["", t("Все наборы", "All sets")],
        ...b.sets.map((s) => [s.id, deckName(s, t)] as [string, string]),
      ]}
      change={change}
    />
  );
}

export function Editor({
  p,
  word,
  close,
  current = "",
  train,
  draft = "",
  example = "",
}: {
  p: Props;
  word?: Word;
  current?: string;
  close: () => void;
  draft?: string;
  train?: (w: Word) => void;
  example?: string;
}) {
  const {
    t,
    b,
    save,
    data: { lang },
  } = p;
  const [term, set] = useState(word?.term ?? draft),
    [ru, translate] = useState(word?.ru ?? [""]),
    [context, edit] = useState(word?.example || example);
  const [sets, group] = useState(word?.sets ?? (current ? [current] : []));
  const [online, suggest] = useState<{ term: string; value: string }>(),
    [loading, wait] = useState(false);
  const meanings = useMeanings(lang, term);
  const suggestions = [
    ...new Set([...meanings, ...(online?.term === term ? [online.value] : [])]),
  ];
  async function lookup() {
    if (new TextEncoder().encode(term).length > 500)
      return notify(t("Максимум 500 байт", "Maximum 500 bytes"));
    wait(true);
    try {
      const r = await fetch(
        "https://api.mymemory.translated.net/get?" +
          new URLSearchParams({ q: term, langpair: lang + "|ru" }),
        { signal: AbortSignal.timeout(8000) },
      );
      const json = await r.json(),
        value = json.responseData?.translatedText;
      if (
        !r.ok ||
        Number(json.responseStatus) !== 200 ||
        json.quotaFinished ||
        typeof value !== "string" ||
        !value.trim() ||
        value.length > 200
      )
        throw Error();
      suggest({ term, value });
    } catch {
      notify(
        t(
          "Перевод недоступен. Введи его вручную.",
          "Unavailable. Enter a translation manually.",
        ),
      );
    } finally {
      wait(false);
    }
  }
  const duplicate = b.words.find(
    (x) => key(x.term) === key(term) && x.id !== word?.id,
  );
  function submit(start = false) {
    if (duplicate || !norm(term)) return;
    const meanings = ru.map((s) => s.trim()).filter(Boolean);
    if (
      !meanings.length ||
      meanings.some((x) => !norm(x)) ||
      new Set(meanings.map(norm)).size !== meanings.length
    )
      return notify(t("Нужны разные переводы", "Enter distinct translations"));
    const w = {
      ...(word ?? { stage: 0, due: 0, id: crypto.randomUUID() }),
      term: term.trim().replace(/\s+/g, " "),
      ru: meanings,
      sets,
      example: context.trim(),
    };
    if (
      save({
        ...b,
        words: word
          ? b.words.map((x) => (x.id === w.id ? w : x))
          : [w, ...b.words],
      })
    ) {
      close();
      if (start) train?.(w);
    }
  }
  return (
    <Modal
      title={
        word ? t("Карточка", "Edit card") : t("Добавить слово", "Add word")
      }
      close={close}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(
            (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ===
              "train",
          );
        }}
      >
        <label>
          {lang === "en" ? "English" : "Español"}
          <div className="row">
            <input
              autoFocus
              maxLength={200}
              placeholder={t("Слово или фраза", "Word or phrase")}
              value={term}
              onChange={(e) => set(e.target.value)}
            />
            {!!term && <Audio text={term} lang={lang} t={t} />}
          </div>
        </label>
        {duplicate && (
          <small>
            {t("Уже есть", "Already saved")} · {duplicate.ru.join(", ")}
          </small>
        )}
        <div>
          {t("Переводы на русский", "Russian meanings")} · {ru.length}/3
        </div>
        {ru.map((s, i) => (
          <div className="row" key={i}>
            <input
              aria-label={"RU " + (i + 1)}
              maxLength={200}
              value={s}
              onChange={(e) =>
                translate(ru.map((v, j) => (j === i ? e.target.value : v)))
              }
            />
            {ru.length > 1 && (
              <button
                type="button"
                className="icon"
                onClick={() => translate(ru.filter((_, j) => j !== i))}
              >
                <Trash2 />
              </button>
            )}
          </div>
        ))}
        <div className="row wrap">
          {ru.length < 3 && (
            <button type="button" onClick={() => translate([...ru, ""])}>
              + {t("Перевод", "Meaning")}
            </button>
          )}
          {suggestions.map((x) => (
            <button
              type="button"
              className="link"
              key={x}
              disabled={
                ru.some((r) => norm(r) === norm(x)) ||
                ru.filter(Boolean).length === 3
              }
              onClick={() => translate([...ru.filter(Boolean), x])}
            >
              {x}
            </button>
          ))}
        </div>
        {meanings.length > 0 && (
          <small>
            <a href="./dictionaries.txt" target="_blank" rel="noreferrer">
              FreeDict + WikDict · CC BY-SA 4.0
            </a>
          </small>
        )}
        <details>
          <summary>{t("Перевести онлайн", "Translate online")}</summary>
          <p>
            {t(
              "По запросу текст отправится выбранному сервису. Он может сохранить его.",
              "Only on request. The provider may store this text.",
            )}
          </p>
          <div className="row">
            <button
              type="button"
              onClick={lookup}
              disabled={loading || !term.trim()}
            >
              {loading ? "…" : "MyMemory"}
            </button>
            <a
              target="_blank"
              rel="noreferrer"
              href={
                "https://translate.google.com/?sl=" +
                lang +
                "&tl=ru&text=" +
                encodeURIComponent(term) +
                "&op=translate"
              }
            >
              Google Translate ↗
            </a>
          </div>
        </details>
        <label>
          {t("Пример в контексте", "Example sentence")}
          <textarea
            maxLength={400}
            value={context}
            onChange={(e) => edit(e.target.value)}
          />
        </label>
        <details>
          <summary>
            {t("Наборы", "Sets")} · {sets.length}
          </summary>
          {b.sets.map((s) => (
            <label className="row" key={s.id}>
              <input
                type="checkbox"
                checked={sets.includes(s.id)}
                onChange={(e) =>
                  group(
                    e.target.checked
                      ? [...sets, s.id]
                      : sets.filter((x) => x !== s.id),
                  )
                }
              />
              {deckName(s, t)}
            </label>
          ))}
        </details>
        {word && (
          <small>
            {labels(t)[status(word)]}{" "}
            {word.due > Date.now() &&
              " · " +
                t("Повторить ", "Review ") +
                new Date(word.due).toLocaleString(t("ru", "en"))}
          </small>
        )}
        <button
          className="primary"
          disabled={!!duplicate || !norm(term) || !ru.some((x) => norm(x))}
        >
          {t("Сохранить", "Save")}
        </button>
        {train && (
          <button
            type="submit"
            value="train"
            disabled={!!duplicate || !norm(term) || !ru.some((x) => norm(x))}
          >
            {t("Сохранить и тренировать", "Save & practice")}
          </button>
        )}
      </form>
    </Modal>
  );
}

export function Dictionary({
  p,
  start,
  deck,
  change,
}: {
  p: Props;
  start: (w: Word[]) => void;
  deck: string;
  change: (v: string) => void;
}) {
  const { b, t, data, save } = p;
  const [query, search] = useState(""),
    [kind, filter] = useState(""),
    [state, pick] = useState(""),
    [limit, more] = useState(50);
  const [selected, select] = useState(new Set<string>()),
    [edit, open] = useState<Word | "new">();
  const [grouping, group] = useState(false);
  const current = b.sets.find((s) => s.id === deck);
  const clear = () => {
    select(new Set());
    more(50);
  };
  const choose = (id: string) => {
    change(id);
    search("");
    filter("");
    pick("");
    clear();
  };
  const searchKey = key(query);
  const matches = b.words.filter(
    (w) =>
      (!deck || w.sets.includes(deck)) &&
      (!state || state === status(w)) &&
      (!kind ||
        (kind === "star" ? w.star : isPhrase(w) === (kind === "phrase"))) &&
      (!searchKey || key([w.term, ...w.ru].join(" ")).includes(searchKey)),
  );
  const checked = matches.filter((w) => selected.has(w.id));
  const visibleIds = new Set(checked.map((w) => w.id));
  function modify(ids: Set<string>, fn: (w: Word) => Word | null) {
    const words = b.words.flatMap((w) => (ids.has(w.id) ? (fn(w) ?? []) : w));
    if (save({ ...b, words })) {
      clear();
      group(false);
    }
  }
  const remove = async (ids: Set<string>) => {
    if (
      await confirmAction(
        t(
          "Удалить из словаря и всех наборов?",
          "Delete from dictionary and all sets?",
        ) +
          " (" +
          ids.size +
          ")",
        t("Удалить", "Delete"),
      )
    )
      modify(ids, () => null);
  };
  async function nameSet(s?: Deck) {
    const name = (
      await askName(
        t("Название набора", "Set name"),
        t("Сохранить", "Save"),
        s ? deckName(s, t) : "",
      )
    )?.trim();
    if (!name) return;
    if (
      name.length > 60 ||
      b.sets.some((x) => s?.id !== x.id && key(deckName(x, t)) === key(name))
    )
      return notify(
        t(
          "Нужно уникальное имя до 60 символов",
          "Use a unique name up to 60 characters",
        ),
      );
    const item = { id: s?.id ?? crypto.randomUUID(), name, pinned: s?.pinned };
    if (
      save({
        ...b,
        sets: s
          ? b.sets.map((x) => (x.id === s.id ? item : x))
          : [item, ...b.sets],
      })
    ) {
      if (!s && grouping) {
        return;
      }
      choose(item.id);
    }
  }
  async function drop() {
    if (
      (await confirmAction(
        t(
          "Удалить набор? Слова останутся в словаре.",
          "Delete set? Words stay in your dictionary.",
        ),
        t("Удалить набор", "Delete set"),
      )) &&
      save({
        ...b,
        sets: b.sets.filter((s) => s.id !== deck),
        words: b.words.map((w) => ({
          ...w,
          sets: w.sets.filter((x) => x !== deck),
        })),
      })
    )
      choose("");
  }
  return (
    <>
      <div className="row between wrap">
        <h1>
          {t("Словарь", "Dictionary")} <small>{b.words.length}</small>
        </h1>
        <Backup {...p} />
        <button className="primary" onClick={() => open("new")}>
          <Plus />
          {t("Добавить слово", "Add word")}
        </button>
      </div>
      <section className="panel">
        <div className="row wrap">
          <SetSelect b={b} t={t} value={deck} change={choose} />
          <button
            onClick={() => {
              clear();
              nameSet();
            }}
          >
            <FolderPlus />
            {t("Новый набор", "New set")}
          </button>
          {current && (
            <>
              <button
                className="icon"
                title={t("Переименовать", "Rename")}
                onClick={() => nameSet(current)}
              >
                <Pencil />
              </button>
              <button
                className="icon"
                title={t("Удалить набор", "Delete set")}
                onClick={drop}
              >
                <Trash2 />
              </button>
            </>
          )}
          <button
            className="primary push"
            disabled={!matches.length}
            onClick={() => start(checked.length ? checked : matches)}
          >
            <Play />
            {t("Тренировать", "Practice")} · {checked.length || matches.length}
          </button>
        </div>
        <div className="row wrap filters">
          <label className="row">
            <Search />
            <input
              type="search"
              placeholder={t(
                "Найти слово или перевод",
                "Find word or translation",
              )}
              value={query}
              onChange={(e) => {
                search(e.target.value);
                clear();
              }}
            />
          </label>
          <Picker
            label={t("Тип записи", "Entry type")}
            value={kind}
            change={(v) => {
              filter(v);
              clear();
            }}
            options={[
              ["", t("Все записи", "All entries")],
              ["word", t("Слова", "Words")],
              ["phrase", t("Фразы", "Phrases")],
              ["star", t("Избранное", "Favorites")],
            ]}
          />
          <Picker
            label={t("Статус", "Stage")}
            value={state}
            change={(v) => {
              pick(v);
              clear();
            }}
            options={[
              ["", t("Все статусы", "All stages")],
              ...Object.entries(labels(t)),
            ]}
          />
        </div>
        <div className="row wrap toolbar">
          <label className="row">
            <input
              type="checkbox"
              disabled={!matches.length}
              checked={!!matches.length && checked.length === matches.length}
              onChange={(e) =>
                select(
                  new Set(e.target.checked ? matches.map((w) => w.id) : []),
                )
              }
            />
            {checked.length
              ? t("Выбрано", "Selected") + " " + checked.length
              : t("Выбрать все", "Select all") + " · " + matches.length}
          </label>
          {!!checked.length && (
            <>
              <button onClick={() => group(true)}>
                {t("В набор", "Add to set")}
              </button>
              {deck && (
                <button
                  onClick={() =>
                    modify(visibleIds, (w) => ({
                      ...w,
                      sets: w.sets.filter((id) => id !== deck),
                    }))
                  }
                >
                  {t("Убрать из набора", "Remove from set")}
                </button>
              )}
              <button onClick={() => modify(visibleIds, markKnown)}>
                {t("Знаю", "Known")}
              </button>
              <button
                onClick={() =>
                  modify(visibleIds, (w) => ({ ...w, stage: 1, due: 0 }))
                }
              >
                {t("Повторить", "Review")}
              </button>
              <button className="bad" onClick={() => remove(visibleIds)}>
                <Trash2 />
                {t("Удалить", "Delete")}
              </button>
            </>
          )}
        </div>
        {matches.slice(0, limit).map((w) => (
          <div className="entry row" key={w.id}>
            <input
              type="checkbox"
              aria-label={w.term}
              checked={selected.has(w.id)}
              onChange={(e) => {
                const ids = new Set(selected);
                if (e.target.checked) ids.add(w.id);
                else ids.delete(w.id);
                select(ids);
              }}
            />
            <Audio text={w.term} lang={data.lang} t={t} />
            <button className="term" onClick={() => open(w)}>
              <b>{w.term}</b>
              <span>{w.ru.join(", ")}</span>
            </button>
            <small className={status(w)}>{labels(t)[status(w)]}</small>
            <button
              className="icon"
              title={t("Избранное", "Favorite")}
              onClick={() =>
                modify(new Set([w.id]), (x) => ({ ...x, star: !x.star }))
              }
            >
              <Star fill={w.star ? "#f5b664" : "none"} />
            </button>
            <button
              className="icon"
              title={t("Удалить слово", "Delete word")}
              onClick={() => remove(new Set([w.id]))}
            >
              <Trash2 />
            </button>
          </div>
        ))}
        {!matches.length && (
          <p>
            {t(
              "Здесь пока нет слов. Измени фильтры или добавь слово.",
              "No matches. Change filters or add a word.",
            )}
          </p>
        )}
        {matches.length > limit && (
          <button onClick={() => more(limit + 50)}>
            {t("Показать ещё", "Show more")}
          </button>
        )}
      </section>
      {edit && (
        <Editor
          p={p}
          current={deck}
          word={edit === "new" ? undefined : edit}
          close={() => {
            open(undefined);
            clear();
            if (edit === "new") choose(deck);
          }}
        />
      )}
      {grouping && (
        <Modal
          title={t("Добавить в набор", "Add to set")}
          close={() => group(false)}
        >
          <button className="link" onClick={() => nameSet()}>
            + {t("Новый набор", "New set")}
          </button>
          {b.sets.map((s) => (
            <button
              className="full"
              key={s.id}
              onClick={() =>
                modify(visibleIds, (w) => ({
                  ...w,
                  sets: [...new Set([...w.sets, s.id])],
                }))
              }
            >
              {deckName(s, t)}
            </button>
          ))}
        </Modal>
      )}
    </>
  );
}
