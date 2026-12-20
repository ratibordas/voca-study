import { ipa } from "./ipa";
import { packs } from "./vocab";
import type { Lang, Word } from "./model";
const pairs =
  `long journey|viaje largo|долгое путешествие|Поездка занимает два часа.
international airport|aeropuerto internacional|международный аэропорт|Мы в аэропорту.
return ticket|billete de ida y vuelta|билет туда и обратно|Покажи мне свой билет.
valid passport|pasaporte vigente|действующий паспорт|Это твой паспорт?
hand luggage|equipaje de mano|ручная кладь|У меня тяжёлый багаж.
pack a suitcase|hacer la maleta|собирать чемодан|Мне нужен чемодан поменьше.
direct flight|vuelo directo|прямой рейс|Наш рейс отправляется в шесть.
train station|estación de tren|железнодорожный вокзал|Встретимся на вокзале.
city centre|centro de la ciudad|центр города|Я люблю этот город.
sandy beach|playa de arena|песчаный пляж|Мы живём рядом с пляжем.
desert island|isla desierta|необитаемый остров|Они живут на острове.
stay at a hotel|alojarse en un hotel|остановиться в отеле|Далеко до отеля?
double room|habitación doble|двухместный номер|В номере есть балкон.
cross the street|cruzar la calle|переходить улицу|Мы живём на одной улице.
street map|mapa de calles|карта улиц|Можно посмотреть карту?
catch a train|tomar un tren|сесть на поезд|Мы приехали на поезде.
bus stop|parada de autobús|автобусная остановка|Я опоздал на автобус.
call a taxi|pedir un taxi|вызвать такси|Вызови такси, пожалуйста.
upon arrival|a la llegada|по прибытии|Во сколько прибытие?
departure time|hora de salida|время отправления|Проверь время отправления.
travel abroad|viajar al extranjero|ездить за границу|Я хочу путешествовать один.
book in advance|reservar con antelación|бронировать заранее|Я хотел бы забронировать столик.
fly non-stop|volar sin escalas|лететь без пересадок|Я предпочитаю летать ночью.
arrive on time|llegar a tiempo|прибыть вовремя|Мы надеемся приехать рано.
have breakfast|tomar el desayuno|завтракать|Я завтракаю дома.
lunch break|pausa para el almuerzo|обеденный перерыв|Обед готов.
make dinner|preparar la cena|готовить ужин|Что на ужин?
a loaf of bread|una barra de pan|буханка хлеба|Можно мне немного хлеба?
sparkling water|agua con gas|газированная вода|Вода холодная.
ground coffee|café molido|молотый кофе|Я пью чёрный кофе.
whole milk|leche entera|цельное молоко|Нам нужно ещё молоко.
green tea|té verde|зелёный чай|Хочешь чаю?
orange juice|zumo de naranja|апельсиновый сок|Я люблю свежий сок.
grated cheese|queso rallado|тёртый сыр|Этот сыр очень вкусный.
fried egg|huevo frito|яичница из одного яйца|Я сварил яйцо.
apple pie|tarta de manzana|яблочный пирог|На столе яблоко.
orange peel|piel de naranja|апельсиновая кожура|Хочешь апельсин?
ripe banana|plátano maduro|спелый банан|Он съел банан.
red meat|carne roja|красное мясо|Я редко ем мясо.
roast chicken|pollo asado|жареная курица|Мы заказали курицу.
fresh fish|pescado fresco|свежая рыба|Ты любишь рыбу?
a pinch of salt|una pizca de sal|щепотка соли|Передай соль, пожалуйста.
brown sugar|azúcar moreno|коричневый сахар|Без сахара, пожалуйста.
brown rice|arroz integral|бурый рис|Рис готов.
vegetable soup|sopa de verduras|овощной суп|Попробуй этот суп.
seasonal vegetables|verduras de temporada|сезонные овощи|Мы выращиваем овощи.
fresh fruit|fruta fresca|свежие фрукты|Я ем фрукты каждый день.
split the bill|dividir la cuenta|разделить счёт|Принесите счёт, пожалуйста.`.split(
    "\n",
  );
