import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const read = (path) => readFileSync("dist/" + path);
const sha = (data) => createHash("sha256").update(data).digest("base64");
const html = read("index.html").toString();
const files = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter(
    (f) =>
      f.isFile() && !["index.html", "sw.js", "start.html"].includes(f.name),
  )
  .map(
    (f) =>
      "./" +
      f.parentPath.slice(4).replace(/^\//, "") +
      (f.parentPath.length > 4 ? "/" : "") +
      f.name,
  )
  .sort();
const assets = files.map((file) => [file, "sha256-" + sha(read(file))]);
const build = sha(JSON.stringify([html, assets]));

// The escape hatch is never precached. Even an older worker will pass this
// new path through to the network. No second copy in the offline download.
const script = html.match(
  /<script type="module"[^>]* src="([^"]+)"><\/script>/,
);
const style = html.match(/<link rel="stylesheet"[^>]* href="([^"]+)"[^>]*>/);
if (
  !script ||
  !style ||
  files.filter((file) => file.endsWith(".js")).length !== 1
)
  throw new Error("Expected a standalone Voca entry module and stylesheet");
const js = read(script[1])
  .toString()
  .replace(/<\/script/gi, "<\\/script");
const css = read(style[1])
  .toString()
  .replaceAll("url(./", "url(./assets/")
  .replaceAll("url(../", "url(./");
const rescue = html
  .replace(script[0], () => '<script type="module">' + js + "\n</script>")
  .replace(style[0], () => "<style>" + css + "</style>");
writeFileSync("dist/start.html", rescue);

// Embed the matching HTML, never fetch a cacheable / or index.html during
// installation. An incomplete build must not displace the working one.
writeFileSync(
  "dist/sw.js",
  `
const scope = self.registration.scope
const prefix = "voca-study-" + scope + "-"
const current = prefix + ${JSON.stringify(build)}
const html = ${JSON.stringify(html)}
const assets = ${JSON.stringify(assets)}
const shell = () => new Response(html, {headers: {"Content-Type":"text/html; charset=utf-8", "Cache-Control":"no-store"}})
self.addEventListener("install", event => event.waitUntil(
  caches.open(current).then(async cache => {
    await cache.addAll(assets.map(([file, integrity]) =>
      new Request(new URL(file, scope), {cache:"reload", integrity})
    ))
    // A ready marker for Install.tsx, written only after all files succeed.
    await cache.put(scope, shell())
  })
))
self.addEventListener("activate", event => event.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(key =>
    key.startsWith(prefix) && key !== current).map(key => caches.delete(key))))
))
self.addEventListener("fetch", event => {
  const request = event.request
  if (request.method !== "GET" || !request.url.startsWith(scope)) return
  const file = request.url.slice(scope.length).split("?")[0]
  if (!file || file === "index.html") {
    event.respondWith(shell())
    return
  }
  if (file === "start.html") {
    event.respondWith(fetch(request, {cache:"no-store"}).catch(shell))
    return
  }
  event.respondWith(
    caches.match(request, {cacheName:current, ignoreVary:true})
      .catch(() => undefined).then(hit => hit || fetch(request))
  )
})
`,
);
