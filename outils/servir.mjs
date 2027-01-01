// Sert dist/ sur http://localhost:8080. Autre port : node outils/servir.mjs 3000
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "dist"), port = +process.argv[2] || 8080;
const T = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json", ".wasm": "application/wasm", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json", ".txt": "text/plain; charset=utf-8" };
http.createServer((q, r) => {
  const f = path.join(R, path.normalize(decodeURIComponent(q.url.split("?")[0])).replace(/[\\/]$/, "/index.html"));
  if (!f.startsWith(R)) return r.writeHead(403).end();
  fs.readFile(f, (e, d) => (e ? r.writeHead(404).end("introuvable") : r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" }).end(d)));
}).listen(port, () => console.log(`http://localhost:${port}  (Ctrl+C pour arrêter)`));
