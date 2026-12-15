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
const CAREERS = process.env.CAREERS_URL ?? (IS_FILE ? BASE.replace(/index\.html$/, "trabalhe-conosco.html").replace(/barbearia-bonellos\.html$/, "barbearia-bonellos-trabalhe-conosco.html") : new URL("/trabalhe-conosco", BASE).href);
const WIDTHS = [[320, 568], [360, 740], [375, 667], [390, 844], [430, 932], [768, 1024], [820, 1180], [1024, 768], [1280, 800], [1366, 768], [1440, 900], [1920, 1080]];
const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? ` — ${detail}` : ""}`);
};

const browser = await chromium.launch();

// Auditoria WCAG 2.2 AA automatizada (axe-core) — complementa, não substitui, teste manual.
const AXE = (await import("node:fs")).readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
async function axeCheck(page, label) {
  await page.addScriptTag({ content: AXE });
  const v = await page.evaluate(async () => {
    const r = await window.axe.run(document, { preload: false, runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] } });
    return r.violations.map((x) => `${x.id}(${x.nodes.length})`);
  });
  check(`axe WCAG 2.2 AA sem violações: ${label}`, v.length === 0, v.join(", "));
}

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

  const head = await page.evaluate(() => ({
    desc: document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "",
    robots: document.querySelector('meta[name="robots"]')?.getAttribute("content") ?? "",
    ogTitle: document.querySelector('meta[property="og:title"]')?.getAttribute("content") ?? "",
    card: document.querySelector('meta[name="twitter:card"]')?.getAttribute("content") ?? "",
    canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? null,
    ogImage: document.querySelector('meta[property="og:image"]')?.getAttribute("content") ?? null,
    ld: [...document.querySelectorAll('script[type="application/ld+json"]')].length,
    icon: !!document.querySelector('link[rel="icon"]'),
  }));
  check("SEO: description, robots, og:title, twitter:card e favicon", head.desc.length > 50 && head.robots.includes("index") && !!head.ogTitle && head.card === "summary_large_image" && head.icon);
  check("SEO: um único JSON-LD na página", head.ld === 1);
  check(
    "SEO: canonical/og:image absolutos ou omitidos (nunca relativos/inventados)",
    [head.canonical, head.ogImage].every((u) => u === null || /^https:\/\/(?!localhost)/.test(u)),
    `canonical=${head.canonical} og:image=${head.ogImage}`,
  );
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

  // Menu desktop: cada link da navbar rola até a sua seção.
  const navIds = await page.$$eval('nav[aria-label="Principal"] a[data-link]', (as) => as.map((a) => a.getAttribute("data-link")));
  const navFail = [];
  for (const id of navIds) {
    await page.locator(`nav[aria-label="Principal"] a[data-link="${id}"]`).click();
    await page.waitForTimeout(1900);
    const top = await page.locator(`#${id}`).evaluate((el) => el.getBoundingClientRect().top);
    if (Math.abs(top) > 120) navFail.push(`${id}:${Math.round(top)}`);
  }
  check(`Menu desktop: ${navIds.length} links rolam até a seção`, navIds.length >= 5 && navFail.length === 0, navFail.join(", "));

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
  await band.getByRole("button", { name: "Na comanda: remover Barba" }).click();
  await band.getByRole("button", { name: "Adicionar Barba à comanda" }).click();
  await page.waitForTimeout(300);
  check("Sem duplicidade ao alternar o mesmo serviço", (await page.locator('aside[aria-label="Sua comanda"] ul[aria-label="Serviços na comanda"] > li').count()) === 2);
  check("Botão muda de estado ao adicionar (texto visível no nome acessível)", (await band.getByRole("button", { name: "Na comanda: remover Corte" }).count()) === 1);
  const comanda = page.locator('aside[aria-label="Sua comanda"]');
  check("Comanda lista 2 serviços", (await comanda.locator('ul[aria-label="Serviços na comanda"] > li').count()) === 2);
  check("Contador na navbar", (await page.locator('[data-site-header] [aria-label="2 na comanda"]').count()) === 1);
  check("Anúncio para leitor de tela", (await page.locator('[role="status"][aria-live="polite"]').filter({ hasText: "2 serviços na comanda" }).count()) === 1);

  // Remove pela comanda.
  await page.locator("#agendar").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  await comanda.getByRole("button", { name: "Remover Barba da comanda" }).click();
  await page.waitForTimeout(700);
  check("Remover atualiza a comanda", (await comanda.locator('ul[aria-label="Serviços na comanda"] > li').count()) === 1);

  // Persistência: a comanda sobrevive a recarregar a página (localStorage), sem duplicar itens.
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(1500);
  await page.locator("#agendar").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  const kept = await comanda.locator('ul[aria-label="Serviços na comanda"] > li').allTextContents();
  check("Comanda persiste ao recarregar a página", kept.length === 1 && /Corte/.test(kept[0]), kept.join(" | "));

  // Validação: sem nome não envia.
  await comanda.getByRole("button", { name: /Enviar pelo WhatsApp/ }).click();
  await page.waitForTimeout(300);
  const opened0 = await page.evaluate(() => window.__opened.length);
  check("Validação exige nome", opened0 === 0 && (await comanda.getByText("Informe seu nome").count()) === 1);
  check("Erro do nome ligado ao campo (aria-invalid + aria-describedby)", (await comanda.getByLabel("Seu nome").getAttribute("aria-invalid")) === "true" && !!(await comanda.getByLabel("Seu nome").getAttribute("aria-describedby")));
  check("Foco vai para o campo com erro", await comanda.getByLabel("Seu nome").evaluate((el) => el === document.activeElement));

  // Profissional: sem equipe cadastrada no site, campo de texto opcional (em branco = sem preferência).
  const proField = comanda.getByLabel(/Profissional de preferência/);
  check("Profissional: campo opcional, vazio por padrão", (await proField.count()) === 1 && (await proField.inputValue()) === "");

  // Período: escolha exclusiva, operável por teclado.
  const per = comanda.getByRole("group", { name: "Período" });
  await per.getByText("Manhã", { exact: true }).click();
  check("Período: clique marca a opção", await per.getByRole("radio", { name: "Manhã" }).isChecked());
  await per.getByRole("radio", { name: "Manhã" }).focus();
  await page.keyboard.press("ArrowRight");
  check("Período: setas trocam a opção (Manhã → Tarde)", await per.getByRole("radio", { name: "Tarde" }).isChecked());

  // Data: campo de data com mínimo = hoje; data passada é recusada com mensagem.
  const dayField = comanda.getByLabel(/Data desejada/);
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const now = new Date();
  check("Data: tipo date com mínimo = hoje", (await dayField.getAttribute("type")) === "date" && (await dayField.getAttribute("min")) === iso(now));
  await comanda.getByLabel("Seu nome").fill("João D'Ávila & Cia #1");
  await dayField.fill(iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 2)));
  await comanda.getByRole("button", { name: /Enviar pelo WhatsApp/ }).click();
  await page.waitForTimeout(300);
  check(
    "Data passada: não envia, mostra erro e foca o campo",
    (await page.evaluate(() => window.__opened.length)) === 0 && (await comanda.getByText("Escolha uma data a partir de hoje").count()) === 1 && (await dayField.evaluate((el) => el === document.activeElement)) && (await dayField.getAttribute("aria-invalid")) === "true",
  );
  const future = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3);
  const futureBR = `${String(future.getDate()).padStart(2, "0")}/${String(future.getMonth() + 1).padStart(2, "0")}/${future.getFullYear()}`;
  const weekday = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"][future.getDay()];
  await dayField.fill(iso(future));
  check("Data: mostra o dia da semana escolhido", (await comanda.getByText(`${weekday}, ${futureBR}`, { exact: false }).count()) >= 1);

  // Fluxo completo até o WhatsApp (com caracteres especiais).
  await comanda.getByLabel(/Observações/).fill("Primeira visita? 50% + toalha");
  // Resumo: a mensagem exata aparece antes do envio.
  await comanda.getByText("Ver a mensagem que será enviada").click();
  const preview = (await comanda.locator("details p").textContent()) ?? "";
  check("Resumo antes de enviar mostra a mensagem com os dados", ["Nome: João D'Ávila & Cia #1", "• Corte", `Data desejada: ${weekday}, ${futureBR}`, "Período: Tarde"].every((t) => preview.includes(t)), preview.slice(0, 80));
  await comanda.getByRole("button", { name: /Enviar pelo WhatsApp/ }).click();
  await page.waitForTimeout(300);
  const opened = await page.evaluate(() => window.__opened);
  const url = opened[0] ?? "";
  const text = decodeURIComponent(url.split("text=")[1] ?? "");
  check("Abre WhatsApp oficial", url.startsWith("https://wa.me/5545988091053?text="), url.slice(0, 40));
  check(
    "Mensagem: nome, serviço, profissional, data com dia da semana, período e observações",
    ["*Nome:* João D'Ávila & Cia #1", "*Serviço:*", "• Corte", "*Profissional:* Sem preferência", `*Data desejada:* ${weekday}, ${futureBR}`, "*Período:* Tarde", "*Observações:* Primeira visita? 50% + toalha"].every((t) => text.includes(t)),
    text.replace(/\n/g, " / ").slice(0, 160),
  );
  check("Resumo = mensagem enviada", preview === text.replace(/\*/g, ""));
  const parsed = new URL(url);
  check("URL do WhatsApp codifica acentos, &, #, ?, % e +", parsed.searchParams.get("text") === text && !/[ #&?](?=.*text=)/.test(url.slice(url.indexOf("text=") + 5)) && parsed.hash === "");
  check("Mensagem não afirma horário reservado", !/reservad|confirmad[oa] para/i.test(text) && text.includes("aguardo da confirmação"));
  check("Barba removida não vai na mensagem", !text.includes("• Barba"));
  check("Confirmação honesta após envio", (await comanda.getByText("Abrimos o WhatsApp com o seu pedido").count()) === 1);
  check("Link de reserva caso o WhatsApp não abra", (await comanda.getByRole("link", { name: /Abrir de novo/ }).getAttribute("href")) === url);

  // Formulário sobrevive a recarregar (sessionStorage) junto com a comanda (localStorage).
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(1500);
  await page.locator("#agendar").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  check(
    "Recarregar: nome, data e observações continuam preenchidos",
    (await comanda.getByLabel("Seu nome").inputValue()) === "João D'Ávila & Cia #1" && (await comanda.getByLabel(/Data desejada/).inputValue()) === iso(future) && (await comanda.getByLabel(/Observações/).inputValue()).startsWith("Primeira"),
  );

  // Dados salvos inválidos ou antigos: descartados sem quebrar a página.
  await page.evaluate(() => {
    localStorage.setItem("bonellos:comanda", JSON.stringify({ v: 2, ids: ["corte", "inexistente", "corte", 5, null] }));
    sessionStorage.setItem("bonellos:pedido", "{isto não é json");
  });
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(1500);
  await page.locator("#agendar").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  check(
    "Dados corrompidos: só ids válidos, sem duplicar; formulário vazio",
    (await comanda.locator('ul[aria-label="Serviços na comanda"] > li').count()) === 1 && (await comanda.getByLabel("Seu nome").inputValue()) === "",
  );
  await page.evaluate(() => localStorage.setItem("bonellos:comanda", JSON.stringify(["barba", "corte"])));
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(1500);
  await page.locator("#agendar").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  check("Formato antigo (lista simples) é aproveitado", (await comanda.locator('ul[aria-label="Serviços na comanda"] > li').count()) === 2);
  check("Salva no formato novo com versão", (await page.evaluate(() => localStorage.getItem("bonellos:comanda"))) === JSON.stringify({ v: 2, ids: ["barba", "corte"] }));
  await comanda.getByRole("button", { name: "Esvaziar comanda" }).click();
  await page.waitForTimeout(300);
  check("Esvaziar comanda remove todos os serviços", (await comanda.locator('ul[aria-label="Serviços na comanda"] > li').count()) === 0);

  // Galeria + lightbox.
  await page.locator("#galeria").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  const firstTile = page.locator("#galeria button[aria-label^=\"Ampliar\"]").first();
  await firstTile.click();
  await page.waitForTimeout(500);
  const dlg = page.getByRole("dialog");
  check("Lightbox abre", (await dlg.count()) === 1);
  check("Lightbox: foco inicial dentro do diálogo", await dlg.evaluate((d) => d.contains(document.activeElement)));
  for (let i = 0; i < 14; i++) await page.keyboard.press("Tab");
  check("Lightbox: Tab fica preso no diálogo", await dlg.evaluate((d) => d.contains(document.activeElement)));
  const yBefore = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 800);
  await page.waitForTimeout(400);
  check("Lightbox: rolagem da página bloqueada", (await page.evaluate(() => scrollY)) === yBefore && (await page.evaluate(() => document.documentElement.style.overflow)) === "hidden");
  check("Lightbox: imagem com alt descritivo de ilustração", ((await dlg.locator("figure img").getAttribute("alt")) ?? "").startsWith("Ilustração: "));
  check("Lightbox: selo 'Imagem ilustrativa' visível", await dlg.getByText("Imagem ilustrativa").isVisible());
  await axeCheck(page, "lightbox aberta");
  check("Lightbox: miniaturas com alt vazio (botão já nomeado)", (await dlg.locator('button[aria-current] img, button:has(.sr-only) img').evaluateAll((is) => is.every((i) => i.getAttribute("alt") === ""))));
  await dlg.getByRole("button", { name: "Próxima imagem" }).click();
  await page.waitForTimeout(300);
  check("Lightbox: botão 'Próxima imagem'", ((await dlg.getAttribute("aria-label")) ?? "").includes("imagem 2 de"));
  await dlg.getByRole("button", { name: "Imagem anterior" }).click();
  await page.waitForTimeout(300);
  check("Lightbox: botão 'Imagem anterior'", ((await dlg.getAttribute("aria-label")) ?? "").includes("imagem 1 de"));
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(300);
  check("Lightbox navega com seta", ((await dlg.getAttribute("aria-label")) ?? "").includes("imagem 2 de"));
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  check("Lightbox fecha com ESC", (await page.getByRole("dialog").count()) === 0);
  check("Foco volta para a miniatura", await firstTile.evaluate((el) => el === document.activeElement));
  check("Lightbox fechado libera a rolagem", (await page.evaluate(() => document.documentElement.style.overflow)) === "");
  check("Galeria: bloco 'Leve sua referência' leva ao agendamento", (await page.locator("#galeria").getByRole("link", { name: /Agendar horário/ }).getAttribute("href")) === "#agendar");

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

  await axeCheck(page, "home desktop");
  check("Console sem erros (desktop)", errors.length === 0, errors.slice(0, 3).join(" | "));
  await ctx.close();
}

