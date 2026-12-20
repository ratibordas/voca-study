import type { Props, Report } from "./model";
export function ReportCard({
  report: r,
  t,
}: {
  report: Report;
  t: Props["t"];
}) {
  const placement = r.exam === "placement";
  const overall = r.scores.reduce((n, s) => n + s.right, 0);
  const titles: Record<string, string> = {
    usage: t("Грамматика", "Grammar"),
    reading: t("Чтение и общение", "Reading & interaction"),
    vocab: t("Словарь", "Vocabulary"),
  };
  const strong = r.scores.filter((s) => s.right / s.total >= 0.8);
  return (
    <div className="report">
      <small>
        {new Date(r.date).toLocaleDateString(t("ru", "en"))} ·{" "}
        {placement
          ? t("Оценка уровня", "Placement")
          : r.exam + " · " + overall + "/20"}
      </small>
      <h3>
        {placement
          ? strong.length === 5
            ? t("C1 · все ступени пройдены", "C1 · all stages passed")
            : t("Старт курса · ", "Start at ") + r.suggested
          : overall >= 16
            ? t("Тест пройден", "Passed")
            : t("Стоит повторить", "Review suggested")}
      </h3>
      {r.scores.map((s) => (
        <div className="row" key={s.label}>
          <b>{titles[s.label] ?? s.label}</b>
          <progress value={s.right} max={s.total} />
          <small>
            {s.right}/{s.total}
          </small>
        </div>
      ))}
      {!!r.mistakes.length && (
        <p>
          {t("Повтори", "Review")} · {[...new Set(r.mistakes)].join(" · ")}
        </p>
      )}
    </div>
  );
}
