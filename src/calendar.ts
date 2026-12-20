import { dateKey, type Book, type T } from "./model";
const clock = (now: Date) => now.toTimeString().slice(0, 5);
export function studyDue(b: Book, now = new Date()) {
  const day = dateKey(now),
    settings = b.prefs.extra;
  return (
    !!settings?.reminderTime &&
    clock(now) >= settings.reminderTime &&
    settings.reminderOff !== day &&
    !b.days[day]?.right
  );
}
export function calendar(time: string, t: T, now = new Date()) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw Error("Invalid time");
  const start = new Date(now);
  if (time <= clock(now)) start.setDate(start.getDate() + 1);
  const title = t("Занятие в Voca", "Voca practice");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Voca//Practice//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:daily-" + time.replace(":", "") + "@ratibordas.github.io",
    "DTSTAMP:" +
      now
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d+Z$/, "Z"),
    "DTSTART:" +
      dateKey(start).replaceAll("-", "") +
      "T" +
      time.replace(":", "") +
      "00",
    "DURATION:PT10M",
    "RRULE:FREQ=DAILY",
    "SUMMARY:" + title,
    "URL:https://ratibordas.github.io/voca-study/",
    "BEGIN:VALARM",
    "TRIGGER:PT0S",
    "ACTION:DISPLAY",
    "DESCRIPTION:" + title,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
export function saveEvent(time: string, t: T) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([calendar(time, t)], { type: "text/calendar;charset=utf-8" }),
  );
  link.download = "voca-daily.ics";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}