// ── Primeira tela no celular: texto do hero legível antes do JavaScript ────
{
  const { ctx, page } = await newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  // Bloqueia os scripts: o que aparece é só HTML + CSS (o que pinta primeiro).
  await page.route(/\.js(\?|$)/, (r) => r.abort());
  await page.goto(BASE, { waitUntil: "domcontentloaded" });
  const early = await page.evaluate(() =>
    [...document.querySelectorAll("#inicio [data-hero-line], #inicio [data-hero-fade], [data-site-header]")].map((el) => getComputedStyle(el).visibility),
  );
  check("Celular: texto do hero e menu visíveis sem esperar o JavaScript (LCP)", early.length >= 4 && early.every((v) => v === "visible"), early.join(","));
  await ctx.close();
}

// ── Larguras: overflow horizontal + cadeira x texto do hero ─────────────────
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
  // Header fixo: nenhum controle sai da tela (o teste de rolagem horizontal não pega elementos fixos).
  const offHeader = await page.evaluate(() =>
    [...document.querySelectorAll("header a, header button")]
      .map((e) => e.getBoundingClientRect())
      .filter((r) => r.width > 0 && (r.right > document.documentElement.clientWidth + 0.5 || r.left < -0.5)).length,
  );
  check(`Header: logo e botões dentro da tela em ${w}×${h}`, offHeader === 0, `${offHeader} fora`);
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
  // Imagem deformada: proporção exibida ≠ natural sem object-fit (cover/contain).
  const deformed = await page.$$eval("img", (imgs) =>
    imgs
      .filter((i) => i.complete && i.naturalWidth > 0 && i.getBoundingClientRect().width > 0)
      .filter((i) => {
        const fit = getComputedStyle(i).objectFit;
        if (fit === "cover" || fit === "contain") return false;
        const r = i.getBoundingClientRect();
        return Math.abs(r.width / r.height - i.naturalWidth / i.naturalHeight) > 0.03;
      })
      .map((i) => i.alt.slice(0, 30)),
  );
  check(`Nenhuma imagem deformada em ${w}×${h}`, deformed.length === 0, deformed.join(" | "));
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
  check("Painel: foco inicial dentro do painel", await sheet.evaluate((d) => d.contains(document.activeElement)));
  await axeCheck(page, "painel da comanda (mobile)");
  for (let i = 0; i < 25; i++) await page.keyboard.press("Tab");
  check("Painel: Tab fica preso no painel", await sheet.evaluate((d) => d.contains(document.activeElement)));
  const sb = await sheet.boundingBox();
  check("Painel inteiro dentro da tela", sb.y >= 0 && sb.y + sb.height <= 844 + 1 && sb.x >= 0 && sb.width <= 390, `y=${Math.round(sb.y)} h=${Math.round(sb.height)}`);
  const closeHit = await page.evaluate(() => {
    const d = document.querySelector('[role="dialog"][aria-label="Sua comanda"]');
    if (d) d.scrollTop = 0; // mede no estado em que o painel abre (topo)
    const btn = [...(d?.querySelectorAll("button") ?? [])].find((b) => b.textContent?.includes("Fechar comanda"))?.getBoundingClientRect();
    const head = d?.querySelector("form header")?.getBoundingClientRect();
    if (!btn || !head) return "não encontrado";
    return btn.bottom <= head.top + 1 ? "" : `botão até ${Math.round(btn.bottom)}px, cabeçalho em ${Math.round(head.top)}px`;
  });
  check("Painel: botão fechar não se sobrepõe ao cabeçalho da comanda", closeHit === "", closeHit);
  check("Painel: fundo escurecido e rolagem da página bloqueada", (await page.evaluate(() => document.documentElement.style.overflow)) === "hidden");
  const tgt = await page.$$eval('[role="dialog"] button, [role="dialog"] label:has(input[type="radio"]), [role="dialog"] input:not([type="radio"]), [role="dialog"] textarea', (els) => els.filter((e) => e.getBoundingClientRect().height > 0).map((e) => Math.round(e.getBoundingClientRect().height)));
  check("Áreas de toque ≥ 36px no painel (botões, opções e campos)", tgt.every((x) => x >= 36), `menor=${Math.min(...tgt)}px`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(700);
  check("Painel fecha com ESC e devolve o foco à barra", (await page.getByRole("dialog").count()) === 0 && (await bar.evaluate((el) => el === document.activeElement)));
  await bar.tap();
  await page.waitForTimeout(800);
  await page.getByRole("dialog", { name: "Sua comanda" }).getByRole("button", { name: "Fechar comanda" }).tap();
  await page.waitForTimeout(700);
  check("Painel inferior fecha pelo botão", (await page.getByRole("dialog").count()) === 0);
  // A barra fixa não cobre o fim da página.
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(900);
  const cover = await page.evaluate(() => {
    const links = [...document.querySelectorAll("footer a, footer p")].filter((e) => e.getBoundingClientRect().height > 0);
    const last = links.sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom)[0];
    const barTop = [...document.querySelectorAll("button[aria-haspopup='dialog']")].find((b) => /Sua comanda/.test(b.textContent ?? ""))?.getBoundingClientRect().top ?? Infinity;
    return { lastBottom: Math.round(last.getBoundingClientRect().bottom), barTop: Math.round(barTop) };
  });
  check("Barra da comanda não cobre o último conteúdo do rodapé", cover.lastBottom <= cover.barTop, `fim=${cover.lastBottom} barra=${cover.barTop}`);
  check("Console sem erros (mobile)", errors.length === 0, errors.slice(0, 3).join(" | "));
  await ctx.close();
}

