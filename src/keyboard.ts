import { norm } from "./model";
// Match each occurrence once, even when the same letter or word is repeated.
export function matchTokens(value: string, tokens: string[], letters: boolean) {
  const result: number[] = [];
  let rest = value.normalize().toLowerCase();
  while (rest) {
    const matches = tokens
      .map((x, i) => ({ i, x: x.normalize().toLowerCase() }))
      .filter(
        ({ i, x }) =>
          !result.includes(i) &&
          x &&
          (letters
            ? rest.startsWith(x)
            : rest === x || rest.startsWith(x + " ")),
      );
    const best = matches.sort((a, b) => b.x.length - a.x.length)[0];
    if (!best) break;
    result.push(best.i);
    rest = rest.slice(best.x.length + (letters ? 0 : 1));
  }
  return result;
}
export function completeToken(
  value: string,
  tokens: string[],
  used: number[],
  index: number,
) {
  const prefix = used.map((i) => tokens[i]).join(" ");
  const partial = value.slice(prefix.length).trim();
  return [
    prefix,
    partial && !norm(tokens[index]).startsWith(norm(partial)) ? partial : "",
    tokens[index],
  ]
    .filter(Boolean)
    .join(" ");
}
