import { Compass, LibraryBig, GripVertical } from "lucide-react";
import { useState } from "react";
import { Medal } from "./Milestones";
import { XP, dailyWords } from "./model";
import {
  ArrowUpRight,
  ChevronRight,
  Play,
  Timer,
  Layers,
  Flame,
  Check,
  Zap,
  Settings2,
  Star,
} from "lucide-react";
import {
  dateKey,
  deckName,
  status,
  shifted,
  streak,
  type Props,
  type Book,
  type T,
  type Word,
} from "./model";
import { modeIds, modes, eligible, type Mode } from "./practice";
import { Art } from "./Art";
import { packs } from "./vocab";
export function Modes({
  t,
  words,
  choose,
  ids = modeIds,
  filter = "",
}: {
  t: T;
  words: Word[];
  choose: (id: Mode) => void;
  ids?: Mode[];
  filter?: string;
}) {
  return (
    <div className="modes">
      {ids
        .filter((m) =>
          modes(t)[m].join(" ").toLowerCase().includes(filter.toLowerCase()),
        )
        .map((m) => {
          const i = modeIds.indexOf(m);
          const [title, info] = modes(t)[m],
            ok = words.some((w) => eligible(m, w));
          return (
            <button
              key={m}
              className={"tile tone" + (i % 4)}
              disabled={!ok}
              onClick={() => choose(m)}
            >
              <Art i={i} />
              <ArrowUpRight className="arrow" size={20} />
              <h3>{title}</h3>
              <span>
                {ok
                  ? info
                  : m === "context"
                    ? t("Нужен пример со словом", "Add an example")
                    : t("Нет подходящих слов", "No matching entries")}
              </span>
            </button>
          );
        })}
    </div>
  );
}
export function Week({ b, t }: { b: Book; t: T }) {
  return (
    <div className="week">
      {Array.from({ length: 7 }, (_, i) => {
        const d = shifted(i - ((new Date().getDay() + 6) % 7)),
          key = dateKey(d),
          done = b.days[key]?.right > 0;
        return (
          <div key={key} className={dateKey() === key ? "today" : ""}>
            <small>
              {d.toLocaleDateString(t("ru", "en"), { weekday: "short" })}
            </small>
            <b className={done ? "hit" : ""}>
              {done ? <Check size={16} /> : d.getDate()}
            </b>
          </div>
        );
      })}
    </div>
  );
}
export function Dashboard({
  p,
  nav,
  choose,
  settings,
}: {
  p: Props;
  nav: (n: number, id?: string) => void;
  choose: (id: Mode) => void;
  settings: () => void;
}) {
  const { b, t } = p,
    xp = (b.days[dateKey()]?.right || 0) * XP,
    ratio = Math.min(xp / b.goal, 1);
  const n = Math.min(10, dailyWords(b).length);
  const [drag, move] = useState<string>();
  const blocks = {
    daily: (
      <div className="top">
        <div className="heroStack">
          <div className="hero">
            <div className="tag">
              <Star size={16} fill="currentColor" />
              {t("Тренировка дня", "Daily practice")}
            </div>
            <h1>{t("Ежедневный микс", "Daily mix")}</h1>
            <div className="meta">
              <Layers />
              {n} {t("заданий", "tasks")}
              <i />
              <Timer />
              ~5 {t("мин", "min")}
            </div>
            <button onClick={() => (n ? choose("mix") : nav(1))}>
              <Play size={17} fill="currentColor" />
              {n
                ? t("Начать тренировку", "Start practice")
                : t("В словарь", "Dictionary")}
            </button>
          </div>
          <Medal b={b} t={t} />
        </div>
        <div className="goal panel">
          <div className="row between">
            <h3>{t("Цель на день", "Daily goal")}</h3>
            <button
              className="icon"
              onClick={settings}
              title={t("Настроить цель", "Set goal")}
            >
              <Settings2 />
            </button>
          </div>
          <div className="row xp">
            <div
              className="ring"
              style={{
                background:
                  "conic-gradient(var(--mint) " +
                  ratio * 360 +
                  "deg,var(--line) 0)",
              }}
            >
              <Zap size={30} fill="currentColor" />
            </div>
            <div>
              <h2>
                {xp} <span>/ {b.goal} XP</span>
              </h2>
              <div className="row">
                <Flame color="#ff9a55" fill="#ff9a55" size={18} />
                {t("Дней подряд", "Day streak")} · {streak(b)}
              </div>
            </div>
          </div>
          <Week b={b} t={t} />
        </div>
      </div>
    ),
    quick: (
      <>
        <div className="sectionHead">
          <h2>{t("Быстрый старт", "Quick start")}</h2>
          <button className="link" onClick={() => nav(2)}>
            {t("Все тренировки", "All activities")}
            <ChevronRight />
          </button>
        </div>
        <Modes ids={b.prefs.quick} t={t} words={b.words} choose={choose} />
      </>
    ),
    sets: (
      <>
        <div className="sectionHead">
          <h2>{t("Мои наборы", "My sets")}</h2>
          <button className="link" onClick={() => nav(1, "*")}>
            {t("Все наборы", "All sets")}
            <ChevronRight />
          </button>
        </div>
        <Sets b={b} t={t} open={(id) => nav(1, id)} short />
      </>
    ),
  };
  return (
    <>
      <div className="row shortcutsHome">
        <button className="link" onClick={() => nav(5)}>
          <Compass size={18} />
          {t("Моя программа", "My plan")}
        </button>
        <button className="link" onClick={() => nav(6)}>
          <LibraryBig size={18} />
          {t("Библиотека", "Library")}
        </button>
      </div>
      {b.prefs.order
        .filter((id) => !b.prefs.hidden.includes(id))
        .map((id) => (
          <div
            className={"block sortable " + (drag === id ? "moving" : "")}
            data-section={id}
            key={id}
          >
            {b.prefs.hidden.length < 2 && (
              <button
                className="grip icon"
                aria-label={t("Переместить блок", "Move section") + " " + id}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  move(id);
                }}
                onPointerCancel={() => move(undefined)}
                onPointerMove={(e) => {
                  if (drag !== id) return;
                  const target = document
                    .elementFromPoint(e.clientX, e.clientY)
                    ?.closest<HTMLElement>("[data-section]");
                  document
                    .querySelectorAll(".dropHere")
                    .forEach((x) => x.classList.remove("dropHere"));
                  if (target && target.dataset.section !== id)
                    target.classList.add("dropHere");
                  if (e.clientY < 65) window.scrollBy(0, -14);
                  if (e.clientY > innerHeight - 75) window.scrollBy(0, 14);
                }}
                onPointerUp={(e) => {
                  move(undefined);
                  const to = document
                    .elementFromPoint(e.clientX, e.clientY)
                    ?.closest<HTMLElement>("[data-section]")?.dataset.section;
                  document
                    .querySelectorAll(".dropHere")
                    .forEach((x) => x.classList.remove("dropHere"));
                  const order = [...b.prefs.order],
                    i = order.indexOf(to as typeof id);
                  if (i >= 0 && id !== to) {
                    order.splice(order.indexOf(id), 1);
                    order.splice(i, 0, id);
                    p.save({ ...b, prefs: { ...b.prefs, order } });
                  }
                }}
                onClick={(e) => {
                  if (!e.detail) settings();
                }}
              >
                <GripVertical size={17} />
              </button>
            )}
            {blocks[id]}
          </div>
        ))}
    </>
  );
}
export function Sets({
  b,
  t,
  open,
  short,
}: {
  b: Book;
  t: T;
  open: (s: string) => void;
  short?: boolean;
}) {
  return (
    <div className="sets">
      {(short
        ? [...b.sets]
            .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned))
            .slice(0, 3)
        : b.sets
      ).map((s) => {
        const words = b.words.filter((w) => w.sets.includes(s.id)),
          learned = words.filter((w) => status(w) === "known").length;
        return (
          <button className="panel set" key={s.id} onClick={() => open(s.id)}>
            <div className={"cover tone" + ((s.pack ?? 0) % 4)}>
              {s.pack === undefined
                ? "📚"
                : [
                    "✈️",
                    "🥑",
                    "💼",
                    "👋",
                    "🏃",
                    "🏠",
                    "⏰",
                    "🏙️",
                    "🏔️",
                    "😊",
                    "💬",
                    "💡",
                  ][s.pack]}
            </div>
            <div>
              <h3>{deckName(s, t)}</h3>
              <small>
                {s.pack != null && packs[s.pack][2] + " · "}
                {learned} / {words.length} {t("выучено", "learned")}
              </small>
              <progress max={words.length || 1} value={learned} />
            </div>
            <ChevronRight size={18} />
          </button>
        );
      })}
    </div>
  );
}
