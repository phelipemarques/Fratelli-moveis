/**
 * Auditoria técnica da página renderizada (Chromium via Playwright).
 *   BASE_URL=http://localhost:3000 node tests/audit.mjs
 *   BASE_URL=file:///…/standalone/barbearia-bonellos.html node tests/audit.mjs
 * Relata, sem corrigir: âncoras sem alvo, links externos (protocolo, target, rel),
 * imagens quebradas ou maiores que o necessário, IDs duplicados, hierarquia de
 * títulos, erros de console, requisições a outros domínios e conteúdo misto.
 * Sai com código 1 se encontrar erro (os avisos não reprovam).
 */
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
let playwright;
try {
  playwright = require("playwright");
} catch {
  playwright = createRequire("/opt/node-tools/node_modules/")("playwright");
}
const { chromium } = playwright;

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const IS_FILE = BASE.startsWith("file:");
const CAREERS = IS_FILE
  ? BASE.replace(/index\.html$/, "trabalhe-conosco.html").replace(/barbearia-bonellos\.html$/, "barbearia-bonellos-trabalhe-conosco.html")
  : new URL("/trabalhe-conosco", BASE).href;

const errors = [];
const warns = [];
const err = (m) => (errors.push(m), console.log(`✗ ${m}`));
const warn = (m) => (warns.push(m), console.log(`! ${m}`));
const ok = (m) => console.log(`✓ ${m}`);

const browser = await chromium.launch();

