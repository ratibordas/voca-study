import { argentina } from "./argentina";
import { initial, norm, type Lang } from "./model";
// Prefer everyday senses in the beginner readings. Always let the learner decide.
const core = `blue|azul|синий
green|verde|зелёный
black|negro|чёрный
white|blanco|белый
red|rojo|красный
brown|marrón|коричневый
yellow|amarillo|жёлтый
bag|bolsa|сумка
backpack|mochila|рюкзак
office|oficina|офис
ticket office|taquilla|билетная касса
train|tren|поезд
closed|cerrada|закрыто
open|abierto|открытый
tea|té|чай
coffee|café|кофе
juice|zumo|сок
lunch|almuerzo|обед
dinner|cena|ужин
table|mesa|стол
library|biblioteca|библиотека
entrance|entrada|вход
garden|jardín|сад
book|libro|книга
books|libros|книги
fruit|fruta|фрукты
water|agua|вода
work|trabajo|работа
home|casa|дом
neighbour|vecino|сосед
shift|turno|смена
parcel|paquete|посылка
today|hoy|сегодня
tomorrow|mañana|завтра
morning|la mañana|утро
afternoon|tarde|вторая половина дня
evening|la tarde|вечер
night|noche|ночь
price|precio|цена
time|tiempo|время
day|día|день
hour|hora|час
left|izquierda|лево
right|derecha|право
station|estación|станция
meet|conocer|знакомиться
before|antes|раньше
after|después|после
neighbourhood|barrio|район
street|calle|улица
square|plaza|площадь
people|gente|люди
name|nombre|имя
nine|nueve|девять
how much|cuánto|сколько
decision|decisión|решение
delay|retraso|задержка
budget|presupuesto|бюджет
evidence|prueba|доказательство
deadline|plazo|крайний срок
quote|cita|цитата
benefit|beneficio|польза
risk|riesgo|риск
attendance|afluencia|посещаемость
results|resultados|результаты`;
function vocabulary(lang: Lang) {
  const index = new Map<string, string[]>();
  function add(term: string, ...ru: string[]) {
    const head = norm(term);
    index.set(head, [...new Set([...(index.get(head) ?? []), ...ru])]);
  }
  for (const w of initial[lang].words) add(w.term, ...w.ru);
  for (const line of core.split("\n")) {
    const [en, es, ru] = line.split("|");
    add(lang === "en" ? en : es, ru);
  }
  if (lang === "es")
    for (const l of argentina)
      for (const w of l.words) {
        add(w.term, w.ru);
        if (/^(el|la|los|las) /i.test(w.term))
          add(w.term.replace(/^\S+ /, ""), w.ru);
      }
  return index;
}
const glossary = { en: vocabulary("en"), es: vocabulary("es") };
export function ranked(lang: Lang, term: string, external: string[]) {
  const preferred = glossary[lang].get(norm(term)) ?? [];
  const clean = external
    .map((x) =>
      x
        .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2")
        .replace(/\[\[|\]\]/g, "")
        .trim(),
    )
    .filter((x) => x && !/[\[\]{}|]/.test(x));
  return [...new Set([...preferred, ...clean])].slice(0, 6);
}
