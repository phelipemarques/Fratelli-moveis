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
const IS_FILE = BASE.startsWith("file:");
const CAREERS = IS_FILE ? BASE.replace(/barbearia-bonellos\.html$/, "barbearia-bonellos-trabalhe-conosco.html") : new URL("/trabalhe-conosco", BASE).href;
const WIDTHS = [[320, 568], [360, 740], [390, 844], [430, 932], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]];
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

  const html = await page.content();
  check("Sem 'localhost' no HTML", !html.includes("localhost"));
  check("Sem texto técnico 'Foto pendente' visível", !(await page.locator("body").innerText()).includes("Foto pendente"));
  check("Galeria avisa que as imagens são ilustrativas", (await page.getByText("Imagens ilustrativas: não retratam clientes").count()) === 1);
  check("Galeria com 7 inspirações", (await page.locator("#galeria button[aria-label^=\"Ampliar\"]").count()) === 7);
  check("Rodapé tem link Trabalhe conosco", (await page.locator("footer").getByRole("link", { name: "Trabalhe conosco" }).count()) === 1);
  check("Seção de recrutamento fora da home", (await page.getByText("Estamos selecionando barbeiros").count()) === 0);

  // Âncoras internas apontam para seções existentes.
  const anchors = await page.$$eval('a[href^="#"]', (as) => [...new Set(as.map((a) => a.getAttribute("href")))]);
  const missing = [];
  for (const h of anchors) if (!(await page.locator(h).count())) missing.push(h);
  check("Todas as âncoras internas têm destino", missing.length === 0, missing.join(", "));

  // CTA do hero leva ao agendamento.
  await page.locator("#inicio").getByRole("link", { name: "Agendar horário" }).click();
  await page.waitForTimeout(2200);
  const agTop = await page.locator("#agendar").evaluate((el) => el.getBoundingClientRect().top);
  check("CTA 'Agendar horário' do hero rola até o agendamento", Math.abs(agTop) < 140, `top=${Math.round(agTop)}px`);

  // Comanda vazia não envia.
  const comanda0 = page.locator('aside[aria-label="Sua comanda"]');
  await comanda0.getByRole("button", { name: /Enviar pelo WhatsApp/ }).click();
  await page.waitForTimeout(300);
  check(
    "Comanda vazia bloqueia envio com mensagem",
    (await page.evaluate(() => window.__opened.length)) === 0 && (await comanda0.getByText("Adicione pelo menos um serviço").count()) === 1,
  );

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
  await band.getByRole("button", { name: "Remover Barba da comanda" }).click();
  await band.getByRole("button", { name: "Adicionar Barba à comanda" }).click();
  await page.waitForTimeout(300);
  check("Sem duplicidade ao alternar o mesmo serviço", (await page.locator('aside[aria-label="Sua comanda"] ul[aria-label="Serviços na comanda"] > li').count()) === 2);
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
  const firstTile = page.locator("#galeria button[aria-label^=\"Ampliar\"]").first();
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
  const ticks = page.locator('nav[aria-label="Etapas da experiência"] button');
  check("Linha do tempo com atalhos por etapa", (await ticks.count()) >= 4);
  await ticks.nth(2).click({ force: true });
  await page.waitForFunction(() => document.querySelectorAll('nav[aria-label="Etapas da experiência"] button')[2]?.getAttribute("aria-current") === "step", null, { timeout: 5000 }).catch(() => {});
  const cur = await ticks.evaluateAll((els) => els.map((e) => e.getAttribute("aria-current") ?? "-").join(","));
  check("Atalho da etapa 03 marca a etapa atual", (await ticks.nth(2).getAttribute("aria-current")) === "step", `${cur} y=${await page.evaluate(() => Math.round(scrollY))}`);

  // Teclado: primeiro Tab = "Pular para o conteúdo".
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.keyboard.press("Tab");
  check("Primeiro foco é o link de pular conteúdo", (await page.evaluate(() => document.activeElement?.textContent)) === "Pular para o conteúdo");

  check("Console sem erros (desktop)", errors.length === 0, errors.slice(0, 3).join(" | "));
  await ctx.close();
}

