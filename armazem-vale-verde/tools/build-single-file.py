#!/usr/bin/env python3
"""
Gera armazem-vale-verde-visualizacao.html: o site inteiro em um arquivo só,
com CSS, JS, fontes, fotos e vídeos embutidos. Abre com dois cliques, sem
servidor, e pode ser enviado por WhatsApp ou e-mail para aprovação.

Uso:
    python3 tools/build-single-file.py

Para economizar peso, cada foto entra só em WebP, na maior largura. A versão
de produção continua sendo a pasta (AVIF + WebP + JPG e larguras por tela).
"""
import base64
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "armazem-vale-verde-visualizacao.html"

MIME = {".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml",
        ".woff2": "font/woff2", ".mp4": "video/mp4", ".avif": "image/avif"}


def data_uri(rel: str) -> str:
    path = (ROOT / rel).resolve()
    b64 = base64.b64encode(path.read_bytes()).decode()
    return f"data:{MIME[path.suffix]};base64,{b64}"


def as_webp(rel: str) -> str:
    return re.sub(r"\.(jpg|avif)$", ".webp", rel)


def largest(srcset: str) -> str:
    items = [p.strip().split() for p in srcset.split(",")]
    items.sort(key=lambda x: int(x[1][:-1]) if len(x) > 1 else 0)
    return items[-1][0]


def build() -> None:
    html = (ROOT / "index.html").read_text(encoding="utf-8")

    # a imagem de compartilhamento não pode ir embutida (o WhatsApp não lê
    # data:); o caminho continua relativo e precisa existir ao lado do HTML
    og = re.search(r'<meta property="og:image" content="([^"]+)"', html)
    if og and not og.group(1).startswith("http") and not (ROOT / og.group(1)).exists():
        raise SystemExit(f"og:image aponta para {og.group(1)}, que não existe")

    # comentários saem antes: um <picture> citado em comentário seria lido como imagem
    html = re.sub(r"<!--.*?-->\n?", "", html, flags=re.S)

    # pré-carregamento de imagem não faz sentido com tudo embutido
    html = re.sub(r'<link rel="preload" as="image"[^>]*>\n?', "", html)
    html = re.sub(r'<link rel="preload" href="assets/fonts/[^>]*>\n?', "", html)

    # <picture>: fica só o <img>, apontando para o maior WebP
    def picture(m: re.Match) -> str:
        block = m.group(0)
        webp = re.search(r'<source type="image/webp" srcset="([^"]+)"', block)
        img = re.search(r"<img [^>]*>", block).group(0)
        src = largest(webp.group(1)) if webp else as_webp(re.search(r'src="([^"]+)"', img).group(1))
        img = re.sub(r'src="[^"]+"', f'src="{data_uri(src)}"', img, count=1)
        return img
    html = re.sub(r"<picture>.*?</picture>", picture, html, flags=re.S)

    # imagens soltas (diferenciais)
    html = re.sub(r'<img ([^>]*?)src="(assets/images/[^"]+)"',
                  lambda m: f'<img {m.group(1)}src="{data_uri(as_webp(m.group(2)))}"', html)
    # pôsteres e vídeos (o JS troca data-src por src quando o vídeo chega perto)
    html = re.sub(r'poster="(assets/images/[^"]+)"', lambda m: f'poster="{data_uri(m.group(1))}"', html)
    html = re.sub(r'data-src="(assets/video/[^"]+)"', lambda m: f'data-src="{data_uri(m.group(1))}"', html)
    # favicon
    html = re.sub(r'href="(assets/images/favicon\.svg)"', lambda m: f'href="{data_uri(m.group(1))}"', html)

    # CSS com fontes e imagens embutidas
    css = (ROOT / "assets/css/main.css").read_text(encoding="utf-8")
    css = re.sub(r'image-set\([^;]*?\);', lambda m: "none;", css)  # removido; a linha url() anterior fica
    css = re.sub(r'background-image: none;\n', "", css)
    css = re.sub(r'url\("\.\./(fonts|images)/([^"]+)"\)',
                 lambda m: f'url("{data_uri("assets/" + m.group(1) + "/" + as_webp(m.group(2)) if m.group(1) == "images" else "assets/fonts/" + m.group(2))}")', css)
    html = html.replace('<link rel="stylesheet" href="assets/css/main.css">', f"<style>\n{css}\n</style>")

    # scripts embutidos, na mesma ordem
    def script(m: re.Match) -> str:
        js = (ROOT / m.group(1)).read_text(encoding="utf-8")
        js = re.sub(r"</script", r"<\\/script", js, flags=re.I)
        return f"<script>\n{js}\n</script>"
    html = re.sub(r'<script src="(assets/js/[^"]+)" defer></script>', script, html)

    html = html.replace("<head>", "<head>\n<!-- Versão de visualização em arquivo único. Gerada por tools/build-single-file.py; não editar. -->", 1)
    OUT.write_text(html, encoding="utf-8")
    left = re.findall(r'(?:src|href|poster|data-src)="(assets/[^"]+)"', html) + re.findall(r'url\("\.\./[^"]+"\)', html)
    print(f"{OUT.name}: {OUT.stat().st_size / 1e6:.1f} MB; referências externas restantes: {left or 'nenhuma'}")


if __name__ == "__main__":
    build()
