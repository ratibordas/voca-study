import { combination } from "./context";
import { initial, norm, status, type Lang, type T, type Word } from "./model";
import type { Lesson } from "./lessons";
import { modes, type Mode } from "./modes";
export * from "./modes";
export function shuffle<T>(items: T[]) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const isPhrase = (w: Word) => /\s/.test(w.term.trim());
function position(w: Word) {
  return w.example?.toLowerCase().indexOf(w.term.toLowerCase()) ?? -1;
}
export function eligible(m: Mode, w: Word) {
  if (["sentence", "phrase", "gap"].includes(m)) return isPhrase(w);
  if (m === "proof") return /[a-záéíóúñ]{3}/i.test(w.term);
  if (m === "collocation") return !!combination(w);
  if (m === "context") return position(w) >= 0;
  if (m === "letters") return w.term.length <= 32 && w.term.length > 1;
  return true;
}
export type Item = {
  level?: string;
  topic?: string;
  passage?: string;
  skill?: "reading" | "usage" | "vocab";
  mode: Mode | "reading" | "grammar" | "verb" | "restore" | "hear";
  w?: Word;
  prompt: string;
  answers: string[];
  options?: string[];
  hint?: string;
  tokens?: string[];
};
export type Session = {
  title: string;
  plan?: string;
  form?: string;
  items: Item[];
  lesson?: { id: string };
  exam?: import("./model").Report["exam"];
};
export function grammar(l: Lesson, t: T): Session {
  return {
    title: l.title,
    lesson: l,
    items: shuffle(l.items).map(({ question, answers }) => ({
      mode: "grammar",
      prompt: question,
      answers: [answers[0]],
      options: shuffle(answers),
      hint: t(l.ru, l.en),
    })),
  };
}
export function practice(
  m: Mode,
  words: Word[],
  lang: Lang,
  t: T,
  limit = 10,
): Session {
  const priority = { due: 0, new: 1, learning: 2, known: 3 };
  const pool = words.filter((w) => eligible(m, w));
  const selected = shuffle(pool)
    .sort((a, b) => priority[status(a)] - priority[status(b)])
    .slice(0, limit);
  const bank = [...pool, ...initial[lang].words.filter((w) => eligible(m, w))];
  const alternatives = shuffle(bank);
  const choices: Mode[] = [
    "choice",
    "reverse",
    "type",
    "letters",
    "check",
    "translate",
  ];
  const items = selected.map((w, i): Item => {
    const kind = m === "mix" ? choices[i % choices.length] : m;
    const mode = kind === "letters" && !eligible(kind, w) ? "type" : kind;
    const foreign = () => ({
      w,
      mode,
      prompt: w.ru.join(", "),
      answers: [w.term],
    });
    const native = { w, mode, prompt: w.term, answers: w.ru };
    if (mode === "collocation") {
      const { phrase, meaning } = combination(w)!;
      return {
        ...foreign(),
        prompt: meaning,
        answers: [phrase],
        tokens: shuffle(phrase.split(/\s+/)),
      };
    }
    if (mode === "proof") {
      const i = w.term.search(/[a-záéíóúñ]{3}/i) + 1;
      const replace = (x: string) =>
        w.term.slice(0, i) + x + w.term.slice(i + 1);
      return {
        ...foreign(),
        options: shuffle([w.term, replace(""), replace(w.term[i].repeat(2))]),
      };
    }
    if (mode === "type" || mode === "dictation") return foreign();
    if (mode === "cards" || mode === "translate") return native;
    if (mode === "missing")
      return {
        ...foreign(),
        hint: w.term.replace(/\p{L}/gu, (c, index) => (index % 2 ? "_" : c)),
      };
    if (mode === "sentence" || mode === "letters") {
      const tokens =
        mode === "sentence" ? w.term.split(/\s+/) : Array.from(w.term);
      return { ...foreign(), tokens: shuffle(tokens) };
    }
    if (mode === "context") {
      const p = position(w),
        s = w.example!;
      return {
        ...foreign(),
        prompt: s.slice(0, p) + "____" + s.slice(p + w.term.length),
      };
    }
    if (mode === "gap") {
      const parts = w.term.split(/\s+/),
        idx = Math.floor(Math.random() * parts.length),
        answer = parts[idx];
      parts[idx] = "____";
      return { ...foreign(), hint: parts.join(" "), answers: [answer] };
    }
    const reverse = mode === "reverse" || mode === "phrase";
    const others = new Set<string>();
    const correct = reverse ? w.term : w.ru[0];
    for (
      let j = 0, offset = Math.floor(Math.random() * alternatives.length);
      j < alternatives.length;
      j++
    ) {
      const other = alternatives[(j + offset) % alternatives.length];
      if (
        norm(other.term) === norm(w.term) ||
        other.ru.some((x) => w.ru.some((y) => norm(x) === norm(y)))
      )
        continue;
      const option = reverse ? other.term : other.ru[0];
      if (![...others].some((x) => norm(x) === norm(option)))
        others.add(option);
      if (others.size === 3) break;
    }
    if (mode === "check") {
      const yes = t("Верно", "True"),
        no = t("Неверно", "False"),
        ok = !others.size || Math.random() < 0.5;
      return {
        ...native,
        hint: ok ? correct : [...others][0],
        answers: [ok ? yes : no],
        options: [yes, no],
      };
    }
    return {
      ...(reverse ? foreign() : native),
      answers: [correct],
      options: shuffle([correct, ...others]),
    };
  });
  return { title: modes(t)[m][0], items };
}
