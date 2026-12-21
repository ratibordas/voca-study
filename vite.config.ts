import { readFileSync } from "node:fs";
const { version } = JSON.parse(readFileSync("package.json", "utf8"));
export default {
  // The rescue document embeds this single module so it can start without /assets.
  build: {
    target: "safari15.4",
    rolldownOptions: { output: { codeSplitting: false } },
  },
  base: "./",
  define: { __VOCA_VERSION__: JSON.stringify(version) },
};
