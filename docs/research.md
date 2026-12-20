# Как подобрать задания для английского и испанского

## Грамматика от A1 до C1

[Уровни CEFR](https://learnenglish.britishcouncil.org/level/understand-your-english-level) описывают, что человек умеет делать на языке. Таблица предлагает по одной учебной задаче для каждого уровня. British Council объединяет материалы A1–A2 и B1–B2. Распределение английских тем внутри каждой пары — рекомендация для тренажёра. У Instituto Cervantes есть отдельные колонки для каждого уровня.

| Уровень | Английский | Испанский |
| --- | --- | --- |
| A1 | [Представиться и описать свой день](https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2) с *be* и Present Simple. | [Рассказать о себе](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/02_gramatica_inventario_a1-a2.htm) с *ser*, *estar* и правильными глаголами в настоящем времени (§ 9.1.1). |
| A2 | [Описать событие на фоне другого действия](https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2) с Past Simple и Past Continuous. | [Различить привычку и разовое событие](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/02_gramatica_inventario_a1-a2.htm) с *imperfecto* и *indefinido* (§ 9.1.2–3). |
| B1 | [Рассказать об опыте](https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2) с Present Perfect, *already* и *yet*. | [Выразить желание или сомнение](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/02_gramatica_inventario_b1-b2.htm) с *presente de subjuntivo* (§ 9.2.1). |
| B2 | [Обсудить последствия несостоявшегося события](https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2) с третьим и смешанным типами условных предложений. | [Вообразить иной исход](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/02_gramatica_inventario_b1-b2.htm) с *si hubiera… habría…* (§ 9.1, 15.3.6). |
| C1 | [Изменить смысловой акцент](https://learnenglish.britishcouncil.org/free-resources/grammar/c1/emphasis-cleft-sentences-inversion-auxiliaries) с помощью инверсии или конструкции *It was … that …*. | [Выразить уступку](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/02_gramatica_inventario_c1-c2.htm) с повтором глагола в *subjuntivo*, например *pase lo que pase* (§ 15.3.9). |

## Как построить тренировку

- **Грамматика.** Дать короткое задание, объяснить выбор формы и проверить то же правило в новой ситуации. Так устроены [мини-уроки British Council](https://learnenglish.britishcouncil.org/english-levels/improve-your-english-level/how-use-learnenglish-grammar-section).
- **Словарь.** Для одного набора слов чередовать карточку с озвучкой, выбор перевода, сборку слова из букв и диктант. Такую последовательность описывает [Lingualeo](https://lingualeo.com/ru/blog/2016/04/20/uchim-novyie-slova-v-lingualeo-basic/).
- **Повторение.** Дать возможность отдельно потренировать понимание на слух или вернуться к прошлым ошибкам. Эти режимы есть в [разделе практики Duolingo](https://blog.duolingo.com/guide-to-duolingo-practice-hub/).

## Озвучка в браузере

[Web Speech API, § 4.2](https://webaudio.github.io/web-speech-api/) позволяет читать текст через `speechSynthesis.speak()`. Для фразы задавать язык, например `en-US` или `es-ES`. Список `getVoices()` может обновиться после загрузки страницы, поэтому стоит слушать событие `voiceschanged`. Голос с `localService === true` синтезирует речь на устройстве. Другим голосам может понадобиться сеть. Если подходящего голоса нет, дать возможность открыть текст и продолжить без потери баллов.

## Перевод на русский со статической страницы

**MyMemory.** Для коротких фраз [метод GET](https://mymemory.translated.net/doc/spec.php) принимает `q` до 500 **байт** UTF-8 и `langpair` со значением `en|ru` или `es|ru`. Проверять размер можно через `new TextEncoder().encode(text).length`. [Суточная квота](https://mymemory.translated.net/doc/usagelimits.php) составляет 5 000 **символов** анонимно и 50 000 с действительным контактным адресом в параметре `de`. Для публичной страницы лучше обойтись без передачи адреса.

На момент проверки оба GET-запроса с заголовком `Origin: http://localhost:8000` вернули HTTP 200 и `Access-Control-Allow-Origin: *`. Это позволяет прочитать ответ из браузера без учётных данных. Проверены заголовки HTTP, поведение сервиса может измениться. Для [buenos días](https://api.mymemory.translated.net/get?q=buenos%20d%C3%ADas&langpair=es%7Cru) пришло «Доброе утро», а для [hello](https://api.mymemory.translated.net/get?q=hello&langpair=en%7Cru) — «Алло». Поэтому стоит показывать `responseData.translatedText` как редактируемую подсказку и оставлять ручной ввод при ошибке сети, `quotaFinished` или `responseStatus` вне диапазона успешных ответов.

[Условия MyMemory](https://mymemory.translated.net/terms-and-conditions) предусматривают длительное хранение переданных сегментов и участие сторонних поставщиков перевода. Отправлять только выбранную фразу по явному действию пользователя. Предупредить о передаче текста и исключить конфиденциальные данные.

**Google Cloud Translation.** Для подключения нужны [проект, включённый биллинг, активированный API и учётные данные](https://docs.cloud.google.com/translate/docs/setup). [Basic v2 принимает ключи API, Advanced v3 их не поддерживает](https://docs.cloud.google.com/translate/docs/authentication?hl=en). [Google рекомендует](https://docs.cloud.google.com/docs/authentication/api-keys-best-practices) добавлять ключ на сервере. Включать общий ключ в HTML или JavaScript статического сайта опасно из-за риска чужих расходов за счёт владельца проекта.
