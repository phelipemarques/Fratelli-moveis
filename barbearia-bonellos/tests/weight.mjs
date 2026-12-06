/**
 * Peso real da página servida por HTTP: requisições e bytes transferidos
 * (comprimidos, como chegam pela rede), por tipo, em duas fases:
 *   1. primeira tela (carga sem rolar);
 *   2. página inteira (depois de rolar até o rodapé).
 * E o tempo de carga em rede móvel lenta (perfis do Chrome DevTools),
 * com o celular emulado e CPU 4× mais lenta.
 *
 *   BASE_URL=http://localhost:3400/ node tests/weight.mjs
 */
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
let playwright;
try {
  playwright = require("playwright");
} catch {
  playwright = createRequire("/opt/node-tools/node_modules/")("playwright");
}
const { chromium, devices } = playwright;
const URL_ = process.env.BASE_URL ?? "http://localhost:3400/";
const NETWORKS = {
  // Chrome DevTools: "Slow 4G" e "3G"
  "4G lento (1,6 Mbps, 150 ms)": { latency: 150, down: 1.6e6 / 8, up: 750e3 / 8 },
  "3G (400 kbps, 400 ms)": { latency: 400, down: 400e3 / 8, up: 400e3 / 8 },
};
const kb = (n) => `${(n / 1024).toFixed(0)} KB`;

const browser = await chromium.launch();

async function open(network) {
  const ctx = await browser.newContext({ ...devices["iPhone 13"], userAgent: undefined });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  if (network)
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: network.latency,
      downloadThroughput: network.down,
      uploadThroughput: network.up,
    });
  const reqs = new Map();
  cdp.on("Network.responseReceived", (e) => {
    const r = reqs.get(e.requestId) ?? {};
    reqs.set(e.requestId, { ...r, url: e.response.url, type: e.type, mime: e.response.mimeType });
  });
  cdp.on("Network.loadingFinished", (e) => {
    const r = reqs.get(e.requestId);
    if (r) r.bytes = e.encodedDataLength;
  });
  await page.addInitScript(() => {
    window.__lcp = 0;
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) window.__lcp = e.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
  });
  return { ctx, page, reqs };
}

function summary(reqs) {
  const list = [...reqs.values()].filter((r) => r.bytes != null && !r.url.startsWith("data:"));
  const by = {};
  for (const r of list) {
    const t = /image/.test(r.mime) ? "imagens" : /font/.test(r.mime) ? "fontes" : /css/.test(r.mime) ? "CSS" : /javascript/.test(r.mime) ? "JS" : /html/.test(r.mime) ? "HTML" : "outros";
    by[t] ??= { n: 0, bytes: 0 };
    by[t].n++;
    by[t].bytes += r.bytes;
  }
  const total = list.reduce((s, r) => s + r.bytes, 0);
  return { n: list.length, total, by };
}
const fmt = (s) =>
  `${s.n} requisições, ${kb(s.total)} — ` +
  Object.entries(s.by)
    .sort((a, b) => b[1].bytes - a[1].bytes)
    .map(([t, v]) => `${t} ${v.n}× ${kb(v.bytes)}`)
    .join(", ");

// Peso (rede sem limite)
{
  const { ctx, page, reqs } = await open(null);
  await page.goto(URL_, { waitUntil: "load" });
  await page.waitForTimeout(2500);
  const first = summary(reqs);
  console.log(`Primeira tela:      ${fmt(first)}`);
  // Rola até o fim em passos, para disparar o carregamento sob demanda.
  for (let i = 0; i < 60; i++) {
    const done = await page.evaluate(() => {
      window.scrollBy(0, window.innerHeight * 0.8);
      return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    });
    await page.waitForTimeout(250);
    if (done) break;
  }
  await page.waitForTimeout(2000);
  console.log(`Página inteira:     ${fmt(summary(reqs))}`);
  const imgs = [...reqs.values()].filter((r) => /image/.test(r.mime ?? "") && !r.url.startsWith("data:"));
  const formats = {};
  for (const r of imgs) formats[r.mime] = (formats[r.mime] ?? 0) + 1;
  console.log(`Formatos de imagem: ${Object.entries(formats).map(([m, n]) => `${m} ${n}`).join(", ") || "nenhuma requisição (imagens embutidas)"}`);
  await ctx.close();
}

// Rede lenta
for (const [name, net] of Object.entries(NETWORKS)) {
  const { ctx, page } = await open(net);
  const t0 = Date.now();
  await page.goto(URL_, { waitUntil: "load", timeout: 180_000 });
  const load = Date.now() - t0;
  await page.waitForTimeout(1500);
  const { fcp, lcp, dcl } = await page.evaluate(() => ({
    fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0,
    lcp: window.__lcp,
    dcl: performance.getEntriesByType("navigation")[0]?.domContentLoadedEventEnd ?? 0,
  }));
  console.log(`${name}: FCP ${(fcp / 1000).toFixed(1)} s · LCP ${(lcp / 1000).toFixed(1)} s · DOM pronto ${(dcl / 1000).toFixed(1)} s · load ${(load / 1000).toFixed(1)} s`);
  await ctx.close();
}

await browser.close();
