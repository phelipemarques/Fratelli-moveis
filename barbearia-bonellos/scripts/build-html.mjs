// Gera a PRÉVIA ESTÁTICA do site a partir do build de produção — abre sem servidor
// (duplo clique em index.html) e pode ser enviada como .zip:
//
//   standalone/barbearia-bonellos/
//     index.html                 página inicial (pré-render + app React)
//     trabalhe-conosco.html      página de vagas (estática, sem JS)
//     assets/home.css · careers.css · app.js · icon.svg · fonts/*.woff2
//     images/<pasta>/<foto>-{480,640,800,1200}.webp   fotos em arquivos, com srcset
//     images/social/og-bonellos.jpg
//   standalone/barbearia-bonellos-previa.zip
//   standalone/barbearia-bonellos.html                 ARQUIVO ÚNICO: abre sozinho, sem a pasta
//   standalone/barbearia-bonellos-trabalhe-conosco.html (CSS, JS, fontes e fotos embutidos)
//
// O arquivo único existe para enviar a prévia por mensagem: tudo vai dentro do
// HTML (fotos em WebP 800 px embutidas). Ele é maior e não tem srcset — a pasta
// continua sendo a prévia de referência, e o site de verdade é o build do Next.
//
// Nenhuma foto vai dentro do JavaScript: o app recebe só um manifesto pequeno
// (larguras e proporção) e o <img> usa srcset/sizes, lazy loading e decoding async.
// Para publicar, use o build do Next (otimizador AVIF/WebP, cache e SEO completos).
// Uso: npm run build && npm run build:html
import { build } from "esbuild";
import sharp from "sharp";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve, basename, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { inlineSuspense } from "./inline-suspense.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const nextDir = join(root, ".next");
const standalone = join(root, "standalone");
const site = join(standalone, "barbearia-bonellos");
const PAGES = { "/": "index.html", "/trabalhe-conosco": "trabalhe-conosco.html" };
const WIDTHS = [480, 640, 800, 1200];

rmSync(site, { recursive: true, force: true });
// Versões antigas da prévia e do arquivo único. O pacote de publicação
// (npm run export) fica: antes, rodar este script depois do export o apagava.
for (const f of readdirSync(standalone, { withFileTypes: true })) if (f.isFile() && f.name !== "barbearia-bonellos-publicacao.zip") rmSync(join(standalone, f.name));
mkdirSync(join(site, "assets/fonts"), { recursive: true });

/** Reescreve links internos ("/", "/#secao", "/trabalhe-conosco") para os arquivos locais. */
const rewriteLinks = (html) =>
  html
    .replace(/href="\/trabalhe-conosco"/g, `href="./${PAGES["/trabalhe-conosco"]}"`)
    .replace(/href="\/(#[^"]*)?"/g, (_, hash = "") => `href="./${PAGES["/"]}${hash}"`);