// ── Lightbox e painel cabem na menor tela (320×568) ───────────────────────
{
  const { ctx, page } = await newPage({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(3800);
  await page.locator("#galeria").scrollIntoViewIfNeeded();
  await page.locator('#galeria button[aria-label^="Ampliar"]').first().tap();
  await page.waitForTimeout(700);
  const fit = await page.evaluate(() =>
    [...document.querySelectorAll('[role="dialog"] button, [role="dialog"] figure')]
      .filter((e) => e.getBoundingClientRect().width > 0 && !e.closest("[data-lenis-prevent]"))
      .every((e) => {
        const r = e.getBoundingClientRect();
        return r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1;
      }),
  );
  check("Lightbox inteira dentro da tela em 320×568", fit);
  await ctx.close();
}

// ── Página Trabalhe conosco ────────────────────────────────────────────────
{
  const { ctx, page, errors } = await newPage();
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.locator("footer").getByRole("link", { name: "Trabalhe conosco" }).click();
  await page.waitForLoadState("networkidle");
  check("Link 'Trabalhe conosco' do rodapé abre a página (sem link quebrado)", page.url() === CAREERS && (await page.locator("h1").count()) === 1, page.url());
  await page.goto(CAREERS, { waitUntil: "networkidle" });
  check("Trabalhe conosco: página carrega com H1", ((await page.locator("h1").textContent()) ?? "").includes("barbeiros"));
  check("Trabalhe conosco: sem promessa de benefício não validada", (await page.getByText("A Bonellos oferece").count()) === 0);
  const wa = await page.getByRole("link", { name: /WhatsApp/ }).first().getAttribute("href");
  check("Trabalhe conosco: contato pelo WhatsApp oficial", (wa ?? "").startsWith("https://wa.me/5545988091053"));
  check("Trabalhe conosco: sem 'localhost'", !(await page.content()).includes("localhost"));
  await axeCheck(page, "Trabalhe conosco");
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
  // Só teclado: serviço, galeria e comanda sem mouse.
  await page.locator("#servicos").getByRole("button", { name: "Adicionar Barba à comanda" }).focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  check("Teclado: Enter adiciona serviço", (await page.locator('aside[aria-label="Sua comanda"] ul[aria-label="Serviços na comanda"] > li').count()) === 1);
  await page.locator('#galeria button[aria-label^="Ampliar"]').nth(1).focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(400);
  check("Teclado: Enter abre a galeria", (await page.getByRole("dialog").count()) === 1);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  const nameField = page.locator('aside[aria-label="Sua comanda"]').getByLabel("Seu nome");
  await nameField.focus();
  await page.keyboard.type("Teste Teclado");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  check("Teclado: Enter no formulário envia a comanda", (await page.evaluate(() => window.__opened.length)) === 1);
  check("Console sem erros (movimento reduzido)", errors.length === 0, errors.slice(0, 3).join(" | "));
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} verificações passaram.`);
process.exit(failed.length ? 1 : 0);
