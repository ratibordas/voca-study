import { useEffect, useState } from "react";
import {
  CalendarPlus,
  Download,
  CloudCheck,
  RefreshCw,
  Bell,
} from "lucide-react";
import { dateKey, type Props, type T } from "./model";
import { saveEvent, studyDue } from "./calendar";
import { exportData } from "./Dictionary";
type Installer = Event & { prompt: () => Promise<void> };
let installer: Installer | null = null;
const signal = () => window.dispatchEvent(new Event("voca-install"));
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installer = e as Installer;
  signal();
});
window.addEventListener("appinstalled", () => {
  installer = null;
  signal();
});
function installed() {
  return (
    matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone
  );
}
export function Install({ p }: { p: Props }) {
  const { b, t, data, update, save } = p;
  const [, refresh] = useState(0);
  const [time, set] = useState(b.prefs.extra?.reminderTime || "19:00");
  const [failed, fail] = useState(false);
  const [busy, wait] = useState(false);
  const [offline, ready] = useState(false);
  useEffect(() => {
    const change = () => refresh((x) => x + 1);
    window.addEventListener("voca-install", change);
    let active = true;
    if ("serviceWorker" in navigator)
      navigator.serviceWorker.ready
        .then(async (reg) => {
          if (!reg.active || !active) return;
          const cached = await caches.match(
            new URL("./", document.baseURI).href,
          );
          if (active) ready(!!cached);
        })
        .catch(() => {});
    return () => {
      active = false;
      window.removeEventListener("voca-install", change);
    };
  }, []);
  const patch = (value?: string) =>
    save({
      ...b,
      prefs: {
        ...b.prefs,
        extra: {
          ...b.prefs.extra,
          reminderTime: value,
          reminderOff: undefined,
        },
      },
    });
  return (
    <>
      <details>
        <summary>{t("Установка и офлайн", "Install & offline")}</summary>
        <div className="stack">
          <b className="row">
            <CloudCheck size={19} />
            {offline
              ? t("Готово к работе без сети", "Ready offline")
              : t(
                  "Офлайн-доступ пока не подтверждён",
                  "Offline availability unconfirmed",
                )}
          </b>
          {installed() ? (
            <p>{t("Открыто как приложение", "Running as an app")}</p>
          ) : (
            <>
              <p>
                {t(
                  "До установки сохрани JSON. В Safari установленная Voca может открыться с отдельным хранилищем. Первый раз запусти её с интернетом, проверь оба словаря и при необходимости импортируй файл.",
                  "Export JSON first. Safari may use separate storage for the installed app. Open it online once, check both dictionaries and import if needed.",
                )}
              </p>
              <button onClick={() => exportData(data, update)}>
                <Download />
                {t("Скачать перед установкой", "Back up before installing")}
              </button>
              {installer && (
                <button
                  className="primary"
                  onClick={async () => {
                    try {
                      await installer?.prompt();
                    } catch {
                      fail(true);
                    } finally {
                      installer = null;
                      signal();
                    }
                  }}
                >
                  {t("Установить Voca", "Install Voca")}
                </button>
              )}
              <p>
                iPhone / iPad · Safari →{" "}
                {t(
                  "Поделиться → На экран «Домой»",
                  "Share → Add to Home Screen",
                )}
              </p>
              <p>
                Mac · Safari →{" "}
                {t("Файл → Добавить в Dock", "File → Add to Dock")}
              </p>
              <p>
                Edge / Android ·{" "}
                {t(
                  "Меню браузера → Приложения или «Установить», если доступно.",
                  "Browser menu → Apps or Install, if available.",
                )}
              </p>
            </>
          )}
          {"serviceWorker" in navigator && (
            <button
              disabled={busy}
              onClick={async () => {
                wait(true);
                fail(false);
                try {
                  const reg = await navigator.serviceWorker.getRegistration();
                  if (!reg) fail(true);
                  else await reg.update();
                } catch {
                  fail(true);
                } finally {
                  wait(false);
                }
              }}
            >
              <RefreshCw size={18} />
              {busy
                ? t("Проверяем…", "Checking…")
                : t("Проверить обновления", "Check for updates")}
            </button>
          )}
          {failed && (
            <small>
              {t(
                "Не удалось выполнить действие. Проверь подключение и поддержку браузера.",
                "Could not complete the request. Check your connection and browser support.",
              )}
            </small>
          )}
        </div>
      </details>
      <details>
        <summary>
          {t("Напоминание о занятии", "Study reminder")} ·{" "}
          {b.prefs.extra?.reminderTime ?? t("Выкл", "Off")}
        </summary>
        <div className="stack">
          <label>
            {t("Местное время", "Local time")}
            <input
              type="time"
              value={time}
              onChange={(e) => set(e.target.value)}
            />
          </label>
          <p>
            {t(
              "В открытой Voca напомним, если сегодня ещё нет верных ответов.",
              "While Voca is open, see a reminder if you have no correct answers today.",
            )}
          </p>
          <div className="row wrap">
            <button
              className="primary"
              disabled={!time}
              onClick={() => patch(time)}
            >
              {t("Напоминать в Voca", "Remind in Voca")}
            </button>
            {b.prefs.extra?.reminderTime && (
              <button onClick={() => patch()}>
                {t("Отключить", "Disable")}
              </button>
            )}
          </div>
          <p>
            {t(
              "При закрытом приложении используй календарь. Импортируй файл один раз и проверь сигнал. Событие повторяется ежедневно независимо от прогресса. Удаляется в календаре.",
              "For reminders when closed, import the file once and check the alert. This repeats daily regardless of progress. Remove it in your calendar.",
            )}
          </p>
          <button disabled={!time} onClick={() => saveEvent(time, t)}>
            <CalendarPlus />
            {t("В календарь · .ics", "Add to calendar · .ics")}
          </button>
        </div>
      </details>
    </>
  );
}
export function Reminder({
  p: { t, b, save },
  start,
}: {
  p: Props;
  start: () => void;
}) {
  if (!studyDue(b)) return null;
  return (
    <aside className="backupNotice row wrap">
      <Bell />
      <b>{t("Время для занятия", "Time to practise")}</b>
      <button className="primary push" onClick={start}>
        {t("К программе", "Open plan")}
      </button>
      <button
        onClick={() =>
          save({
            ...b,
            prefs: {
              ...b.prefs,
              extra: { ...b.prefs.extra, reminderOff: dateKey() },
            },
          })
        }
      >
        {t("Пропустить сегодня", "Skip today")}
      </button>
    </aside>
  );
}
export function Update({ t }: { t: T }) {
  const [pending, show] = useState(false);
  useEffect(() => {
    if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
    let reg: ServiceWorkerRegistration | undefined;
    const check = () => show(!!reg?.waiting);
    const found = () => reg?.installing?.addEventListener("statechange", check);
    navigator.serviceWorker
      .register("./sw.js", { updateViaCache: "none" })
      .then((r) => {
        reg = r;
        check();
        found();
        r.addEventListener("updatefound", found);
      })
      .catch(() => {});
    document.addEventListener("visibilitychange", check);
    return () => {
      reg?.removeEventListener("updatefound", found);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);
  return pending ? (
    <aside className="backupNotice row">
      <RefreshCw />
      {t(
        "Обновление готово. Закончи урок, закрой все окна Voca и открой снова.",
        "Update ready. Finish your lesson, close all Voca windows, then reopen.",
      )}
    </aside>
  ) : null;
}