async function audit(url, label, viewport, dpr) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: dpr });
  const page = await ctx.newPage();
  const consoleErr = [];
  const foreign = new Set();
  const failed = [];
  page.on("console", (m) => m.type() === "error" && consoleErr.push(m.text()));
  page.on("pageerror", (e) => consoleErr.push(e.message));
  page.on("requestfailed", (r) => failed.push(`${r.url().slice(0, 120)} (${r.failure()?.errorText})`));
  page.on("response", (r) => r.status() >= 400 && failed.push(`${r.url().slice(0, 120)} (HTTP ${r.status()})`));
  page.on("request", (r) => {
    const u = r.url();
    if (u.startsWith("data:") || u.startsWith("blob:") || u.startsWith("file:")) return;
    if (!IS_FILE && new URL(u).origin === new URL(BASE).origin) return;
    foreign.add(new URL(u).origin);
  });
  await page.goto(url, { waitUntil: "networkidle" });
  // Rola a página inteira para disparar lazy loading e montagens sob demanda.
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += Math.round(innerHeight * 0.7)) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(800);

  const r = await page.evaluate(async () => {
    const out = {};
    // naturalWidth de uma <img> com srcset vem corrigido pelo "sizes"; a largura
    // real do arquivo baixado sai de uma Image nova com o currentSrc.
    const realWidth = (src) =>
      new Promise((res) => {
        if (!src) return res(0);
        const im = new Image();
        im.onload = () => res(im.naturalWidth);
        im.onerror = () => res(0);
        im.src = src;
      });
    // IDs duplicados
    const ids = {};
    document.querySelectorAll("[id]").forEach((e) => (ids[e.id] = (ids[e.id] || 0) + 1));
    out.dupIds = Object.entries(ids).filter(([, n]) => n > 1).map(([k, n]) => `${k}×${n}`);
    // Âncoras internas sem alvo
    out.badAnchors = [...document.querySelectorAll('a[href^="#"]')]
      .map((a) => a.getAttribute("href"))
      .filter((h) => h.length > 1 && !document.getElementById(decodeURIComponent(h.slice(1))));
    out.emptyHref = [...document.querySelectorAll("a")].filter((a) => !a.getAttribute("href") || a.getAttribute("href") === "#").map((a) => a.outerHTML.slice(0, 80));
    // Links externos
    out.ext = [...document.querySelectorAll("a[href]")]
      .filter((a) => /^(https?:|mailto:|tel:)/.test(a.getAttribute("href")))
      .map((a) => ({ href: a.href, target: a.target, rel: a.rel, name: (a.getAttribute("aria-label") || a.textContent || "").trim().slice(0, 40) }));
    // Imagens
    out.imgs = await Promise.all([...document.images].map(async (i) => {
      const rect = i.getBoundingClientRect();
      return {
        file: await realWidth(i.currentSrc || i.src),
        src: (i.currentSrc || i.src).slice(0, 90),
        complete: i.complete,
        nw: i.naturalWidth,
        nh: i.naturalHeight,
        w: Math.round(rect.width),
        h: Math.round(rect.height),
        alt: i.getAttribute("alt"),
        loading: i.loading,
        fetchpriority: i.getAttribute("fetchpriority"),
        hasDims: i.hasAttribute("width") && i.hasAttribute("height"),
        fit: getComputedStyle(i).objectFit,
        visible: rect.width > 0 && getComputedStyle(i).visibility !== "hidden",
      };
    }));
    // Títulos
    out.headings = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")]
      .filter((h) => !h.closest("[hidden],[aria-hidden='true']"))
      .map((h) => ({ l: +h.tagName[1], t: h.textContent.trim().replace(/\s+/g, " ").slice(0, 50) }));
    // Botões sem nome acessível (aproximação; o axe cobre o resto)
    out.unnamed = [...document.querySelectorAll("button, a[href]")]
      .filter((b) => !(b.getAttribute("aria-label") || b.textContent.trim() || b.getAttribute("title") || b.querySelector("img[alt]:not([alt=''])")))
      .map((b) => b.outerHTML.slice(0, 80));
    // Conteúdo misto
    out.mixed = [...document.querySelectorAll("[src],[href]")].map((e) => e.getAttribute("src") || e.getAttribute("href")).filter((u) => u && u.startsWith("http:"));
    out.meta = {
      title: document.title,
      desc: document.querySelector('meta[name="description"]')?.content,
      lang: document.documentElement.lang,
      viewport: document.querySelector('meta[name="viewport"]')?.content,
      canonical: document.querySelector('link[rel="canonical"]')?.href ?? null,
      ogTitle: document.querySelector('meta[property="og:title"]')?.content,
      ogImage: document.querySelector('meta[property="og:image"]')?.content ?? null,
      twitter: document.querySelector('meta[name="twitter:card"]')?.content,
      icon: !!document.querySelector('link[rel~="icon"]'),
      jsonld: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => {
        try {
          const j = JSON.parse(s.textContent);
          return [j["@type"], ...(j["@graph"] || []).map((g) => g["@type"])].flat().filter(Boolean).join(",");
        } catch {
          return "JSON inválido";
        }
      }),
    };
    out.iframes = [...document.querySelectorAll("iframe")].map((f) => f.src);
    return out;
  });

  const tag = `[${label} ${viewport.width}px @${dpr}x]`;
  r.dupIds.length ? err(`${tag} IDs duplicados: ${r.dupIds.join(", ")}`) : ok(`${tag} sem IDs duplicados`);
  r.badAnchors.length ? err(`${tag} âncoras sem alvo: ${r.badAnchors.join(", ")}`) : ok(`${tag} todas as âncoras internas têm alvo`);
  r.emptyHref.length ? err(`${tag} links sem destino: ${r.emptyHref.join(" | ")}`) : ok(`${tag} nenhum link sem destino`);
  const badExt = r.ext.filter((e) => e.href.startsWith("http") && (e.target !== "_blank" || !/noopener/.test(e.rel)));
  badExt.length ? err(`${tag} links externos sem _blank/noopener: ${badExt.map((e) => e.href).join(", ")}`) : ok(`${tag} ${r.ext.length} links externos/tel/mailto, os http(s) com _blank + noopener`);
  const httpExt = r.ext.filter((e) => e.href.startsWith("http:"));
  httpExt.length && err(`${tag} links http sem TLS: ${httpExt.map((e) => e.href).join(", ")}`);
  r.mixed.length ? err(`${tag} conteúdo misto: ${r.mixed.join(", ")}`) : ok(`${tag} sem conteúdo misto`);
  const broken = r.imgs.filter((i) => i.complete && i.nw === 0 && i.src);
  broken.length ? err(`${tag} imagens quebradas: ${broken.map((i) => i.src).join(", ")}`) : ok(`${tag} ${r.imgs.length} imagens, nenhuma quebrada`);
  const noAlt = r.imgs.filter((i) => i.alt === null);
  noAlt.length ? err(`${tag} imagens sem atributo alt: ${noAlt.map((i) => i.src).join(", ")}`) : ok(`${tag} todas as imagens têm alt`);
  const noDims = r.imgs.filter((i) => !i.hasDims && i.fit !== "cover");
  noDims.length && warn(`${tag} imagens sem width/height: ${noDims.map((i) => i.src).join(", ")}`);
  // Superdimensionada: mais de 1,5× os pixels necessários na largura (com a densidade da tela).
  const name = (i) => decodeURIComponent(i.src).replace(/^.*\/(?=[^/]+\.(webp|avif|jpe?g|png|svg))/, "").slice(0, 40);
  const big = r.imgs.filter((i) => i.visible && i.file && i.w && i.file > i.w * dpr * 1.5 && i.file > 200);
  big.length
    ? warn(`${tag} imagens maiores que o necessário: ${big.map((i) => `${name(i)} ${i.file}px para ${i.w}px×${dpr}`).join("; ")}`)
    : ok(`${tag} nenhuma imagem visível com mais de 1,5× a largura necessária`);
  const small = r.imgs.filter((i) => i.visible && i.file && i.w && i.file < i.w * Math.min(dpr, 2) * 0.75);
  small.length && warn(`${tag} imagens com resolução abaixo da tela: ${small.map((i) => `${name(i)} ${i.file}px para ${i.w}px×${dpr}`).join("; ")}`);
  const h1 = r.headings.filter((h) => h.l === 1);
  h1.length === 1 ? ok(`${tag} um H1: "${h1[0].t}"`) : err(`${tag} ${h1.length} H1: ${h1.map((h) => h.t).join(" | ")}`);
  const skips = r.headings.filter((h, i) => i && h.l > r.headings[i - 1].l + 1).map((h) => `H${h.l} "${h.t}"`);
  skips.length ? err(`${tag} níveis de título pulados: ${skips.join(", ")}`) : ok(`${tag} hierarquia de títulos sem saltos (${r.headings.length} títulos)`);
  r.unnamed.length ? err(`${tag} controles sem nome: ${r.unnamed.join(" | ")}`) : ok(`${tag} todos os botões e links têm nome`);
  consoleErr.length ? err(`${tag} console: ${consoleErr.join(" | ")}`) : ok(`${tag} console sem erros`);
  failed.length ? err(`${tag} requisições com falha: ${failed.join(", ")}`) : ok(`${tag} nenhuma requisição com falha`);
  foreign.size ? warn(`${tag} requisições a outros domínios: ${[...foreign].join(", ")}`) : ok(`${tag} nenhuma requisição a outro domínio`);
  r.iframes.length ? warn(`${tag} iframes carregados sem ação do usuário: ${r.iframes.join(", ")}`) : ok(`${tag} nenhum iframe carregado sem ação do usuário`);
  return { r, tag };
}

const runs = [];
for (const [vp, dpr] of [[{ width: 390, height: 844 }, 3], [{ width: 360, height: 740 }, 2], [{ width: 1440, height: 900 }, 1], [{ width: 1920, height: 1080 }, 2]]) {
  runs.push(await audit(BASE, "home", vp, dpr));
}
runs.push(await audit(CAREERS, "trabalhe", { width: 390, height: 844 }, 3));

for (const { r, tag } of [runs[2], runs[4]]) {
  console.log(`\n${tag} meta:`, JSON.stringify(r.meta, null, 1));
  console.log(`${tag} títulos:`, r.headings.map((h) => `${"  ".repeat(h.l - 1)}H${h.l} ${h.t}`).join("\n"));
  console.log(`${tag} links externos:\n` + [...new Map(r.ext.map((e) => [e.href, e])).values()].map((e) => `  ${e.href}  [${e.target || "-"} ${e.rel || "-"}] ${e.name}`).join("\n"));
}

await browser.close();
console.log(`\n${errors.length} erro(s), ${warns.length} aviso(s).`);
process.exit(errors.length ? 1 : 0);
