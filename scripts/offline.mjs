import { readdirSync, writeFileSync } from "node:fs";
const paths = [
  "./",
  ...readdirSync("dist", { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile() && f.name !== "sw.js")
    .map(
      (f) =>
        "./" +
        f.parentPath.slice(4).replace(/^\//, "") +
        (f.parentPath.length > 4 ? "/" : "") +
        f.name,
    ),
];
writeFileSync(
  "dist/sw.js",
  `
const prefix='voca-study-'+self.registration.scope+'-'
const current=prefix+'${Date.now()}'
self.addEventListener('install',event=>event.waitUntil(caches.open(current).then(cache=>cache.addAll(${JSON.stringify(paths)}))))
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(prefix)&&key!==current).map(key=>caches.delete(key))))))
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return
 event.respondWith(caches.open(current).then(async cache=>(await cache.match(request,{ignoreSearch:true,ignoreVary:true}))||fetch(request)))
})
`,
);
