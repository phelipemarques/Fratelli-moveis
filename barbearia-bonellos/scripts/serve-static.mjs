/**
 * Servidor local para conferir a exportação estática (out/) como numa hospedagem:
 * compressão gzip, index.html por pasta, barra final, 404.html e os cabeçalhos
 * de out/_headers.
 *   node scripts/serve-static.mjs [porta] [pasta]      (padrão 3400 e out/)
 * Só para teste local — na hospedagem real quem serve é o próprio servidor dela.
 */
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize, resolve, sep } from "node:path";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";

const port = Number(process.argv[2] ?? 3400);
const out = process.argv[3] ? resolve(process.argv[3]) + sep : fileURLToPath(new URL("../out/", import.meta.url));
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
};

// Regras de out/_headers (formato Netlify/Cloudflare Pages).
const rules = [];
if (existsSync(join(out, "_headers"))) {
  let cur = null;
  for (const line of readFileSync(join(out, "_headers"), "utf8").split("\n")) {
    if (!line.trim()) continue;
    if (!line.startsWith(" ")) rules.push((cur = { pattern: new RegExp("^" + line.trim().replace(/\*/g, ".*") + "$"), headers: [] }));
    else cur.headers.push(line.trim().split(/:\s(.+)/).slice(0, 2));
  }
}

createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  let path = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, "");
  let file = join(out, path);
  if (!file.startsWith(out.slice(0, -1))) return res.writeHead(403).end();
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!path.endsWith("/")) return res.writeHead(301, { Location: path + "/" + url.search }).end();
    file = join(file, "index.html");
  }
  let status = 200;
  if (!existsSync(file)) {
    status = 404;
    file = join(out, "404.html");
    // Pasta sem página 404 própria: resposta simples, sem derrubar o servidor.
    if (!existsSync(file)) return res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("404");
  }
  const body = readFileSync(file);
  const headers = { "Content-Type": types[extname(file)] ?? "application/octet-stream" };
  for (const r of rules) if (r.pattern.test(path)) for (const [k, v] of r.headers) headers[k] = v;
  const compress = /^(text|application\/(json|xml)|image\/svg)/.test(headers["Content-Type"]) && /gzip/.test(req.headers["accept-encoding"] ?? "");
  if (compress) {
    headers["Content-Encoding"] = "gzip";
    headers["Vary"] = "Accept-Encoding";
  }
  res.writeHead(status, headers).end(compress ? gzipSync(body) : body);
}).listen(port, () => console.log(`${out} em http://localhost:${port}`));