const index = new Map<
  string,
  { phrase: string; meaning: string; example: string; translation: string }
>();
packs
  .slice(0, 2)
  .flatMap((p) => p[3].split("\n"))
  .forEach((row, i) => {
    const [en, es, ru, translation] = pairs[i].split("|"),
      fields = row.split("|");
    index.set("en" + fields[0], {
      phrase: en,
      meaning: ru,
      translation,
      example: fields[3],
    });
    index.set("es" + fields[1], {
      phrase: es,
      meaning: ru,
      translation,
      example: fields[4],
    });
  });
const more =
  `hold a meeting|celebrar una reunión|провести встречу|The meeting starts at noon.|La reunión empieza al mediodía.|Встреча начнётся в полдень.
meet a deadline|cumplir la fecha límite|уложиться в срок|The deadline is Monday.|La fecha límite es el lunes.|Срок истекает в понедельник.
annual salary|salario anual|годовой оклад|We discussed my salary.|Hablamos de mi salario.|Мы обсудили мою зарплату.
former colleague|antiguo colega|бывший коллега|My colleague can help.|Mi colega puede ayudar.|Мой коллега может помочь.
complete a task|terminar una tarea|выполнить задачу|This task takes an hour.|Esta tarea lleva una hora.|Эта задача занимает час.
job interview|entrevista de trabajo|собеседование|I have an interview tomorrow.|Tengo una entrevista mañana.|Завтра у меня собеседование.
new employee|nuevo empleado|новый сотрудник|Each employee gets a key.|Cada empleado recibe una llave.|Каждый сотрудник получает ключ.
previous employer|empleador anterior|предыдущий работодатель|My employer pays for travel.|Mi empleador paga los viajes.|Работодатель оплачивает мои поездки.
start a company|fundar una empresa|основать компанию|The company is growing.|La empresa está creciendo.|Компания растёт.
head office|oficina central|главный офис|Our office is nearby.|Nuestra oficina está cerca.|Наш офис рядом.
join a team|unirse a un equipo|войти в команду|I trust the team.|Confío en el equipo.|Я доверяю команде.
launch a project|lanzar un proyecto|запустить проект|The project needs funding.|El proyecto necesita financiación.|Проекту нужно финансирование.
flexible schedule|horario flexible|гибкий график|Check the schedule first.|Consulta primero el horario.|Сначала проверь расписание.
write a report|redactar un informe|составить отчёт|I sent the report.|Envié el informe.|Я отправил отчёт.
gain experience|adquirir experiencia|набираться опыта|Experience matters.|La experiencia importa.|Опыт важен.
develop a skill|desarrollar una habilidad|развивать навык|Teaching is a skill.|Enseñar es una habilidad.|Преподавание — это навык.
get a promotion|recibir un ascenso|получить повышение|Ana got a promotion.|Ana recibió un ascenso.|Ана получила повышение.
sign a contract|firmar un contrato|подписать договор|Read the contract carefully.|Lee el contrato con atención.|Прочти договор внимательно.
hire staff|contratar personal|нанимать персонал|We need to hire a guide.|Necesitamos contratar a un guía.|Нам нужно нанять гида.
apply for a job abroad|solicitar un empleo en el extranjero|подать заявку на работу за границей|I want to apply for a job here.|Quiero solicitar un empleo aquí.|Я хочу подать заявку на работу здесь.
but nevertheless|pero sin embargo|и всё же|Nevertheless, we tried.|Sin embargo, lo intentamos.|И всё же мы попытались.
moreover, it seems|es más, parece|более того, похоже|Moreover, it is free.|Es más, es gratis.|Более того, это бесплатно.
therefore necessary|por lo tanto necesario|следовательно, необходимый|We must therefore wait.|Por lo tanto, debemos esperar.|Поэтому нам нужно подождать.
provided that you agree|siempre que aceptes|при условии твоего согласия|I will go provided that you agree.|Iré siempre que aceptes.|Я пойду при условии твоего согласия.
in spite of the delay|a pesar del retraso|несмотря на задержку|In spite of the rain, we left.|A pesar de la lluvia, nos fuimos.|Несмотря на дождь, мы ушли.
agree to some extent|estar de acuerdo hasta cierto punto|отчасти соглашаться|I agree to some extent.|Estoy de acuerdo hasta cierto punto.|Я отчасти согласен.
quite on the contrary|muy al contrario|совсем наоборот|On the contrary, sales rose.|Al contrario, las ventas subieron.|Напротив, продажи выросли.
save in the long run|ahorrar a largo plazo|сэкономить в перспективе|It pays off in the long run.|Vale la pena a largo plazo.|В долгосрочной перспективе это окупается.
provide compelling evidence|aportar pruebas convincentes|представить убедительные доказательства|We need compelling evidence.|Necesitamos pruebas convincentes.|Нам нужны убедительные доказательства.
challenge an assumption|cuestionar una suposición|оспорить предположение|That is an assumption.|Eso es una suposición.|Это предположение.
selection bias|sesgo de selección|смещение отбора|The sample shows bias.|La muestra presenta un sesgo.|В выборке есть смещение.
direct contradiction|contradicción directa|прямое противоречие|Can you explain the contradiction?|¿Puedes explicar la contradicción?|Можешь объяснить противоречие?
controversial issue|tema controvertido|спорная тема|The topic remains controversial.|El tema sigue siendo controvertido.|Тема остаётся спорной.
ambiguous wording|texto ambiguo|двусмысленная формулировка|The message was ambiguous.|El mensaje era ambiguo.|Сообщение было двусмысленным.
plausible explanation|explicación plausible|правдоподобное объяснение|It sounds plausible.|Suena plausible.|Звучит правдоподобно.
inevitable consequence|consecuencia inevitable|неизбежное последствие|A delay was inevitable.|El retraso era inevitable.|Задержка была неизбежна.
undermine trust|socavar la confianza|подрывать доверие|They tried to undermine trust.|Intentaron socavar la confianza.|Они попытались подорвать доверие.
highlight a risk|destacar un riesgo|подчеркнуть риск|I want to highlight a risk.|Quiero destacar un riesgo.|Хочу обратить внимание на риск.
refute an argument|refutar un argumento|опровергнуть довод|We tried to refute the claim.|Intentamos refutar la afirmación.|Мы попытались опровергнуть утверждение.
substantiate a claim|fundamentar una afirmación|обосновать утверждение|You need to substantiate your claim.|Debes fundamentar tu afirmación.|Тебе нужно обосновать утверждение.`.split(
    "\n",
  );
