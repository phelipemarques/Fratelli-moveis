/**
 * Validação das fotos da exportação estática, servida por HTTP.
 *   BASE_URL=http://localhost:3400/ node tests/images.mjs
 *
 * 1. Estrutura: cada <picture> tem <source> AVIF e WebP (srcset + sizes) e um
 *    <img> de reserva com src, srcset, sizes, alt, width, height, loading e
 *    decoding="async". Nenhum <picture> vazio.
 * 2. Arquivos: cada endereço citado (src/srcset de <img> e <source>) é baixado
 *    individualmente e conferido: HTTP 200, Content-Type do formato, assinatura
 *    real do arquivo (AVIF "ftypavif", WebP "RIFF…WEBP"), largura real igual à
 *    declarada no srcset e proporção igual à de width/height do <img>.
 * 3. Navegador (celular 390 px e desktop 1440 px): rola a página inteira e
 *    confere que toda foto exibida carregou (naturalWidth > 0), qual formato foi
 *    escolhido, que fotos ocultas naquela tela (display:none) não foram baixadas
 *    e que não houve resposta 4xx/5xx.
 * 4. Cache: cabeçalho Cache-Control das fotos.
 */
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
let playwright;
try {
  playwright = require("playwright");
} catch {
  playwright = createRequire("/opt/node-tools/node_modules/")("playwright");
}
const sharp = require("sharp");
const { chromium, devices } = playwright;
const BASE = process.env.BASE_URL ?? "http://localhost:3400/";
const PAGES = ["", "trabalhe-conosco/"];

let fails = 0;
const check = (name, ok, detail = "") => {
  if (!ok) fails++;
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? ` — ${detail}` : ""}`);
};

const browser = await chromium.launch();
const all = new Map(); // url → { w (declarado), ratio }
const VIEWS = [
  ["celular", { ...devices["iPhone 13"], userAgent: undefined }],
  ["desktop", { viewport: { width: 1440, height: 900 } }],
];
for (const [view, options] of VIEWS)
for (const path of PAGES) {
  const ctx = await browser.newContext(options);
  const page = await ctx.newPage();
  const bad = [];
  page.on("response", (r) => r.status() >= 400 && bad.push(`${r.status()} ${r.url()}`));
  await page.goto(new URL(path, BASE).href, { waitUntil: "load" });

  // 1. Estrutura (HTML recebido, antes de qualquer JavaScript mexer)
  const html = await (await fetch(new URL(path, BASE))).text();
  const pictures = [...html.matchAll(/<picture>(.*?)<\/picture>/gs)].map((m) => m[1]);
  const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`, "i"))?.[1];
  let structural = [];
  for (const p of pictures) {
    const sources = [...p.matchAll(/<source[^>]*>/g)].map((m) => m[0]);
    const img = p.match(/<img[^>]*>/)?.[0];
    const types = sources.map((s) => attr(s, "type"));
    if (!img) structural.push("sem <img>");
    if (!types.includes("image/avif") || !types.includes("image/webp")) structural.push(`sources: ${types.join(",")}`);
    for (const s of sources) if (!attr(s, "srcSet") || !attr(s, "sizes")) structural.push("source sem srcset/sizes");
    if (img) {
      for (const a of ["src", "srcSet", "sizes", "alt", "width", "height", "loading", "decoding"]) if (attr(img, a) == null) structural.push(`img sem ${a}`);
      if (attr(img, "decoding") !== "async") structural.push("decoding≠async");
      const ratio = Number(attr(img, "width")) / Number(attr(img, "height"));
      for (const tag of [...sources, img])
        for (const entry of (attr(tag, "srcSet") ?? "").split(",").map((s) => s.trim()).filter(Boolean)) {
          const [u, d] = entry.split(/\s+/);
          all.set(new URL(u, BASE).href, { w: Number(d.replace("w", "")), ratio });
        }
      all.set(new URL(attr(img, "src"), BASE).href, { w: null, ratio });
    }
  }
  check(`[${view}] /${path}: ${pictures.length} <picture>, todos com AVIF + WebP + <img> completo`, structural.length === 0, [...new Set(structural)].join("; "));

  // 3. Navegador: rola até o fim para disparar a carga preguiçosa.
  for (let i = 0; i < 60; i++) {
    const done = await page.evaluate(() => {
      window.scrollBy(0, window.innerHeight * 0.7);
      return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    });
    await page.waitForTimeout(200);
    if (done) break;
  }
  await page.waitForTimeout(1500);
  // No desktop, as fotos dos serviços ficam atrás de clip-path até o hover; o
  // navegador só as baixa quando reveladas (carga preguiçosa). Passa o mouse.
  if (view === "desktop")
    for (const card of await page.locator("#servicos .group").all()) {
      await card.hover({ force: true }).catch(() => {});
      await page.waitForTimeout(400);
    }
  await page.waitForTimeout(1000);
  const imgs = await page.evaluate(() =>
    [...document.querySelectorAll("picture img")].map((i) => ({
      shown: i.getClientRects().length > 0,
      ok: i.complete && i.naturalWidth > 0,
      cur: i.currentSrc,
    })),
  );
  const shown = imgs.filter((i) => i.shown);
  const hidden = imgs.filter((i) => !i.shown);
  const formats = {};
  for (const i of shown) formats[i.cur.split(".").pop()] = (formats[i.cur.split(".").pop()] ?? 0) + 1;
  if (imgs.length) {
    check(`[${view}] /${path}: ${shown.length} fotos exibidas, todas carregadas`, shown.every((i) => i.ok), `formato escolhido: ${Object.entries(formats).map(([k, v]) => `${k} ${v}`).join(", ")}`);
    check(`[${view}] /${path}: ${hidden.length} fotos ocultas nesta tela, nenhuma baixada`, hidden.every((i) => !i.cur));
  }
  check(`[${view}] /${path}: nenhuma resposta 4xx/5xx`, bad.length === 0, bad.slice(0, 5).join(" | "));
  await ctx.close();
}
// Navegador sem AVIF (simulado: o Chromium instalado lê AVIF). Toda
// <source type="image/avif"> é removida assim que entra na página — o mesmo que
// um navegador que ignora esse tipo —, e as fotos têm de carregar pelo WebP.
{
  const ctx = await browser.newContext({ ...devices["iPhone 13"], userAgent: undefined });
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    const strip = () => document.querySelectorAll('source[type="image/avif"]').forEach((s) => s.remove());
    new MutationObserver(strip).observe(document, { childList: true, subtree: true });
  });
  await page.goto(BASE, { waitUntil: "load" });
  for (let i = 0; i < 60; i++) {
    const done = await page.evaluate(() => {
      window.scrollBy(0, window.innerHeight * 0.7);
      return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    });
    await page.waitForTimeout(200);
    if (done) break;
  }
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() =>
    [...document.querySelectorAll("picture img")].filter((i) => i.getClientRects().length).map((i) => ({ ok: i.complete && i.naturalWidth > 0, cur: i.currentSrc })),
  );
  const avifLeft = await page.evaluate(() => document.querySelectorAll('source[type="image/avif"]').length);
  check(`Sem AVIF (simulado): ${r.length} fotos exibidas carregam pelo WebP`, avifLeft === 0 && r.length > 0 && r.every((i) => i.ok && i.cur.endsWith(".webp")));
  await ctx.close();
}
await browser.close();

