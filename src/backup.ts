import { version } from "../package.json";
import { schema, type Data } from "./model";
export const release = version;
const pattern =
  /^(0|[1-9]\d{0,7})\.(0|[1-9]\d{0,7})\.(0|[1-9]\d{0,7})(?:-([a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*))?$/;
export function compareVersions(a: string, b: string) {
  const x = pattern.exec(a),
    y = pattern.exec(b);
  if (!x || !y || a.length > 80 || b.length > 80)
    throw Error("Invalid release");
  for (let i = 1; i <= 3; i++)
    if (+x[i] !== +y[i]) return Math.sign(+x[i] - +y[i]);
  if (x[4] === y[4]) return 0;
  if (!x[4] || !y[4]) return x[4] ? -1 : 1;
  const left = x[4].split("."),
    right = y[4].split(".");
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const l = left[i],
      r = right[i];
    if (l === r) continue;
    if (!l || !r) return l ? 1 : -1;
    const nl = /^\d+$/.test(l),
      nr = /^\d+$/.test(r);
    if (nl !== nr) return nl ? -1 : 1;
    if (nl && l.length !== r.length) return l.length < r.length ? -1 : 1;
    return l < r ? -1 : 1;
  }
  return 0;
}
export const snapshot = (data: Data) => ({ ...data, appVersion: release });
export function prepare(raw: string) {
  const input = JSON.parse(raw);
  const next = schema.parse(input);
  const source = next.appVersion;
  const comparison =
    source === undefined ? -1 : compareVersions(source, release);
  return {
    source: source ?? "Voca · JSON v" + input.version,
    comparison,
    converted: snapshot(next),
    legacy: input.version === 1,
  };
}
