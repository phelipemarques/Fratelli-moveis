/**
 * Testes de ponta a ponta em navegador real (Chromium via Playwright).
 *   1. npm run build && npm start      (servidor em http://localhost:3000)
 *   2. npm run test:e2e                (ou BASE_URL=http://... npm run test:e2e)
 * Requer o pacote `playwright` disponível (npm i -D playwright, se necessário).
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
const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? ` — ${detail}` : ""}`);
};

const browser = await chromium.launch();

async function newPage(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  // Registra as chamadas a window.open em vez de abrir abas.
  await page.addInitScript(() => {
    window.__opened = [];
    window.open = (url) => {
      window.__opened.push(String(url));
      return null;
    };
  });
  return { ctx, page, errors };
}

// ── Desktop ────────────────────────────────────────────────────────────────
{
  const { ctx, page, errors } = await newPage();
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(3800);

  check("H1 semântico presente", (await page.locator("h1").count()) === 1);
  check("Título da página definido", (await page.title()).includes("Bonellos"));
  check("Dados estruturados BarberShop", (await page.locator('script[type="application/ld+json"]').textContent()).includes('"BarberShop"'));

  // Âncoras internas apontam para seções existentes.
  const anchors = await page.$$eval('a[href^="#"]', (as) => [...new Set(as.map((a) => a.getAttribute("href")))]);
  const missing = [];
  for (const h of anchors) if (!(await page.locator(h).count())) missing.push(h);
  check("Todas as âncoras internas têm destino", missing.length === 0, missing.join(", "));

  // Navegação pela navbar.
  await page.locator('nav[aria-label="Principal"] a[data-link="galeria"]').click();
  await page.waitForTimeout(2200);
  const galTop = await page.locator("#galeria").evaluate((el) => el.getBoundingClientRect().top);
  check("Link da navbar rola até a seção", Math.abs(galTop) < 120, `top=${Math.round(galTop)}px`);
  await page.waitForTimeout(600);
  check("Indicador de seção ativa", (await page.locator('a[data-link="galeria"]').getAttribute("aria-current")) === "true");

  // Adiciona serviços pela faixa de serviços.
  await page.locator("#servicos").scrollIntoViewIfNeeded();
  const band = page.locator("#servicos");
  await band.getByRole("button", { name: "Adicionar Corte à comanda" }).click();
  await band.getByRole("button", { name: "Adicionar Barba à comanda" }).click();
  await page.waitForTimeout(400);
  check("Botão muda de estado ao adicionar", (await band.getByRole("button", { name: "Remover Corte da comanda" }).getAttribute("aria-pressed")) === "true");
  const comanda = page.locator('aside[aria-label="Sua comanda"]');
  check("Comanda lista 2 serviços", (await comanda.locator('ul[aria-label="Serviços na comanda"] > li').count()) === 2);
  check("Contador na navbar", (await page.locator('[data-site-header] [aria-label="2 na comanda"]').count()) === 1);
  check("Anúncio para leitor de tela", ((await page.locator('[role="status"][aria-live="polite"]').first().textContent()) ?? "").includes("2 serviços"));

  // Remove pela comanda.
  await page.locator("#agendar").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  await comanda.getByRole("button", { name: "Remover Barba da comanda" }).click();
  await page.waitForTimeout(700);
  check("Remover atualiza a comanda", (await comanda.locator('ul[aria-label="Serviços na comanda"] > li').count()) === 1);

  // Validação: sem nome não envia.
  await comanda.getByRole("button", { name: /Enviar pelo WhatsApp/ }).click();
  await page.waitForTimeout(300);
  const opened0 = await page.evaluate(() => window.__opened.length);
  check("Validação exige nome", opened0 === 0 && (await comanda.getByText("Informe seu nome").count()) === 1);

  // Fluxo completo até o WhatsApp.
  await comanda.getByLabel("Seu nome").fill("Rafael Teste");
  await comanda.getByText("Tarde", { exact: true }).click();
  await comanda.getByLabel(/Dia de preferência/).fill("sexta-feira");
  await comanda.getByLabel(/Observações/).fill("Primeira visita");
  await comanda.getByRole("button", { name: /Enviar pelo WhatsApp/ }).click();
  await page.waitForTimeout(300);
  const opened = await page.evaluate(() => window.__opened);
  const url = opened[0] ?? "";
  const text = decodeURIComponent(url.split("text=")[1] ?? "");
  check("Abre WhatsApp oficial", url.startsWith("https://wa.me/5545988091053?text="), url.slice(0, 40));
  check(
    "Mensagem contém nome, serviço, profissional, preferência e observações",
    ["Rafael Teste", "• Corte", "Sem preferência", "sexta-feira · Tarde", "Primeira visita"].every((t) => text.includes(t)),
  );
  check("Barba removida não vai na mensagem", !text.includes("• Barba"));
  check("Confirmação honesta após envio", (await comanda.getByText("Abrimos o WhatsApp com o seu pedido").count()) === 1);

  // Galeria + lightbox.
  await page.locator("#galeria").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  const firstTile = page.locator("#galeria button").first();
  await firstTile.click();
  await page.waitForTimeout(500);
  const dlg = page.getByRole("dialog");
  check("Lightbox abre", (await dlg.count()) === 1);
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(300);
  check("Lightbox navega com seta", ((await dlg.getAttribute("aria-label")) ?? "").includes("imagem 2 de"));
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  check("Lightbox fecha com ESC", (await page.getByRole("dialog").count()) === 0);
  check("Foco volta para a miniatura", await firstTile.evaluate((el) => el === document.activeElement));

  // Mapa sob demanda.
  await page.locator("#localizacao").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Carregar mapa interativo" }).click();
  check("Mapa do Google carrega sob demanda", (await page.locator('iframe[title^="Mapa"]').count()) === 1);

  // Links externos.
  const ext = await page.$$eval('a[target="_blank"]', (as) => as.map((a) => ({ href: a.href, rel: a.rel })));
  check("Links externos com rel=noopener", ext.every((l) => l.rel.includes("noopener")), `${ext.length} links`);
  const hosts = [...new Set(ext.map((l) => new URL(l.href).host))];
  check("Destinos externos esperados", hosts.every((h) => ["wa.me", "www.instagram.com", "maps.app.goo.gl", "www.google.com"].includes(h)), hosts.join(", "));

  // Timeline fixada no desktop.
  check("Linha do tempo fixada (pin) no desktop", (await page.locator(".pin-spacer").count()) >= 1);

  // Teclado: primeiro Tab = "Pular para o conteúdo".
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.keyboard.press("Tab");
  check("Primeiro foco é o link de pular conteúdo", (await page.evaluate(() => document.activeElement?.textContent)) === "Pular para o conteúdo");

  check("Console sem erros (desktop)", errors.length === 0, errors.slice(0, 3).join(" | "));
  await ctx.close();
}

// ── Overflow horizontal em várias larguras ─────────────────────────────────
for (const [w, h] of [[1920, 1080], [1280, 800], [1024, 768], [768, 1024], [390, 844], [320, 568]]) {
  const { ctx, page } = await newPage({ viewport: { width: w, height: h } });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += h) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(60);
  }
  const ov = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(`Sem rolagem horizontal em ${w}×${h}`, ov <= 0, `excesso=${ov}px`);
  await ctx.close();
}

// ── Mobile ─────────────────────────────────────────────────────────────────
{
  const { ctx, page, errors } = await newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(3800);

  await page.getByRole("button", { name: "Abrir menu" }).click();
  await page.waitForTimeout(700);
  check("Menu mobile abre", (await page.locator("#menu-mobile").count()) === 1);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  check("Menu mobile fecha com ESC", (await page.locator("#menu-mobile").count()) === 0);

  await page.getByRole("button", { name: "Abrir menu" }).click();
  await page.waitForTimeout(600);
  await page.locator("#menu-mobile").getByRole("link", { name: "Serviços" }).click();
  await page.waitForTimeout(1800);
  const top = await page.locator("#servicos").evaluate((el) => el.getBoundingClientRect().top);
  check("Link do menu mobile navega e fecha o menu", (await page.locator("#menu-mobile").count()) === 0 && Math.abs(top) < 120, `top=${Math.round(top)}`);

  await page.locator("#servicos").getByRole("button", { name: "Adicionar Consultoria de imagem à comanda" }).tap();
  await page.waitForTimeout(700);
  const bar = page.getByRole("button", { name: /Sua comanda/ });
  check("Barra da comanda aparece com item", await bar.isVisible());
  await bar.tap();
  await page.waitForTimeout(800);
  const sheet = page.getByRole("dialog", { name: "Sua comanda" });
  check("Painel inferior abre", (await sheet.count()) === 1 && (await sheet.getByText("Consultoria de imagem").count()) >= 1);
  const tgt = await page.$$eval('[role="dialog"] button, [role="dialog"] label:has(input[type="radio"]), [role="dialog"] input:not([type="radio"]), [role="dialog"] textarea', (els) => els.filter((e) => e.getBoundingClientRect().height > 0).map((e) => Math.round(e.getBoundingClientRect().height)));
  check("Áreas de toque ≥ 36px no painel (botões, opções e campos)", tgt.every((x) => x >= 36), `menor=${Math.min(...tgt)}px`);
  await sheet.getByRole("button", { name: "Fechar comanda" }).tap();
  await page.waitForTimeout(700);
  check("Painel inferior fecha", (await page.getByRole("dialog").count()) === 0);
  check("Console sem erros (mobile)", errors.length === 0, errors.slice(0, 3).join(" | "));
  await ctx.close();
}

// ── Movimento reduzido ─────────────────────────────────────────────────────
{
  const { ctx, page, errors } = await newPage({ reducedMotion: "reduce" });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  const vis = await page.$$eval("[data-letter], [data-hero-line]", (els) => els.every((e) => getComputedStyle(e).visibility === "visible" && getComputedStyle(e).opacity === "1"));
  check("Movimento reduzido: hero visível imediatamente", vis);
  check("Movimento reduzido: sem tela de intro", (await page.locator("[data-intro]").count()) === 0);
  check("Movimento reduzido: sem pin na linha do tempo", (await page.locator(".pin-spacer").count()) === 0);
  check("Console sem erros (movimento reduzido)", errors.length === 0, errors.slice(0, 3).join(" | "));
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} verificações passaram.`);
process.exit(failed.length ? 1 : 0);
