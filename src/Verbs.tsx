import { Picker } from "./Controls";
import { useState } from "react";
import { shuffle, type Session } from "./practice";
import type { Lang, T } from "./model";
import { Audio } from "./ui";

const forms = {
  en: `be was/were been быть
become became become становиться
begin began begun начинать
break broke broken ломать
bring brought brought приносить
build built built строить
buy bought bought покупать
catch caught caught ловить
choose chose chosen выбирать
come came come приходить
cost cost cost стоить
cut cut cut резать
do did done делать
draw drew drawn рисовать
drink drank drunk пить
drive drove driven водить
eat ate eaten есть
fall fell fallen падать
feel felt felt чувствовать
find found found находить
fly flew flown летать
forget forgot forgotten забывать
get got got/gotten получать
give gave given давать
go went gone идти
grow grew grown расти
have had had иметь
hear heard heard слышать
keep kept kept хранить
know knew known знать
leave left left уходить
lose lost lost терять
make made made создавать
meet met met встречать
pay paid paid платить
put put put класть
read read read читать
run ran run бежать
say said said сказать
see saw seen видеть
send sent sent отправлять
sing sang sung петь
sit sat sat сидеть
sleep slept slept спать
speak spoke spoken говорить
swim swam swum плавать
take took taken брать
teach taught taught преподавать
tell told told рассказывать
think thought thought думать
understand understood understood понимать
wear wore worn носить
win won won выигрывать
write wrote written писать
arise arose arisen возникать
awake awoke awoken просыпаться
bear bore borne/born нести
beat beat beaten бить
bend bent bent сгибать
bet bet bet спорить
bind bound bound связывать
bite bit bitten кусать
bleed bled bled кровоточить
blow blew blown дуть
burn burnt/burned burnt/burned гореть
cast cast cast бросать
deal dealt dealt распределять
dig dug dug копать
dream dreamt/dreamed dreamt/dreamed мечтать
feed fed fed кормить
fight fought fought сражаться
forgive forgave forgiven прощать
freeze froze frozen замерзать
hang hung hung висеть
hide hid hidden прятать
hit hit hit ударять
hold held held держать
hurt hurt hurt ранить
lay laid laid класть
lead led led вести
lend lent lent одалживать
let let let позволять
lie lay lain лежать
ride rode ridden ездить
ring rang rung звонить
rise rose risen подниматься
sell sold sold продавать
shake shook shaken трясти
shine shone/shined shone/shined сиять
shoot shot shot стрелять
show showed shown/showed показывать
shut shut shut закрывать
spend spent spent тратить
stand stood stood стоять
steal stole stolen красть
stick stuck stuck приклеивать
strike struck struck ударять
throw threw thrown бросать
wake woke/waked woken/waked просыпаться
withdraw withdrew withdrawn отзывать`,
  es: `ser soy fui быть
estar estoy estuve находиться
ir voy fui идти
tener tengo tuve иметь
hacer hago hice делать
decir digo dije говорить
poder puedo pude мочь
poner pongo puse класть
querer quiero quise хотеть
saber sé supe знать
venir vengo vine приходить
traer traigo traje приносить
dar doy di давать
ver veo vi видеть
oír oigo oí слышать
salir salgo salí выходить
dormir duermo dormí спать
pedir pido pedí просить
sentir siento sentí чувствовать
pensar pienso pensé думать
empezar empiezo empecé начинать
volver vuelvo volví возвращаться
jugar juego jugué играть
conocer conozco conocí знать
conducir conduzco conduje водить
traducir traduzco traduje переводить
seguir sigo seguí следовать
elegir elijo elegí выбирать
leer leo leí читать
caer caigo caí падать
andar ando anduve ходить
contar cuento conté считать
encontrar encuentro encontré находить
entender entiendo entendí понимать
perder pierdo perdí терять
recordar recuerdo recordé помнить
repetir repito repetí повторять
cerrar cierro cerré закрывать
preferir prefiero preferí предпочитать
probar pruebo probé пробовать`,
};
export function verbs(lang: Lang) {
  return forms[lang].split("\n").map((line) => line.split(" "));
}
export function Verbs({
  lang,
  t,
  run,
}: {
  lang: Lang;
  t: T;
  run: (s: Session) => void;
}) {
  const list = verbs(lang),
    [form, pick] = useState(1);
  const labels =
    lang === "en"
      ? ["Infinitive", "Past Simple", "Past Participle"]
      : ["Infinitivo", "Presente · yo", "Indefinido · yo"];
  const drill = () =>
    run({
      title: labels[form],
      items: shuffle(list)
        .slice(0, 10)
        .map((row) => ({
          mode: "verb",
          prompt: row[0] + " · " + row[3],
          answers: row[form].split("/"),
          hint: row.slice(0, 3).join(" → "),
        })),
    });
  return (
    <section className="stack panel">
      <h2>
        {t("Неправильные глаголы", "Irregular verbs")} · {list.length}
      </h2>
      <div className="row wrap">
        <Picker
          label={t("Форма глагола", "Verb form")}
          value={form}
          options={[1, 2].map((n) => [n, labels[n]])}
          change={(v) => pick(+v)}
        />
        <button className="primary" onClick={drill}>
          {t("Тренировать", "Practice")} · 10
        </button>
      </div>
      <details>
        <summary>{t("Таблица форм", "Verb table")}</summary>
        {list.map(([base, a, b, meaning]) => (
          <div className="entry row wrap" key={base}>
            <Audio t={t} lang={lang} text={base} />
            <b>{base}</b> {a} · {b} <small>{meaning}</small>
          </div>
        ))}
      </details>
    </section>
  );
}
