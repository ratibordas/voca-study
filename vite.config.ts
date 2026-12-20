import { readFileSync } from "node:fs";
const { version } = JSON.parse(readFileSync("package.json", "utf8"));
export default {
  base: "./",
  define: { __VOCA_VERSION__: JSON.stringify(version) },
};