const fonts = new Set();
// A fonte reserva gerada pelo next/font imita as medidas da fonte real a partir
// da Arial (src:local(Arial)). Onde não há Arial (Linux), a reserva falhava e o
// título do hero mudava de tamanho ao chegar a fonte real (CLS 0,198 medido).
// Liberation Sans e Arimo têm as mesmas medidas da Arial: entram como alternativas.
const widenFontFallback = (css) => css.replace(/src:local\((["']?)Arial\1\)/g, 'src:local(Arial),local("Liberation Sans"),local(Arimo)');

function shell(route, cssName) {
  // Seções em <Suspense> já no lugar (ver inline-suspense.mjs).
  const html = inlineSuspense(readFileSync(join(nextDir, "server/app", route === "/" ? "index.html" : `${route.slice(1)}.html`), "utf8")).html;
  const htmlOpen = html.match(/<html[^>]*>/)[0];
  let head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
  const cssHrefs = [...head.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
  head = head
    .replace(/<link rel="(?:preload|stylesheet|modulepreload|canonical|apple-touch-icon)"[^>]*\/?>/g, "")
    .replace(/<script[^>]*src="[^"]*"[^>]*><\/script>/g, "")
    .replace(/<meta property="og:(?:url|image[^"]*)"[^>]*\/?>/g, "")
    .replace(/<meta name="twitter:image[^"]*"[^>]*\/?>/g, "")
    .replace(/<link rel="icon"[^>]*\/?>/, `<link rel="icon" type="image/svg+xml" href="./assets/icon.svg"/>`);
  let css = cssHrefs.map((h) => readFileSync(join(nextDir, h.replace(/^\/_next\//, "")), "utf8")).join("\n");
  css = css.replace(/url\((?:"|')?(?:[./]|_next\/static\/)*media\/([^)"']+)(?:"|')?\)/g, (_, f) => {
    fonts.add(f);
    return `url(./fonts/${f})`;
  });
  if (/url\((?!\.\/fonts\/|data:)[^)]*\.woff2/.test(css)) throw new Error("Fonte com caminho não resolvido no CSS");
  css = widenFontFallback(css);
  writeFileSync(join(site, "assets", cssName), css);
  head += `<link rel="stylesheet" href="./assets/${cssName}"/>`;
  const body = html
    .match(/<body[^>]*>([\s\S]*?)<\/body>/)[1]
    .replace(/<script[\s\S]*?<\/script>/g, "")
    .replace(/<img[^>]*>/g, "") // o pré-render aponta para o otimizador do Next; o app recria as imagens
    .replace(/<next-route-announcer[\s\S]*?<\/next-route-announcer>/g, "");
  return { htmlOpen, head, body: rewriteLinks(body) };
}

// ── Página inicial ──────────────────────────────────────────────────────────
const home = shell("/", "home.css");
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
    "process.env.STATIC_EXPORT": '""',
  },
  loader: { ".css": "empty" },
});
let script = js.outputFiles[0].text;
script = script.replace(/"\/trabalhe-conosco"/g, JSON.stringify(`./${PAGES["/trabalhe-conosco"]}`));

// Fotos: arquivos WebP em 3 larguras + manifesto (larguras e proporção) para o <img>.
const imgPaths = [...new Set([...script.matchAll(/"(\/images\/[^"]+\.(?:webp|jpe?g|png|avif))"/g)].map((m) => m[1]))];
const manifest = {};
let imgBytes = 0;
for (const src of imgPaths) {
  const input = join(root, "public", src);
  const meta = await sharp(input).metadata();
  const dir = dirname(src).replace(/^\//, "");
  const name = basename(src, extname(src));
  mkdirSync(join(site, dir), { recursive: true });
  const widths = WIDTHS.filter((w) => w <= meta.width);
  for (const w of widths) {
    const out = join(site, dir, `${name}-${w}.webp`);
    await sharp(input).resize({ width: w }).webp({ quality: w <= 480 ? 72 : 70, effort: 5 }).toFile(out);
    imgBytes += statSync(out).size;
  }
  manifest[src] = { base: `./${dir}/${name}`, widths, width: meta.width, height: meta.height };
}
writeFileSync(join(site, "assets/app.js"), script);
const manifestTag = `<script>window.__BONELLOS_IMG=${JSON.stringify(manifest)}</script>`;
writeFileSync(
  join(site, PAGES["/"]),
  `<!DOCTYPE html>${home.htmlOpen}<head>${home.head}</head><body><div id="root">${home.body}</div>${manifestTag}<script src="./assets/app.js" defer></script></body></html>`,
);

// ── Trabalhe conosco: estática, sem JavaScript ─────────────────────────────
const careers = shell("/trabalhe-conosco", "careers.css");
writeFileSync(join(site, PAGES["/trabalhe-conosco"]), `<!DOCTYPE html>${careers.htmlOpen}<head>${careers.head}</head><body>${careers.body}</body></html>`);

// ── Arquivos de apoio ──────────────────────────────────────────────────────
for (const f of fonts) copyFileSync(join(nextDir, "static/media", f), join(site, "assets/fonts", f));
copyFileSync(join(root, "app/icon.svg"), join(site, "assets/icon.svg"));
mkdirSync(join(site, "images/social"), { recursive: true });
copyFileSync(join(root, "public/images/social/og-bonellos.jpg"), join(site, "images/social/og-bonellos.jpg"));
writeFileSync(
  join(site, "LEIA-ME.txt"),
  "Prévia do site da Barbearia Bonellos.\r\nAbra index.html no navegador (duplo clique). Mantenha esta pasta inteira: as páginas usam os arquivos de assets/ e images/.\r\nNão é a versão de publicação: para publicar, use o build do Next.js (README.md do projeto).\r\n",
);

// Verificações: links locais existem e nenhuma imagem foi embutida em base64.
for (const page of Object.values(PAGES)) {
  const html = readFileSync(join(site, page), "utf8");
  for (const [, href] of html.matchAll(/(?:href|src)="(\.\/[^"#?]+)/g)) if (!existsSync(join(site, href))) throw new Error(`${page}: link quebrado ${href}`);
  if (/data:image\/(?:webp|jpe?g|png|avif)/.test(html + script)) throw new Error(`${page}: imagem embutida em base64`);
  if (html.includes("localhost")) throw new Error(`${page}: contém localhost`);
}

const zip = join(standalone, "barbearia-bonellos-previa.zip");
execFileSync("zip", ["-qr", zip, "barbearia-bonellos"], { cwd: standalone });
const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
console.log(`Prévia: standalone/barbearia-bonellos/ — index.html ${kb(statSync(join(site, "index.html")).size)}, app.js ${kb(script.length)}, ${imgPaths.length} fotos × até ${WIDTHS.length} larguras (${kb(imgBytes)}), ${fonts.size} fontes`);
console.log(`Pacote: standalone/barbearia-bonellos-previa.zip (${kb(statSync(zip).size)})`);

// ── Arquivo único (envio por mensagem) ─────────────────────────────────────
const SINGLE = { home: "barbearia-bonellos.html", careers: "barbearia-bonellos-trabalhe-conosco.html" };
const b64 = (file, mime) => `data:${mime};base64,${readFileSync(file).toString("base64")}`;
const inlineFonts = (css) => css.replace(/url\(\.\/fonts\/([^)]+)\)/g, (_, f) => `url(${b64(join(site, "assets/fonts", f), "font/woff2")})`);
const iconTag = `<link rel="icon" type="image/svg+xml" href="${b64(join(site, "assets/icon.svg"), "image/svg+xml")}"/>`;
const singleHead = (head, cssName) =>
  head
    .replace(/<link rel="icon"[^>]*\/?>/, iconTag)
    .replace(`<link rel="stylesheet" href="./assets/${cssName}"/>`, `<style>${inlineFonts(readFileSync(join(site, "assets", cssName), "utf8"))}</style>`);
const singleManifest = {};
for (const [src, e] of Object.entries(manifest)) {
  const w = e.widths.find((x) => x >= 800) ?? e.widths[e.widths.length - 1];
  singleManifest[src] = { ...e, widths: [w], urls: { [w]: b64(join(site, `${e.base.slice(2)}-${w}.webp`), "image/webp") } };
}
const singleScript = script.replaceAll(JSON.stringify(`./${PAGES["/trabalhe-conosco"]}`), JSON.stringify(`./${SINGLE.careers}`)).replace(/<\/script/gi, "<\\/script");
const homeBody = home.body.replaceAll(`href="./${PAGES["/"]}#`, 'href="#').replaceAll(`href="./${PAGES["/"]}"`, 'href="#inicio"').replaceAll(`href="./${PAGES["/trabalhe-conosco"]}"`, `href="./${SINGLE.careers}"`);
writeFileSync(
  join(standalone, SINGLE.home),
  `<!DOCTYPE html>${home.htmlOpen}<head>${singleHead(home.head, "home.css")}</head><body><div id="root">${homeBody}</div><script>window.__BONELLOS_IMG=${JSON.stringify(singleManifest)}</script><script>${singleScript}</script></body></html>`,
);
const careersBody = careers.body.replaceAll(`href="./${PAGES["/"]}`, `href="./${SINGLE.home}`);
writeFileSync(join(standalone, SINGLE.careers), `<!DOCTYPE html>${careers.htmlOpen}<head>${singleHead(careers.head, "careers.css")}</head><body>${careersBody}</body></html>`);
for (const f of Object.values(SINGLE)) {
  const html = readFileSync(join(standalone, f), "utf8");
  if (/(?:href|src)="\.\/(?:assets|images)\//.test(html)) throw new Error(`${f}: ainda depende da pasta`);
  if (html.includes("localhost")) throw new Error(`${f}: contém localhost`);
  console.log(`Arquivo único: standalone/${f} (${kb(statSync(join(standalone, f)).size)})`);
}
