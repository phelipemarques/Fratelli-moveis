// Gera o site em HTML avulso (sem servidor) a partir do build de produção:
//   standalone/barbearia-bonellos.html                   — página inicial (CSS, JS, fontes e fotos embutidos)
//   standalone/barbearia-bonellos-trabalhe-conosco.html  — página de vagas (estática, sem JS)
// Uso: npm run build && npm run build:html
//
// Cada foto é embutida UMA vez (mapa window.__BONELLOS_IMG), reduzida a 720px.
// Para publicar, use o build do Next: imagens em arquivos separados, AVIF/WebP,
// lazy loading e cache — o HTML avulso serve para enviar a prévia.
import { build } from "esbuild";
import sharp from "sharp";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const nextDir = join(root, ".next");
const outDir = join(root, "standalone");
const FILES = { "/": "barbearia-bonellos.html", "/trabalhe-conosco": "barbearia-bonellos-trabalhe-conosco.html" };
const b64 = (file) => readFileSync(file).toString("base64");
const linkFor = (route, hash = "") => `./${FILES[route]}${hash}`;

/** Reescreve links internos ("/", "/#secao", "/trabalhe-conosco") para os arquivos locais. */
const rewriteLinks = (html) =>
  html
    .replace(/href="\/trabalhe-conosco"/g, `href="${linkFor("/trabalhe-conosco")}"`)
    .replace(/href="\/(#[^"]*)?"/g, (_, hash = "") => `href="${linkFor("/", hash)}"`);

function shell(route) {
  const html = readFileSync(join(nextDir, "server/app", route === "/" ? "index.html" : `${route.slice(1)}.html`), "utf8");
  const htmlOpen = html.match(/<html[^>]*>/)[0];
  let head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
  const cssHrefs = [...head.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
  head = head
    .replace(/<link rel="(?:preload|stylesheet|modulepreload|canonical|apple-touch-icon)"[^>]*\/?>/g, "")
    .replace(/<script[^>]*src="[^"]*"[^>]*><\/script>/g, "")
    .replace(/<meta property="og:(?:url|image[^"]*)"[^>]*\/?>/g, "")
    .replace(/<meta name="twitter:image[^"]*"[^>]*\/?>/g, "")
    .replace(/<link rel="icon"[^>]*\/?>/, `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${b64(join(root, "app/icon.svg"))}"/>`);
  let css = cssHrefs.map((h) => readFileSync(join(nextDir, h.replace(/^\/_next\//, "")), "utf8")).join("\n");
  css = css.replace(/url\((?:"|')?(?:[./]|_next\/static\/)*media\/([^)"']+)(?:"|')?\)/g, (_, f) => `url(data:font/woff2;base64,${b64(join(nextDir, "static/media", f))})`);
  if (/url\((?!data:)[^)]*\.woff2/.test(css)) throw new Error("Fonte não embutida no CSS");
  const body = html
    .match(/<body[^>]*>([\s\S]*?)<\/body>/)[1]
    .replace(/<script[\s\S]*?<\/script>/g, "")
    .replace(/<img[^>]*>/g, "") // imagens do pré-render apontam para o otimizador do Next
    .replace(/<next-route-announcer[\s\S]*?<\/next-route-announcer>/g, "");
  return { htmlOpen, head, css, body: rewriteLinks(body) };
}

// ── Página inicial: pré-render para a 1ª pintura + a mesma app empacotada ──
const home = shell("/");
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
    "process.env.BUILD_DATE": JSON.stringify(new Date().toISOString().slice(0, 10)),
  },
  loader: { ".css": "empty" },
});
let script = js.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
script = script.replace(/"\/trabalhe-conosco"/g, JSON.stringify(linkFor("/trabalhe-conosco")));

// Fotos: cada arquivo vira UMA entrada no mapa; o bundle passa a referenciá-la.
const imgPaths = [...new Set([...script.matchAll(/"(\/images\/[^"]+\.(?:webp|jpe?g|png|avif))"/g)].map((m) => m[1]))];
const images = {};
for (const src of imgPaths) {
  const buf = await sharp(join(root, "public", src)).resize({ width: 720, withoutEnlargement: true }).webp({ quality: 70 }).toBuffer();
  images[src] = `data:image/webp;base64,${buf.toString("base64")}`;
  script = script.split(`"${src}"`).join(`__BONELLOS_IMG[${JSON.stringify(src)}]`);
}
const imgScript = `<script>window.__BONELLOS_IMG=${JSON.stringify(images)}</script>`;

const homeHtml = `<!DOCTYPE html>${home.htmlOpen}<head>${home.head}<style>${home.css}</style></head><body><div id="root">${home.body}</div>${imgScript}<script>${script}</script></body></html>`;

// ── Trabalhe conosco: página estática, não precisa de JavaScript ──
const careers = shell("/trabalhe-conosco");
const careersHtml = `<!DOCTYPE html>${careers.htmlOpen}<head>${careers.head}<style>${careers.css}</style></head><body>${careers.body}</body></html>`;

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, FILES["/"]), homeHtml);
writeFileSync(join(outDir, FILES["/trabalhe-conosco"]), careersHtml);
const occurrences = (homeHtml.match(/data:image\/webp;base64/g) ?? []).length;
console.log(`HTML avulso: ${FILES["/"]} (${(homeHtml.length / 1024).toFixed(0)} KB, ${imgPaths.length} fotos, ${occurrences} cópias base64)`);
console.log(`HTML avulso: ${FILES["/trabalhe-conosco"]} (${(careersHtml.length / 1024).toFixed(0)} KB)`);
