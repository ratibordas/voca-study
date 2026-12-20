import { ChevronUp, ChevronDown } from "lucide-react";
import { type Props, type Data, deckName, defaults, levels } from "./model";
import { modeIds, modes } from "./practice";
export function Preferences({ p, titles }: { p: Props; titles: string[] }) {
  const { data, t, b, save, update } = p;
  const prefs = data.prefs;
  const patch = (v: Partial<Data["prefs"]>) =>
    update({ ...data, prefs: { ...prefs, ...v } });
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
        <select
          value={prefs.font}
          onChange={(e) => patch({ font: Number(e.target.value) })}
        >
          {[90, 100, 110, 120, 130].map((n) => (
            <option key={n} value={n}>
              {n}%
            </option>
          ))}
        </select>
      </label>
      <label>
        {t("Открывать при запуске", "Start page")}
        <select
          value={prefs.start}
          onChange={(e) => patch({ start: Number(e.target.value) })}
        >
          {titles.map((name, i) => (
            <option value={i} key={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t("Уровень для микса и курсов", "Mix and course level")} ·{" "}
        {data.lang.toUpperCase()}
        <select
          value={b.level ?? ""}
          onChange={(e) =>
            save({ ...b, level: e.target.value as typeof b.level })
          }
        >
          <option value="">{t("Все уровни", "All levels")}</option>
          {levels.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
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
