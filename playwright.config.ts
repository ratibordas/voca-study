import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  use: {
    baseURL: "http://127.0.0.1:5192/voca-study/",
    acceptDownloads: true,
  },
  projects: [
    { name: "edge", use: { channel: "msedge" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
  webServer: {
    command:
      "npm run build && npx vite preview --host 127.0.0.1 --port 5192 --strictPort --base /voca-study/",
    url: "http://127.0.0.1:5192/voca-study/",
  },
});
