import { Picker } from "./Controls";
import { ChevronUp, ChevronDown } from "lucide-react";
import { type Props, type Book, deckName, defaults, levels } from "./model";
import { modeIds, modes } from "./practice";
export function Preferences({ p, titles }: { p: Props; titles: string[] }) {
  const { data, t, b, save } = p;
  const prefs = b.prefs;
  const patch = (v: Partial<Book["prefs"]>) =>
    save({ ...b, prefs: { ...prefs, ...v } });
  const names = {
    daily: t("Микс и цель", "Mix & goal"),
    quick: t("Быстрый старт", "Quick start"),
    sets: t("Мои наборы", "My sets"),
  };
  function move(i: number, n: number) {
    const order = [...prefs.order];
    [order[i], order[n]] = [order[n], order[i]];
    patch({ order });
  }
  function toggle<T>(items: T[], x: T) {
    return items.includes(x) ? items.filter((y) => y !== x) : [...items, x];
  }
  const pinned = b.sets.filter((s) => s.pinned);
  return (
    <>
      <label>
        {t("Размер текста", "Text size")}
        <Picker
          label={t("Размер текста", "Text size")}
          value={prefs.font}
          options={[90, 100, 110, 120, 130].map((n) => [n, n + "%"])}
          change={(v) => patch({ font: +v })}
        />
      </label>
      <label>
        {t("Произношение", "Pronunciation")}
        <Picker
          label={t("Произношение", "Pronunciation")}
          value={prefs.voice ?? (data.lang === "en" ? "en-US" : "es-ES")}
          options={
            data.lang === "en"
              ? [
                  ["en-US", "English · US"],
                  ["en-GB", "English · UK"],
                ]
              : [
                  ["es-ES", "Español · España"],
                  ["es-AR", "Español · Argentina"],
                  ["es-MX", "Español · México"],
                ]
          }
          change={(v) => patch({ voice: v as Book["prefs"]["voice"] })}
        />
      </label>
      <small>
        {t(
          "Если нужного голоса нет, используется доступный вариант языка.",
          "If the voice is unavailable, another accent may be used.",
        )}
      </small>
      <label>
        {t("Открывать при запуске", "Start page")}
        <Picker
          label={t("Открывать при запуске", "Start page")}
          value={prefs.start}
          options={titles.map((x, i) => [i, x])}
          change={(v) => patch({ start: +v })}
        />
      </label>
      <label>
        {t("Уровень для микса и курсов", "Mix and course level")} ·{" "}
        {data.lang.toUpperCase()}
        <Picker
          label={t("Уровень", "Level")}
          value={b.level ?? ""}
          options={[
            ["", t("Все уровни", "All levels")],
            ...levels.map((x) => [x, x] as [string, string]),
          ]}
          change={(v) => save({ ...b, level: v as Book["level"] })}
        />
      </label>
      <details>
        <summary>
          {t("Главная и быстрый старт", "Home and quick start")}
        </summary>
        <p>
          {t(
            "Покажи нужные блоки и расставь их по порядку.",
            "Choose and reorder your sections.",
          )}
        </p>
        {prefs.order.map((id, i) => (
          <div className="row" key={id}>
            <label className="row">
              <input
                type="checkbox"
                checked={!prefs.hidden.includes(id)}
                disabled={
                  prefs.hidden.length === 2 && !prefs.hidden.includes(id)
                }
                onChange={() => patch({ hidden: toggle(prefs.hidden, id) })}
              />
              {names[id]}
            </label>
            <button
              className="icon push"
              title={t("Выше", "Up")}
              disabled={!i}
              onClick={() => move(i, i - 1)}
            >
              <ChevronUp />
            </button>
            <button
              className="icon"
              title={t("Ниже", "Down")}
              disabled={i === 2}
              onClick={() => move(i, i + 1)}
            >
              <ChevronDown />
            </button>
          </div>
        ))}
        <h3>
          {names.quick} · {prefs.quick.length}/4
        </h3>
        {modeIds.map((id) => (
          <label className="row" key={id}>
            <input
              type="checkbox"
              checked={prefs.quick.includes(id)}
              disabled={
                prefs.quick.includes(id)
                  ? prefs.quick.length === 1
                  : prefs.quick.length >= 4
              }
              onChange={() => patch({ quick: toggle(prefs.quick, id) })}
            />
            {modes(t)[id][0]}
          </label>
        ))}
      </details>
      <details>
        <summary>
          {t("Закреплённые наборы", "Pinned sets")} · {pinned.length}/3
        </summary>
        {b.sets.map((s) => (
          <label className="row" key={s.id}>
            <input
              type="checkbox"
              checked={!!s.pinned}
              disabled={!s.pinned && pinned.length === 3}
              onChange={() =>
                save({
                  ...b,
                  sets: b.sets.map((item) =>
                    item === s ? { ...s, pinned: !s.pinned } : item,
                  ),
                })
              }
            />
            {deckName(s, t)}
          </label>
        ))}
      </details>
      <label className="row">
        <input
          type="checkbox"
          checked={prefs.compact}
          onChange={() => patch({ compact: !prefs.compact })}
        />
        {t("Компактный словарь", "Compact dictionary")}
      </label>
      <label className="row">
        <input
          type="checkbox"
          checked={prefs.still}
          onChange={() => patch({ still: !prefs.still })}
        />
        {t("Меньше анимации", "Reduce motion")}
      </label>
      <button onClick={() => patch(defaults)}>
        {t("Сбросить оформление и главную", "Reset layout and home")}
      </button>
    </>
  );
}
