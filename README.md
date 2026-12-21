<h1 align="center"><img src="public/voca.svg" width="35" alt=""> Voca</h1>

<p align="center">
  <strong>English and Spanish for Russian speakers</strong><br>
  Read a story, save a phrase with its original sentence, and practice it when it’s due.
</p>

<p align="center">
  <strong><a href="https://ratibordas.github.io/voca-study/">Open Voca</a></strong> ·
  <a href="docs/guide.ru.md">По-русски</a> ·
  <a href="#install-and-use-offline">Install</a> ·
  <a href="#backups-and-recovery">Backups</a>
</p>

<picture>
  <source media="(max-width: 540px) and (prefers-color-scheme: dark)" srcset="docs/screenshots/mobile-dark.png">
  <source media="(max-width: 540px)" srcset="docs/screenshots/mobile-light.png">
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/home-dark.png">
  <img src="docs/screenshots/home-light.png" width="100%" alt="English dashboard with a daily practice session, a grammar lesson on “to be” and the next story, A new neighbour">
</picture>

## Your first session

[Open Voca in your browser](https://ratibordas.github.io/voca-study/). No account or installation is required. Your dictionary and progress stay in this browser.

1. **Pick a language.** Use the flag in the top bar to switch between English and Spanish. Each has its own dictionary, progress and settings.
2. **Choose your interface.** Voca opens in Russian. For English menus, tap the gear and choose **Язык интерфейса → English** in each profile. Word meanings and translation exercises use Russian.
3. **Start a session.** Choose **Daily mix** for up to ten tasks, or open **My plan** to set a focus and a daily target of 5, 10 or 20 minutes. Unsure where to begin? Try **Courses → Check my level**.

## Turn a sentence into a flashcard

In the Spanish profile, open **Courses → Argentina → Una ronda de mate**. Sol has *yerba* and *agua caliente* (“hot water”) for her mate. You can learn the phrase without leaving the lesson.

<p align="center">
  <a href="docs/screenshots/select.png"><img src="docs/screenshots/select.png" width="32%" alt="Selecting agua caliente in a Spanish lesson opens the Save word menu"></a>
  <a href="docs/screenshots/save.png"><img src="docs/screenshots/save.png" width="32%" alt="A dictionary card with the Russian meaning горячая вода and the original Spanish sentence"></a>
  <a href="docs/screenshots/recall.png"><img src="docs/screenshots/recall.png" width="32%" alt="The flashcard shows the phrase, meaning, audio control and Again and Got it buttons"></a>
</p>

1. Select *agua caliente* with your mouse or a long press, then choose **Save word**.
2. Enter *горячая вода* as the Russian meaning. Voca keeps the sentence as an example.
3. Choose **Save & practice**. Recall the meaning, reveal the answer and rate it **Again** or **Got it**.

Missed a word? It goes straight back into the review queue. After your first correct answer, it comes back in ten minutes. [FSRS](https://github.com/open-spaced-repetition/ts-fsrs) schedules later reviews using your answer history.

## What you can study

The four-square menu opens every section, even if you’ve customized the navigation bar.

| Section | What to try |
| --- | --- |
| **Dictionary** | Start with 12 sets per language or make your own. Keep up to three Russian meanings, pronunciation, examples and common word combinations on one card. Select several entries to practice together. |
| **Practice** | Choose from 18 modes, including sentence building, dictation, proofreading and timed sprints. Filter by set or practice only words due for review. |
| **Library** | Read 100 short texts per language, 20 at each level. Pick a headline, fill in a gap or rebuild a sentence. To use your own text, paste up to 8,000 characters in **Practice**. |
| **Courses** | Explore 74 English and 73 Spanish grammar topics, practice verb forms and work through everyday situations. |
| **Argentina** | Learn how people use *vos*, share mate and navigate daily life in 18 Spanish lessons. Each lesson includes six words or expressions you can save as a set. |
| **Progress** | See which mistakes recur, what’s due next and how your accuracy changes over time. |

**Level checks** cover A1–C1 and are for self-assessment. The placement quiz has 30 questions. To pass a level test under **Courses → Tests**, answer at least 16 of 20 questions correctly. Scores exclude speaking, free writing and listening.

<details>
<summary>Keyboard shortcuts and typing tips</summary>

| Key | Action |
| --- | --- |
| Enter | Check your answer or continue |
| Number keys | Choose an answer |
| Space, then 1 or 2 | Reveal a flashcard, then rate it Again or Got it |
| F2 | Play pronunciation when available |
| Escape | Close the top dialog |

You can type answers or select tiles in the builders. Spanish accents matter. Capitalization and common punctuation are optional.

</details>

## Install and use offline

Open Voca online and wait for **Settings → Install & offline → Ready offline**. On iPhone or iPad, use **Share → Add to Home Screen** in Safari. On desktop or Android, choose the install option in your browser if available.

**Export your data before installing.** The Home Screen app on iOS can have separate storage. Open the installed app online once, check both language profiles and import your backup if needed.

- **Updates** download in the background while you use Voca online. When prompted, finish your lesson, close all Voca windows and reopen the app. You can also choose **Check for updates** under **Install & offline**.
- **Audio** uses your device’s speech voices. Some need a connection. Install English or Spanish voices on your device for offline listening.
- **Reminders** appear while Voca is open. For a daily alert when it’s closed, import the `.ics` file from **Settings → Study reminder** into your calendar.

## Backups and recovery

Voca saves changes in `localStorage`. There is no automatic sync between browsers or devices. Clearing site data or ending a private browsing session can erase your progress.

- **Save a copy.** Choose **Dictionary → Export JSON**. One plain-text file includes both dictionaries, sets, saved texts, settings and progress. Keep it private. Set a reminder under **Settings → Backup**.
- **Move to another device.** Choose **Dictionary → Import** there. **Restoring replaces both profiles.** Export the destination’s current data first.
- **Move between versions.** Since 1.1, backups track the app release and file format separately. For compatible files from a different release, you can download a converted copy before restoring. Keep the original, especially when moving to an older release. Voca rejects unknown formats.
- **Blank screen after an update?** Open the [recovery page](https://ratibordas.github.io/voca-study/start.html?v=1.2.3) online in the same browser profile. If startup stalls, look for **Download data** after five seconds. Save the file before taking any further steps. Keep your site data intact.

### Translation privacy

Suggestions come from the starter sets and local [FreeDict + WikDict dictionaries](public/dictionaries.txt). Only use **Translate online** if you’re comfortable sharing the phrase with [MyMemory](https://mymemory.translated.net/terms-and-conditions) or Google Translate. These services may retain the text.

## Run locally

Use Node.js 22.17 or later and npm. Voca is a static React and TypeScript app built with Vite. No API keys or backend are needed.

```sh
git clone https://github.com/ratibordas/voca-study.git
cd voca-study
npm ci
npm run dev
```

Open the local URL printed by Vite. To test offline behavior, run `npm run check` followed by `npx vite preview` and open the preview URL.

<details>
<summary>Tests and deployment</summary>

| Command | Purpose |
| --- | --- |
| `npm run check` | Run unit tests, type-check the project and build the static site in `dist/` |
| `npm run edge` | Run browser tests with Microsoft Edge installed |
| `npx playwright install webkit` | Install Playwright’s WebKit engine |
| `npm run webkit` | Run the same browser tests in WebKit |
| `openspec validate voca --type spec --strict` | Validate the specification with the OpenSpec CLI |

The browser suites use isolated profiles under `/voca-study/`. Follow the [Safari checklist](docs/agent-notes.md#safari) for native testing. GitHub Actions checks `main` and publishes `dist/` to GitHub Pages. Screenshots live under `docs/` and stay out of the offline download.

See the [specification](openspec/specs/voca/spec.md), [project instructions](AGENTS.md) and [development notes](docs/agent-notes.md) for storage rules, optional hooks and release checks.

</details>

## Releases

Select a version to read the full notes in Russian. The first release links to the original source tree.

| Version | Highlights |
| --- | --- |
| [1.2.3](docs/releases/1.2.3.md) | Reliable startup after updates, file integrity checks and a recovery page with JSON export |
| [1.2.2](docs/releases/1.2.2.md) | Home widgets for your next lesson and story |
| [1.2.1](docs/releases/1.2.1.md) | Mobile layout fixes for filters, file import and navigation |
| [1.2.0](docs/releases/1.2.0.md) | Installable app, offline status, update prompts and calendar reminders |
| [1.1.0](docs/releases/1.1.0.md) | Personal plans, 200 texts, spaced repetition, expanded courses and backup conversion |
| [1.0.0](https://github.com/ratibordas/voca-study/tree/ed73a075755805f9d5c39aa2d958d80edd572634) | English and Spanish profiles, vocabulary sets, practice, courses and assessments |

## Sources and credits

The offline English–Russian and Spanish–Russian dictionaries use FreeDict + WikDict data from Wiktionary contributors via DBnary. The dictionaries and their adaptations are licensed under CC BY-SA 4.0. See [attribution and changes](public/dictionaries.txt) and the [conversion script](scripts/lexicon.py).

Background reading in Russian covers the [curriculum](docs/curriculum.md), [Argentina lessons](docs/argentina.md), [learning methods](docs/methods.md), [research](docs/research.md) and [course design](docs/lingualeo.md).
