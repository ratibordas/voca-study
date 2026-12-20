import type { T } from "./model";
export const modes = (t: T) => ({
  cards: [
    t("Карточки", "Flashcards"),
    t("Вспомни перевод", "Recall the meaning"),
  ],
  choice: [
    t("Слово → перевод", "Pick the meaning"),
    t("Выбери перевод", "Multiple choice"),
  ],
  letters: [
    t("Конструктор", "Word builder"),
    t("Собери слово", "Arrange letters"),
  ],
  audio: [
    t("Аудирование", "Listening"),
    t("Узнай на слух", "Listen and choose"),
  ],
  reverse: [
    t("Перевод → слово", "Reverse quiz"),
    t("Найди оригинал", "Pick the original"),
  ],
  type: [t("Правописание", "Spelling"), t("Введи слово", "Type the word")],
  translate: [
    t("Перевод письменно", "Written translation"),
    t("Ответь по-русски", "Answer in Russian"),
  ],
  sentence: [
    t("Конструктор фраз", "Sentence builder"),
    t("Расставь слова", "Order the words"),
  ],
  phrase: [
    t("Подбор фраз", "Phrase match"),
    t("Найди нужную фразу", "Choose a phrase"),
  ],
  gap: [
    t("Пропущенное слово", "Missing word"),
    t("Дополни фразу", "Complete a phrase"),
  ],
  context: [
    t("В контексте", "In context"),
    t("Дополни пример", "Complete an example"),
  ],
  dictation: [
    t("Диктант", "Dictation"),
    t("Запиши на слух", "Type what you hear"),
  ],
  check: [
    t("Верю — не верю", "True or false"),
    t("Проверь перевод", "Verify the translation"),
  ],
  missing: [
    t("Пробелы", "Missing letters"),
    t("Восстанови слово", "Fill in missing letters"),
  ],
  sprint: [
    t("Спринт", "Sprint"),
    t("Выбери за 5 секунд", "Choose in 5 seconds"),
  ],
  proof: [
    t("Редактор", "Proofreader"),
    t("Выбери верное написание", "Choose the right spelling"),
  ],
  collocation: [
    t("Сочетания", "Collocations"),
    t("Собери сочетание", "Build the phrase"),
  ],
  mix: [t("Микс", "Mix"), t("Разные задания", "Mixed exercises")],
});
export type Mode = keyof ReturnType<typeof modes>;
export const modeIds = Object.keys(modes((s) => s)) as Mode[];
