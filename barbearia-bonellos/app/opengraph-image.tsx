import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Barbearia Bonellos — Especialista em imagem masculina, Cascavel-PR";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const font = await readFile(
    join(process.cwd(), "node_modules/@fontsource/big-shoulders-display/files/big-shoulders-display-latin-900-normal.woff"),
  );
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "radial-gradient(ellipse at 72% 30%, #3a2a14 0%, #090806 62%)",
          padding: "64px 72px",
          color: "#f1ece2",
          fontFamily: "BigShoulders",
        }}
      >
        <svg width="78" height="92" viewBox="0 0 104 122">
          <g stroke="#C89B4A" fill="#C89B4A">
            <path d="M44 47 L16 13 H76 L86 23 V37 L76 47 Z" fill="none" strokeWidth="12" />
            <path d="M22 59 H80 L92 71 V97 L80 109 H22 Z" fill="none" strokeWidth="12" />
            <path d="M31 66 H42 L54 82 H43 Z" />
          </g>
        </svg>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 232, lineHeight: 0.82, letterSpacing: -2 }}>BONELLOS</div>
          <div style={{ fontSize: 58, color: "#e6c47c", marginTop: 18 }}>ESPECIALISTA EM IMAGEM MASCULINA</div>
          <div style={{ fontSize: 30, color: "#bdb5a8", marginTop: 14 }}>CASCAVEL · PR</div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "BigShoulders", data: font, style: "normal", weight: 900 }] },
  );
}
