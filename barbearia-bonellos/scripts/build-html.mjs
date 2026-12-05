// Gera um único arquivo HTML autocontido (CSS, JS, fontes e ícone embutidos)
// a partir do build de produção. Uso: npm run build && npm run build:html
import { build } from "esbuild";
import sharp from "sharp";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const nextDir = join(root, ".next");
const outFile = join(root, "standalone", "barbearia-bonellos.html");

const html = readFileSync(join(nextDir, "server/app/index.html"), "utf8");
const b64 = (file) => readFileSync(file).toString("base64");

// <html ...> com as classes das fontes.
const htmlOpen = html.match(/<html[^>]*>/)[0];

// <head>: mantém meta, título e scripts inline; remove o que depende do servidor.
let head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
const cssHrefs = [...head.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
head = head
  .replace(/<link rel="(?:preload|stylesheet|modulepreload|canonical)"[^>]*\/?>/g, "")
  .replace(/<script[^>]*src="[^"]*"[^>]*><\/script>/g, "")
  .replace(/<meta property="og:(?:url|image[^"]*)"[^>]*\/?>/g, "")
  .replace(/<meta name="twitter:image[^"]*"[^>]*\/?>/g, "")
  .replace(/<link rel="icon"[^>]*\/?>/, `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${b64(join(root, "app/icon.svg"))}"/>`);

// CSS do build com as fontes embutidas em base64.
let css = cssHrefs.map((h) => readFileSync(join(nextDir, h.replace(/^\/_next\//, "")), "utf8")).join("\n");
css = css.replace(/url\((?:"|')?(?:[./]|_next\/static\/)*media\/([^)"']+)(?:"|')?\)/g, (_, f) => `url(data:font/woff2;base64,${b64(join(nextDir, "static/media", f))})`);

// Corpo pré-renderizado (sem os scripts do Next) para a primeira pintura.
const body = html
  .match(/<body[^>]*>([\s\S]*?)<\/body>/)[1]
  .replace(/<script[\s\S]*?<\/script>/g, "")
  // Imagens do pré-render apontam para o otimizador do Next; o React as recria.
  .replace(/<img[^>]*>/g, "")
  .replace(/<next-route-announcer[\s\S]*?<\/next-route-announcer>/g, "");

// JS: a mesma página, empacotada para o navegador.
const js = await build({
  entryPoints: [join(root, "scripts/standalone/entry.tsx")],
  bundle: true,
  write: false,
  minify: true,
  format: "iife",
  target: "es2020",
  jsx: "automatic",
  legalComments: "none",
  logLevel: "error",
  alias: { "@": root, "next/image": join(root, "scripts/standalone/next-image.tsx") },
  define: {
    "process.env.NODE_ENV": '"production"',
    "process.env.NEXT_PUBLIC_SITE_URL": process.env.NEXT_PUBLIC_SITE_URL ? JSON.stringify(process.env.NEXT_PUBLIC_SITE_URL) : "undefined",
  },
  loader: { ".css": "empty" },
});
let script = js.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");

// Fotos de public/images embutidas (reduzidas para 800px de largura).
const imgPaths = [...new Set([...script.matchAll(/"(\/images\/[^"]+\.(?:webp|jpe?g|png|avif))"/g)].map((m) => m[1]))];
for (const src of imgPaths) {
  const buf = await sharp(join(root, "public", src)).resize({ width: 800, withoutEnlargement: true }).webp({ quality: 72 }).toBuffer();
  script = script.split(`"${src}"`).join(`"data:image/webp;base64,${buf.toString("base64")}"`);
}

if (/url\((?!data:)[^)]*\.woff2/.test(css)) throw new Error("Fonte não embutida no CSS");
const out = `<!DOCTYPE html>${htmlOpen}<head>${head}<style>${css}</style></head><body><div id="root">${body}</div><script>${script}</script></body></html>`;
mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, out);
console.log(`HTML avulso gerado: ${outFile} (${(out.length / 1024).toFixed(0)} KB, ${imgPaths.length} fotos embutidas)`);
