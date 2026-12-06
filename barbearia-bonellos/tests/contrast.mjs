/**
 * Contraste medido sobre o fundo realmente renderizado.
 *   BASE_URL=http://localhost:3000 node tests/contrast.mjs
 * O axe marca "a revisar" os textos sobre foto ou gradiente, porque não sabe a
 * cor que fica atrás deles. Aqui cada um desses textos é fotografado duas
 * vezes: com o texto e com o texto transparente. A segunda captura dá os pixels
 * reais do fundo, e o contraste é calculado contra o pixel de fundo menos
 * favorável (percentil 5). Meta WCAG AA: 4,5:1 (texto normal) ou 3:1 (grande).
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
const { chromium } = playwright;
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const AXE = (await import("node:fs")).readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

const lum = ([r, g, b]) => {
  const f = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

const browser = await chromium.launch();
let fails = 0;
for (const [label, vp] of [["celular 390", { width: 390, height: 844 }], ["desktop 1440", { width: 1440, height: 900 }]]) {
  const ctx = await browser.newContext({ viewport: vp, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.7) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 80));
    }
    scrollTo(0, 0);
  });
  await page.addScriptTag({ content: AXE });
  const targets = await page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: ["color-contrast"] });
    const nodes = r.incomplete.flatMap((x) => x.nodes);
    return nodes.map((n, i) => {
      const el = document.querySelector(n.target[0]);
      if (!el) return null;
      el.setAttribute("data-cc", String(i));
      const cs = getComputedStyle(el);
      const px = parseFloat(cs.fontSize);
      const bold = parseInt(cs.fontWeight) >= 700;
      return { i, sel: n.target[0], text: el.textContent.trim().replace(/\s+/g, " ").slice(0, 40), color: cs.color, large: px >= 24 || (bold && px >= 18.66) };
    }).filter(Boolean);
  });
  let worst = [];
  for (const t of targets) {
    const el = page.locator(`[data-cc="${t.i}"]`);
    await el.scrollIntoViewIfNeeded();
    await page.waitForTimeout(60);
    const box = await el.boundingBox();
    if (!box || box.width < 2 || box.height < 2) continue;
    const clip = { x: Math.max(0, box.x), y: Math.max(0, box.y), width: Math.min(box.width, vp.width - Math.max(0, box.x)), height: Math.min(box.height, vp.height - Math.max(0, box.y)) };
    if (clip.width < 2 || clip.height < 2) continue;
    // Texto transparente (inclui filhos) para ler só o fundo.
    await el.evaluate((n) => {
      n.dataset.ccHide = "1";
      const s = document.createElement("style");
      s.id = "cc-style";
      s.textContent = '[data-cc-hide], [data-cc-hide] * { color: transparent !important; text-shadow: none !important; -webkit-text-stroke: 0 !important; } [data-cc-hide] svg { visibility: hidden !important; }';
      document.head.append(s);
    });
    const png = await page.screenshot({ clip });
    await el.evaluate((n) => {
      delete n.dataset.ccHide;
      document.getElementById("cc-style")?.remove();
    });
    const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
    const m = t.color.match(/[\d.]+/g).map(Number);
    const [cr, cg, cb] = m;
    const ca = m[3] ?? 1;
    const rs = [];
    for (let p = 0; p < info.width * info.height; p += 3) {
      const o = p * info.channels;
      const bg = [data[o], data[o + 1], data[o + 2]];
      const fg = [cr * ca + bg[0] * (1 - ca), cg * ca + bg[1] * (1 - ca), cb * ca + bg[2] * (1 - ca)];
      rs.push(ratio(fg, bg));
    }
    rs.sort((a, b) => a - b);
    const p5 = rs[Math.floor(rs.length * 0.05)];
    const need = t.large ? 3 : 4.5;
    worst.push({ ...t, p5, need, ok: p5 >= need });
  }
  const bad = worst.filter((w) => !w.ok);
  fails += bad.length;
  console.log(`${bad.length ? "✗" : "✓"} ${label}: ${worst.length} textos sobre foto/gradiente medidos, ${bad.length} abaixo da meta. Menor contraste: ${Math.min(...worst.map((w) => w.p5)).toFixed(2)}:1`);
  for (const w of worst.sort((a, b) => a.p5 / a.need - b.p5 / b.need).slice(0, bad.length || 4)) console.log(`   ${w.ok ? " " : "✗"} ${w.p5.toFixed(2)}:1 (meta ${w.need}) "${w.text}"  ${w.sel}`);
  await ctx.close();
}
await browser.close();
process.exit(fails ? 1 : 0);