// 2. Cada arquivo, individualmente
const magic = (buf) => {
  if (buf.subarray(4, 12).toString("latin1") === "ftypavif") return "avif";
  if (buf.subarray(0, 4).toString("latin1") === "RIFF" && buf.subarray(8, 12).toString("latin1") === "WEBP") return "webp";
  return "?";
};
const ctypes = { avif: "image/avif", webp: "image/webp" };
const errors = [];
const byExt = { avif: 0, webp: 0 };
let cache = "";
for (const [url, { w, ratio }] of all) {
  const ext = url.split(".").pop();
  const res = await fetch(url);
  const buf = Buffer.from(await res.arrayBuffer());
  if (res.status !== 200) {
    errors.push(`${res.status} ${url}`);
    continue;
  }
  if (!cache) cache = res.headers.get("cache-control") ?? "(nenhum)";
  if (res.headers.get("content-type") !== ctypes[ext]) errors.push(`Content-Type ${res.headers.get("content-type")} em ${url}`);
  if (magic(buf) !== ext) errors.push(`assinatura ${magic(buf)} em ${url}`);
  const meta = await sharp(buf).metadata();
  if (w && meta.width !== w) errors.push(`largura real ${meta.width} ≠ ${w}w em ${url}`);
  if (Math.abs(meta.width / meta.height - ratio) > 0.01) errors.push(`proporção ${(meta.width / meta.height).toFixed(3)} ≠ ${ratio.toFixed(3)} em ${url}`);
  byExt[ext] = (byExt[ext] ?? 0) + 1;
}
check(
  `${all.size} arquivos citados, baixados um a um: 200, Content-Type, assinatura, largura e proporção`,
  errors.length === 0,
  errors.length ? errors.slice(0, 8).join(" | ") : `AVIF ${byExt.avif}, WebP ${byExt.webp}`,
);
console.log(`  Cache-Control das fotos: ${cache}`);

console.log(`\n${fails === 0 ? "Tudo certo" : `${fails} falha(s)`}.`);
process.exit(fails ? 1 : 0);