// ── 8 larguras: overflow horizontal + cadeira x texto do hero ─────────────
for (const [w, h] of WIDTHS) {
  const { ctx, page, errors } = await newPage({ viewport: { width: w, height: h } });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(3800);
  const overlap = await page.evaluate(() => {
    const chair = document.querySelector("[data-chair-scroll] img, [data-chair-scroll] svg");
    const copy = [...document.querySelectorAll("#inicio [data-hero-line], #inicio h1 ~ * p, #inicio a")].filter((e) => e.getBoundingClientRect().height > 0);
    if (!chair) return "sem cadeira";
    const c = chair.getBoundingClientRect();
    // Considera a área central da cadeira (o recorte tem margens transparentes).
    const box = { l: c.left + c.width * 0.2, r: c.right - c.width * 0.2, t: c.top + c.height * 0.15, b: c.bottom - c.height * 0.05 };
    const hit = copy.find((e) => {
      const r = e.getBoundingClientRect();
      return r.left < box.r && r.right > box.l && r.top < box.b && r.bottom > box.t;
    });
    return hit ? (hit.textContent ?? "").trim().slice(0, 30) : "";
  });
  check(`Hero: cadeira não cobre o texto em ${w}×${h}`, overlap === "", overlap);
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += h) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(50);
  }
  const ov = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  // Texto cortado: elemento com texto próprio que sai da largura da tela (fora a faixa animada e decorações).
  const clipped = await page.evaluate(() => {
    const W = document.documentElement.clientWidth;
    return [...document.querySelectorAll("main h1, main h2, main h3, main p, main a, main button, main li, main blockquote, footer p, footer a")]
      .filter((el) => !el.closest("[aria-hidden='true'], [data-track], [role='dialog']") && (el.textContent ?? "").trim())
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && (r.right > W + 1 || r.left < -1);
      })
      .map((el) => (el.textContent ?? "").trim().slice(0, 24));
  });
  check(`Nenhum texto cortado na lateral em ${w}×${h}`, clipped.length === 0, clipped.slice(0, 3).join(" | "));
  check(`Sem rolagem horizontal em ${w}×${h}`, ov <= 0, `excesso=${ov}px`);
  check(`Console sem erros em ${w}×${h}`, errors.length === 0, errors.slice(0, 2).join(" | "));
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
  const pad = await page.evaluate(() => {
    const barH = document.querySelector("[data-comanda-bar]")?.getBoundingClientRect().height ?? -1;
    return { pad: parseFloat(getComputedStyle(document.body).paddingBottom), barH };
  });
  check("Página reserva espaço para a barra (não cobre o rodapé)", pad.pad > 40, `padding-bottom=${pad.pad}px`);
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

// ── Página Trabalhe conosco ────────────────────────────────────────────────
{
  const { ctx, page, errors } = await newPage();
  await page.goto(CAREERS, { waitUntil: "networkidle" });
  check("Trabalhe conosco: página carrega com H1", ((await page.locator("h1").textContent()) ?? "").includes("barbeiros"));
  check("Trabalhe conosco: sem promessa de benefício não validada", (await page.getByText("A Bonellos oferece").count()) === 0);
  const wa = await page.getByRole("link", { name: /WhatsApp/ }).first().getAttribute("href");
  check("Trabalhe conosco: contato pelo WhatsApp oficial", (wa ?? "").startsWith("https://wa.me/5545988091053"));
  check("Trabalhe conosco: sem 'localhost'", !(await page.content()).includes("localhost"));
  await page.getByRole("link", { name: /Voltar ao site/ }).click();
  await page.waitForLoadState("networkidle");
  check("Trabalhe conosco: volta para a home", (await page.locator("#inicio").count()) === 1);
  check("Console sem erros (Trabalhe conosco)", errors.length === 0, errors.slice(0, 3).join(" | "));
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