[2, 11]
  .flatMap((i) => packs[i][3].split("\n"))
  .forEach((row, i) => {
    const [en, es, meaning, ex1, ex2, translation] = more[i].split("|"),
      fields = row.split("|");
    index.set("en" + fields[0], {
      phrase: en,
      meaning,
      translation,
      example: ex1,
    });
    index.set("es" + fields[1], {
      phrase: es,
      meaning,
      translation,
      example: ex2,
    });
  });
export function exampleOf(lang: Lang, term: string) {
  return index.get(lang + term.toLowerCase())?.example;
}
export function contextFor(lang: Lang, term: string, example?: string) {
  const k = term.trim().toLowerCase(),
    entry = index.get(lang + k);
  return {
    ipa: Object.hasOwn(ipa[lang], k) ? ipa[lang][k] : "",
    collocations: entry ? entry.phrase + " — " + entry.meaning : "",
    exampleRu: entry && entry.example === example ? entry.translation : "",
  };
}
export function combination(w: Word) {
  const s =
    w.extra?.collocations ||
    (index.get("en" + w.term)?.phrase &&
      contextFor("en", w.term).collocations) ||
    contextFor("es", w.term).collocations;
  const [phrase, meaning] = s.split(" — ");
  return meaning && phrase ? { phrase, meaning } : undefined;
}
