/**
 * Exportação estática para publicação em qualquer hospedagem (sem Node.js).
 *
 *   npm run export
 *   NEXT_PUBLIC_SITE_URL=https://www.dominio.com.br npm run export   (com o domínio oficial)
 *
 * 1. `next build` com STATIC_EXPORT=1 → pasta out/ (HTML, CSS e JS do Next.js,
 *    divididos por seção, igual ao build de produção).
 * 2. Gera as fotos em todas as larguras usadas pelo site, em AVIF e WebP
 *    (out/assets/images/…-{largura}.avif|webp).
 * 3. Põe no lugar as seções que o pré-render deixa no fim do <body> (<Suspense>).
 * 4. Escreve os cabeçalhos de segurança e cache para Apache (.htaccess) e para
 *    Netlify/Cloudflare Pages (_headers).
 * 5. Confere: toda imagem, script e folha de estilo citada nos HTML existe em out/,
 *    nenhum endereço localhost, nenhum http:// sem TLS.
 * 6. Compacta em standalone/barbearia-bonellos-publicacao.zip.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { inlineSuspense } from "./inline-suspense.mjs";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "out");
const fail = (msg) => {
  console.error(`\n✗ ${msg}`);
  process.exit(1);
};

// 0. Dimensões reais das fotos (data/image-dims.json), lidas pelo <picture> no build.
{
  const r = spawnSync(process.execPath, [join(root, "scripts", "image-dims.mjs")], { cwd: root, stdio: "inherit" });
  if (r.status !== 0) fail("scripts/image-dims.mjs falhou.");
}

// 1. Build
if (!process.argv.includes("--skip-build")) {
  rmSync(out, { recursive: true, force: true });
  const r = spawnSync(process.platform === "win32" ? "npx.cmd" : "npx", ["next", "build"], {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env, STATIC_EXPORT: "1" },
  });
  if (r.status !== 0) fail("next build falhou.");
}
if (!existsSync(join(out, "index.html"))) fail("out/index.html não foi gerado.");

// 2. Fotos: as larguras de data/image-dims.json (as de next.config.ts menores que
// o original + a do próprio original). Nunca amplia: cada arquivo tem de fato a
// largura que o srcset declara.
const DIMS = JSON.parse(readFileSync(join(root, "data", "image-dims.json"), "utf8"));
const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));
const publicImages = join(root, "public", "images");
let imgCount = 0;
const imgBytes = { webp: 0, avif: 0 };
// A imagem de compartilhamento (images/social) é usada como está, em og:image.
const photos = walk(publicImages).filter((f) => /\.(webp|jpe?g|png|avif)$/i.test(f) && !relative(publicImages, f).startsWith("social"));
for (const file of photos) {
  const rel = relative(publicImages, file).replace(/\\/g, "/").replace(/\.[a-z0-9]+$/i, "");
  const dims = DIMS[`/images/${relative(publicImages, file).replace(/\\/g, "/")}`];
  if (!dims) fail(`Sem dimensões para ${file} em data/image-dims.json`);
  for (const w of dims.widths) {
    const dest = join(out, "assets", "images", `${rel}-${w}`);
    mkdirSync(dirname(dest), { recursive: true });
    const resized = sharp(file).resize({ width: w, withoutEnlargement: true });
    // WebP: formato de reserva, lido por todos os navegadores atuais.
    await resized.clone().webp({ quality: w <= 640 ? 72 : 70, effort: 5 }).toFile(`${dest}.webp`);
    // AVIF: ~30% menor com fidelidade igual ou maior (PSNR medido: 40,0 dB
    // no AVIF q50 contra 38,6 dB no WebP q70, nas mesmas fotos).
    await resized.clone().avif({ quality: 50, effort: 4 }).toFile(`${dest}.avif`);
    imgCount++;
    imgBytes.webp += statSync(`${dest}.webp`).size;
    imgBytes.avif += statSync(`${dest}.avif`).size;
  }
  // O original (até 1504 px) não é usado pelo site exportado: todas as fotos
  // passam pelo loader. Sai da pasta para não pesar no envio.
  rmSync(join(out, "images", relative(publicImages, file)), { force: true });
}

// 3. Cabeçalhos (os mesmos do next.config.ts no modo servidor)
const security = [
  ["X-Content-Type-Options", "nosniff"],
  ["Referrer-Policy", "strict-origin-when-cross-origin"],
  ["X-Frame-Options", "SAMEORIGIN"],
  ["Permissions-Policy", "camera=(), microphone=(), geolocation=()"],
];
writeFileSync(
  join(out, "_headers"),
  [
    "/*",
    ...security.map(([k, v]) => `  ${k}: ${v}`),
    "",
    "/_next/static/*",
    "  Cache-Control: public, max-age=31536000, immutable",
    "",
    "/assets/images/*",
    "  Cache-Control: public, max-age=2592000, stale-while-revalidate=86400",
    "",
    "/images/*",
    "  Cache-Control: public, max-age=2592000, stale-while-revalidate=86400",
    "",
  ].join("\n"),
);
writeFileSync(
  join(out, ".htaccess"),
  `# Barbearia Bonellos — configuração para hospedagem Apache (cPanel, Hostinger etc.)
DirectoryIndex index.html
AddType image/avif .avif
AddType image/webp .webp
AddType font/woff2 .woff2
ErrorDocument 404 /404.html
Options -Indexes

<IfModule mod_headers.c>
${security.map(([k, v]) => `  Header always set ${k} "${v}"`).join("\n")}
  <FilesMatch "\\.(js|css|woff2)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
  <FilesMatch "\\.(avif|webp|jpg|png|svg)$">
    Header set Cache-Control "public, max-age=2592000, stale-while-revalidate=86400"
  </FilesMatch>
  <FilesMatch "\\.html$">
    Header set Cache-Control "public, max-age=0, must-revalidate"
  </FilesMatch>
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript text/javascript image/svg+xml application/json text/plain application/xml
</IfModule>

# Com o certificado HTTPS ativo na hospedagem, descomente para forçar HTTPS:
# RewriteEngine On
# RewriteCond %{HTTPS} off
# RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
`,
);

// Fonte reserva com alternativas de mesmas medidas da Arial (ver build-html.mjs).
for (const f of walk(join(out, "_next")).filter((f) => f.endsWith(".css"))) {
  const css = readFileSync(f, "utf8");
  const fixed = css.replace(/src:local\((["']?)Arial\1\)/g, 'src:local(Arial),local("Liberation Sans"),local(Arimo)');
  if (fixed !== css) writeFileSync(f, fixed);
}

// Seções em <Suspense> já no lugar no HTML (ver inline-suspense.mjs): a página
// inteira aparece sem JavaScript e na ordem certa para leitores e robôs.
for (const f of walk(out).filter((f) => f.endsWith(".html"))) {
  const { html, moved } = inlineSuspense(readFileSync(f, "utf8"));
  if (moved) writeFileSync(f, html);
}

// GitHub Pages ignora pastas iniciadas por "_" (como _next/) sem este arquivo.
writeFileSync(join(out, ".nojekyll"), "");

// 4. Conferência
const htmls = walk(out).filter((f) => f.endsWith(".html"));
const problems = [];
for (const f of htmls) {
  const html = readFileSync(f, "utf8");
  const refs = [...html.matchAll(/(?:src|href|srcSet|srcset|imageSrcSet)="([^"]+)"/g)].flatMap((m) => m[1].split(",").map((s) => s.trim().split(/\s+/)[0]));
  for (const ref of refs) {
    if (!ref.startsWith("/") || ref.startsWith("//")) continue;
    const path = decodeURIComponent(ref.split(/[?#]/)[0]);
    const target = join(out, path);
    const ok = existsSync(target) && (statSync(target).isFile() || existsSync(join(target, "index.html")));
    if (!ok) problems.push(`${relative(out, f)}: referência inexistente ${ref}`);
  }
  if (/localhost|127\.0\.0\.1/.test(html)) problems.push(`${relative(out, f)}: contém localhost`);
  if (/(?:src|href)="http:\/\//.test(html)) problems.push(`${relative(out, f)}: recurso sem HTTPS`);
}
if (problems.length) fail(`Problemas na exportação:\n  ${[...new Set(problems)].join("\n  ")}`);

writeFileSync(
  join(out, "PUBLICAR.txt"),
  `Barbearia Bonellos — site estático pronto para hospedagem

Como publicar: envie TODO o conteúdo desta pasta (inclusive os arquivos ocultos
.htaccess e _headers) para a pasta pública da hospedagem (ex.: public_html).
Funciona em hospedagem comum (Apache/cPanel/Hostinger), Netlify, Cloudflare
Pages, GitHub Pages e similares. Não precisa de Node.js nem de banco de dados.
O site deve ficar na RAIZ do domínio (ex.: https://www.seudominio.com.br/), não
numa subpasta: os endereços dos arquivos começam em "/".

Organização:
  index.html, trabalhe-conosco/, 404.html   páginas
  _next/static/chunks/                       JavaScript e CSS (nomes com hash: cache de 1 ano)
  _next/static/media/                        fontes WOFF2 e ícones
  assets/images/                             fotos em AVIF e WebP, em várias larguras
  images/social/                             imagem de compartilhamento
  robots.txt, sitemap.xml                    SEO
  .htaccess, _headers, .nojekyll             cabeçalhos de cache e segurança

${process.env.NEXT_PUBLIC_SITE_URL ? `Domínio usado neste pacote: ${process.env.NEXT_PUBLIC_SITE_URL}` : `ATENÇÃO: este pacote foi gerado SEM o domínio oficial. Ele funciona, mas não
tem canonical, og:image/og:url absolutos, sitemap com URLs nem url no Schema.org.
Com o domínio definido, gere de novo no projeto:
  NEXT_PUBLIC_SITE_URL=https://www.seudominio.com.br npm run export`}

Pendências antes de divulgar: ver PENDENCIAS.md no projeto (fotos reais,
confirmação do WhatsApp, logotipo em vetor, horários e preços).
`,
);

// 5. Zip
const zip = join(root, "standalone", "barbearia-bonellos-publicacao.zip");
rmSync(zip, { force: true });
const z = spawnSync("zip", ["-qr9", zip, "."], { cwd: out });
const zipped = z.status === 0;

const size = (p) => walk(p).reduce((s, f) => s + statSync(f).size, 0);
const kb = (n) => `${Math.round(n / 1024)} KB`;
console.log(`\n✓ Exportação estática: out/ — ${htmls.length} páginas HTML, ${kb(size(out))} no total`);
console.log(`  JS ${kb(size(join(out, "_next")))} (dividido por seção), fotos ${photos.length} × ${imgCount / Math.max(1, photos.length)} larguras = ${imgCount} em AVIF (${kb(imgBytes.avif)}) + ${imgCount} em WebP de reserva (${kb(imgBytes.webp)})`);
console.log(`  Conferido: todas as referências locais existem, sem localhost, sem http://`);
console.log(zipped ? `  Pacote: standalone/barbearia-bonellos-publicacao.zip (${kb(statSync(zip).size)})` : "  (zip não disponível neste sistema: compacte a pasta out/ manualmente)");
if (!process.env.NEXT_PUBLIC_SITE_URL) console.log("  Aviso: sem NEXT_PUBLIC_SITE_URL — canonical, og:image e sitemap com URLs ficam omitidos (ver PUBLICAR.txt).");
