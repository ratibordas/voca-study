import { ranked } from "./glossary";
import { useEffect, useState } from "react";
import { key, type Lang } from "./model";
type Index = Record<string, string[]>;
const loaded: Partial<Record<Lang, Index>> = {};
export function useMeanings(lang: Lang, term: string) {
  const [entries, set] = useState(loaded[lang]);
  useEffect(() => {
    if (loaded[lang]) return;
    const controller = new AbortController();
    fetch("./" + lang + ".json", { signal: controller.signal })
      .then((r) => r.json())
      .then((index) => {
        loaded[lang] = index;
        set(index);
      })
      .catch(() => {
        /* User entries and the built-in sets remain available. */
      });
    return () => controller.abort();
  }, [lang]);

  const head = lang === "en" ? key(term).replace(/^to /, "") : key(term);
  return ranked(
    lang,
    term,
    entries && Object.hasOwn(entries, head) ? entries[head] : [],
  );
}
