/**
 * Tempo de resposta às interações (INP de laboratório) no celular.
 *   BASE_URL=http://localhost:3000 node tests/inp.mjs
 * Celular emulado (390×844, toque) com CPU 4× mais lenta. Para cada interação,
 * registra a maior duração da Event Timing API (entrada → próxima pintura).
 * É uma medição de laboratório: o INP oficial é o percentil 75 de visitas reais.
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
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const RUNS = Number(process.env.RUNS ?? 3);
const LIMIT = 200;

const browser = await chromium.launch();
const all = {};

for (let run = 0; run < RUNS; run++) {
  const ctx = await browser.newContext({ ...devices["iPhone 13"], userAgent: undefined });
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    window.open = () => null; // não abre o WhatsApp de verdade
    window.__ev = [];
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) if (e.interactionId) window.__ev.push({ id: e.interactionId, d: e.duration, n: e.name });
    }).observe({ type: "event", buffered: true, durationThreshold: 16 });
  });
  const cdp = await ctx.newCDPSession(page);
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });

  async function measure(label, fn) {
    await page.evaluate(() => (window.__ev = []));
    await fn();
    await page.waitForTimeout(700);
    const d = await page.evaluate(() => Math.max(0, ...window.__ev.map((e) => e.d)));
    (all[label] ??= []).push(Math.round(d));
  }

  await measure("Abrir menu", () => page.getByRole("button", { name: "Abrir menu" }).tap());
  await measure("Fechar menu", () => page.locator("#menu-mobile").getByRole("button", { name: "Fechar menu" }).tap());
  await page.locator("#servicos").scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await measure("Adicionar serviço à comanda", () => page.locator("#servicos").getByRole("button", { name: "Adicionar Corte à comanda" }).tap());
  await measure("Adicionar segundo serviço", () => page.locator("#servicos").getByRole("button", { name: "Adicionar Barba à comanda" }).tap());
  await measure("Abrir painel da comanda", () => page.getByRole("button", { name: /Sua comanda/ }).tap());
  const sheet = page.getByRole("dialog", { name: "Sua comanda" });
  await measure("Digitar no campo nome (1 tecla)", async () => {
    await sheet.getByLabel("Seu nome").focus();
    await page.keyboard.press("A");
  });
  await measure("Escolher preferência de horário", () => sheet.getByText("Tarde", { exact: true }).tap());
  await measure("Enviar pelo WhatsApp", () => sheet.getByRole("button", { name: /Enviar pelo WhatsApp/ }).tap());
  await measure("Fechar painel", () => sheet.getByRole("button", { name: "Fechar comanda" }).tap());
  await page.locator("#galeria").scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await measure("Abrir imagem da galeria", () => page.locator('#galeria button[aria-label^="Ampliar"]').first().tap());
  await measure("Próxima imagem", () => page.getByRole("dialog").getByRole("button", { name: "Próxima imagem" }).tap());
  await measure("Fechar galeria", () => page.keyboard.press("Escape"));
  await page.locator("#localizacao").scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await measure("Carregar mapa", () => page.getByRole("button", { name: "Carregar mapa interativo" }).tap());
  await ctx.close();
}
await browser.close();

let worst = 0;
console.log(`Interação (celular 390×844, CPU 4×, ${RUNS} execuções)`.padEnd(48), "ms por execução   pior");
for (const [k, v] of Object.entries(all)) {
  const m = Math.max(...v);
  worst = Math.max(worst, m);
  console.log(`${m <= LIMIT ? "✓" : "✗"} ${k}`.padEnd(48), v.join(" / ").padEnd(18), m);
}
console.log(`\nPior interação: ${worst} ms (meta ≤ ${LIMIT} ms)`);
process.exit(worst <= LIMIT ? 0 : 1);
