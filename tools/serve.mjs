// Serveur local de développement : node tools/serve.mjs
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
const root = normalize(fileURLToPath(new URL("..", import.meta.url)));
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg", ".webmanifest": "application/manifest+json" };
createServer(async (q, r) => {
  try {
    const path = decodeURIComponent(new URL(q.url, "http://x").pathname), file = normalize(join(root, path.endsWith("/") ? path + "index.html" : path));
    if (!file.startsWith(root) || file.split(sep).some(p => p.startsWith("."))) throw 0;
    const body = await readFile(file);
    r.writeHead(200, { "Content-Type": types[extname(file)] || "application/octet-stream", "Cache-Control": "no-store" }).end(body);
  } catch { r.writeHead(404).end("Introuvable"); }
}).listen(8123, "127.0.0.1", () => console.log("http://localhost:8123"));
