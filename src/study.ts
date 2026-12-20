import { courses, type Lesson } from "./lessons";
import { scenes } from "./scenes";
import { argentina } from "./argentina";
import {
  levels,
  key,
  initial,
  type Book,
  type Lang,
  type T,
  type Report,
} from "./model";
import {
  grammar,
  shuffle,
  practice,
  type Item,
  type Session,
} from "./practice";
import { packs } from "./vocab";
type Level = (typeof levels)[number];
export type Reading = (typeof argentina)[number] | (typeof scenes.en)[number];
function question(text: string, line: string, tip?: string): Item {
  const [prompt, ...options] = line.split("/");
  return {
    mode: "reading",
    passage: text,
    prompt,
    options: shuffle(options),
    answers: [options[0]],
    hint: tip,
  };
}
function arrange(sentence: string): Item {
  return {
    mode: "restore",
    prompt: "",
    tokens: shuffle(sentence.split(" ")),
    answers: [sentence],
  };
}
export function structures(
  lesson: Lesson,
  t: T,
  form: "choice" | "type" | "order" | "proofread" | "mixed",
): Session {
  const session = grammar(lesson, t);
  session.form = form;
  if (form === "mixed") {
    session.items = (["choice", "order", "type"] as const).flatMap(
      (f) => structures(lesson, t, f).items,
    );
    return session;
  }
  if (form === "proofread") {
    session.items = session.items.map((q) => {
      const fill = (v: string) => q.prompt.replace("_", v).trim();
      return {
        mode: "reading",
        prompt: t("Найди верную фразу", "Find the correct sentence"),
        answers: q.answers.map(fill),
        options: q.options!.map(fill),
        hint: q.hint,
      };
    });
    return session;
  }
  if (form === "choice") return session;
  session.items = session.items.map((q) => {
    const answer = q.answers[0];
    if (form === "order")
      return { ...arrange(q.prompt.replace("_", answer).trim()), hint: q.hint };
    return {
      ...q,
      options: undefined,
      prompt: q.prompt + "  (" + answer[0] + "… · " + answer.length + ")",
    };
  });
  return session;
}
export function readLesson(l: Reading): Session {
  const items = [question(l.text, l.question)];
  if ("words" in l) {
    items.push(question("", l.gap, l.tip));
    for (const { term, ru } of shuffle(l.words)) {
      const others = shuffle(l.words.filter((x) => x.term !== term)).slice(
        0,
        2,
      );
      items.push({
        mode: "reading",
        prompt: ru,
        options: shuffle([term, ...others.map((x) => x.term)]),
        answers: [term],
      });
    }
    const [sentence, word] = l.gap.split("/");
    items.push(arrange(sentence.replace("_", word)));
  } else {
    items.push(question(l.text, l.reply), arrange(l.phrase));
  }
  return { title: l.title, lesson: l, items };
}
export function includeSet(b: Book, l: (typeof argentina)[number]): Book {
  const sets = b.sets.some((s) => s.id === l.id)
    ? b.sets
    : [...b.sets, { id: l.id, name: "🇦🇷 " + l.title }];
  const words = [...b.words];
  for (const { term, ru } of l.words) {
    const i = words.findIndex((w) => key(w.term) === key(term));
    if (i === -1)
      words.unshift({
        id: crypto.randomUUID(),
        term,
        ru: [ru],
        sets: [l.id],
        stage: 0,
        due: 0,
        example: l.text
          .split(/(?<=[.!?])\s/)
          .find((s) => key(s).includes(key(term))),
      });
    else if (!words[i].sets.includes(l.id))
      words[i] = { ...words[i], sets: [...words[i].sets, l.id] };
  }
  return { ...b, sets, words };
}
export function finishLesson(
  b: Book,
  id: string,
  right: number,
  total: number,
  now = Date.now(),
): Book {
  const streak = right === total ? (b.results?.[id]?.streak ?? 0) + 1 : 0;
  const due = now + [0, 1, 3, 7, 14, 30][Math.min(5, streak)] * 86400000;
  return {
    ...b,
    results: { ...b.results, [id]: { right, total, streak, due } },
  };
}
const samples = {
  en: [
    "The shop opens at ten on Mondays. Today is Monday and it is nine.|Is the shop open yet?/No/Yes/Only on Sundays",
    "I bought two tickets for the afternoon show, but Pat works until six. Could we swap them for evening tickets?|Why does the writer want a change?/Pat is busy/The show is cancelled/The tickets cost too much",
    "The landlord agreed to fix the leak provided we gave the plumber access before noon. We both work mornings, so I left a key with a neighbour.|What problem did the key solve?/Access during working hours/The cost of repairs/The cause of the leak",
    "The proposed footbridge would shorten my commute. Still, until the council publishes a maintenance budget, I struggle to see how it can promise a lasting benefit.|What is the speaker questioning?/Long-term upkeep/The location/The time saved",
    "That the committee could afford to pronounce the scheme a success owed rather more to its discreet revision of the benchmarks than to any discernible improvement in outcomes.|What is implied?/The standards shifted to flatter the results/The committee spent too much/The outcomes exceeded the original standards",
  ],
  es: [
    "La tienda abre a las diez los lunes. Hoy es lunes y son las nueve.|¿Ya está abierta?/No/Sí/Solo los domingos",
    "Compré dos entradas para la sesión de la tarde, pero Ana trabaja hasta las seis. ¿Podemos cambiarlas por dos para la noche?|¿Por qué se pide el cambio?/Por el horario de Ana/Por una cancelación/Por el precio",
    "El dueño aceptó reparar la fuga siempre que dejáramos entrar al fontanero antes del mediodía. Los dos trabajamos por la mañana, así que le dejé una llave al vecino.|¿Qué resolvió la llave?/El acceso durante el horario laboral/El coste de la obra/El origen de la fuga",
    "La pasarela acortaría mi trayecto. Aun así, mientras no se publique un presupuesto de mantenimiento, me cuesta creer en la duración de ese beneficio.|¿Qué cuestiona la persona?/La conservación a largo plazo/La ubicación/El ahorro de tiempo",
    "Que la comisión pudiera calificar el plan de exitoso se debió más a la discreta revisión de los indicadores de referencia que a una mejora apreciable de los resultados.|¿Qué se insinúa?/Se ajustaron los criterios para favorecer la evaluación/Se gastó demasiado/Se superaron los objetivos originales",
  ],
};
export function exam(lang: Lang, level: Report["exam"], t: T): Session {
  const placement = level === "placement";
  const items = (placement ? levels : [level]).flatMap((l) => {
    const grammarItems = shuffle(courses[lang].filter((x) => x.level === l))
      .slice(0, placement ? 3 : 10)
      .map((lesson) => ({
        ...grammar(lesson, t).items[0],
        topic: lesson.title,
        skill: "usage" as const,
      }));
    const pool = initial[lang].words.filter(
      (w) => packs[Number(w.sets[0].split("-")[1])][2] === l,
    );
    const vocab = practice(
      "choice",
      pool,
      lang,
      t,
      placement ? 2 : 6,
    ).items.map((q, i): Item => {
      const w = q.w!;
      if (!placement && i >= 4)
        return {
          mode: "letters",
          prompt: w.ru.join(" · "),
          answers: [w.term],
          tokens: shuffle([...w.term]),
          skill: "vocab",
          topic: w.term,
        };
      return { ...q, w: undefined, skill: "vocab", topic: w.term };
    });
    const [text, line] = samples[lang][levels.indexOf(l as Level)].split("|");
    const reading = placement
      ? [question(text, line)]
      : scenes[lang]
          .filter((x) => x.level === l)
          .flatMap((x) => [
            question(x.text, x.question),
            question(x.text, x.reply),
          ]);
    return shuffle([
      ...grammarItems,
      ...vocab,
      ...reading.map((q) => ({
        ...q,
        skill: "reading" as const,
        topic: q.prompt,
      })),
    ]).map((q) => ({ ...q, level: l }));
  });
  return {
    title: placement
      ? t("Оценка уровня", "Placement")
      : t("Итоговый тест · ", "Final test · ") + level,
    exam: level,
    items,
  };
}
export function score(
  exam: Report["exam"],
  items: Item[],
  wrong: Item[],
): Report {
  const placement = exam === "placement";
  const scores = (placement ? levels : ["usage", "vocab", "reading"]).map(
    (label) => {
      const group = items.filter(
        (q) => (placement ? q.level : q.skill) === label,
      );
      return {
        label,
        right: group.filter((q) => !wrong.includes(q)).length,
        total: group.length,
      };
    },
  );
  const index = scores.findIndex((s) => s.right / s.total < 0.8);
  const suggested = placement ? levels[index < 0 ? 4 : index] : exam;
  return {
    date: Date.now(),
    exam,
    suggested,
    scores,
    mistakes: wrong.map((q) => q.topic ?? q.prompt),
  };
}
