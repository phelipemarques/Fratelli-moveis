/**
 * Lê as fotos de public/images (menos images/social) e grava data/image-dims.json:
 * largura e altura reais de cada original e as larguras geradas para ela
 * (as de next.config.ts menores que o original, mais a largura do próprio original;
 * nunca amplia). Usado por components/ui/ExportPicture.tsx (srcset com larguras
 * verdadeiras, width/height no <img>) e por scripts/export-static.mjs.
 *   node scripts/image-dims.mjs
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const sharp = createRequire(import.meta.url)("sharp");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const configSrc = readFileSync(join(root, "next.config.ts"), "utf8");
const listOf = (name) => JSON.parse(configSrc.match(new RegExp(`${name} = (\\[[^\\]]+\\])`))[1]);
const WIDTHS = [...listOf("IMAGE_SIZES"), ...listOf("IMAGE_DEVICE_SIZES")].sort((a, b) => a - b);
const dir = join(root, "public", "images");
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

const dims = {};
for (const file of walk(dir).filter((f) => /\.(webp|jpe?g|png|avif)$/i.test(f)).sort()) {
  const rel = relative(dir, file).replace(/\\/g, "/");
  if (rel.startsWith("social/")) continue;
  const { width, height } = await sharp(file).metadata();
  dims[`/images/${rel}`] = { width, height, widths: [...WIDTHS.filter((w) => w < width), width] };
}
writeFileSync(join(root, "data", "image-dims.json"), JSON.stringify(dims, null, 2) + "\n");
console.log(`data/image-dims.json: ${Object.keys(dims).length} fotos`);
