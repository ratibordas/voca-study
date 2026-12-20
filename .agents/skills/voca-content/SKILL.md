---
name: voca-content
description: Add or review original Voca grammar, dialogues, assessments, vocabulary or regional Spanish lessons. Use when changing what a learner studies.
---

1. Identify the language, level and observable skill. Check docs/curriculum.md and docs/argentina.md where relevant. Link primary sources for cultural or legal facts and identify regional variants.
2. Preserve published ids and the indexes of legacy packs and lessons. Append grammar to src/extended.ts. Each prompt needs one underscore, three distinct plausible choices and a single supported answer. Explain it in Russian and English. For a passage, ensure that the passage supports the question and answer, the vocabulary is useful and the reply task can be self-checked.
3. Try to defend each distractor as a native speaker. If two work, constrain the context or accept both. Test accents, repeated words, contractions and speech fallback. Do not present placement scores as certificates.
4. Update the OpenSpec scenarios for any new behaviour. Run npm run check and try an entire lesson including an error and retry in Microsoft Edge and Safari.
