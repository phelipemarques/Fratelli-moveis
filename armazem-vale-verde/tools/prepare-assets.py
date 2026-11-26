#!/usr/bin/env python3
"""
Gera as imagens e os vídeos que o site usa, a partir de tools/source/.

Uso:
    python3 -m pip install pillow   (Pillow 11+ com AVIF)
    python3 tools/prepare-assets.py

Saída em assets/images/ (AVIF + WebP + JPG de reserva) e assets/video/ (MP4).
Para trocar uma foto: substitua o arquivo em tools/source/ pelo original em
alta resolução, com o mesmo nome, e rode o script de novo. As larguras de
saída nunca passam da largura do original, exceto onde está anotado.
"""
import subprocess
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "tools" / "source"
IMG = ROOT / "assets" / "images"
VID = ROOT / "assets" / "video"

# nome: larguras. "up" = o recorte é pequeno e ganha uma ampliação de 2x
# com nitidez leve. Isso só existe porque não há original; com a foto em
# alta, apague o "up".
PHOTOS = {
    "pao": {"widths": [420, 712], "up": 2.0},
    "tortinha": {"widths": [560, 866]},
    "pao-de-mel": {"widths": [560, 866]},
    "mil-folhas": {"widths": [560, 866]},
    "morangoff": {"widths": [364, 600], "up": 1.65},
    "fachada": {"widths": [520, 822]},
    "mercearia": {"widths": [420, 680]},
    "frios": {"widths": [420, 680]},
}


def save_all(im: Image.Image, stem: str, jpg: bool) -> None:
    im.save(IMG / f"{stem}.avif", quality=58, speed=4)
    im.save(IMG / f"{stem}.webp", quality=80, method=6)
    if jpg:
        im.save(IMG / f"{stem}.jpg", quality=82, optimize=True, progressive=True)


def photos() -> None:
    IMG.mkdir(parents=True, exist_ok=True)
    for name, cfg in PHOTOS.items():
        src = Image.open(SRC / f"{name}.png").convert("RGB")
        if "up" in cfg:
            w, h = src.size
            f = cfg["up"]
            src = src.resize((round(w * f), round(h * f)), Image.LANCZOS)
            src = src.filter(ImageFilter.UnsharpMask(radius=1.4, percent=55, threshold=2))
        widths = cfg["widths"]
        for i, w in enumerate(widths):
            w = min(w, src.width)
            h = round(src.height * w / src.width)
            im = src.resize((w, h), Image.LANCZOS) if w != src.width else src
            # o JPG só na maior largura: é a reserva para navegador antigo
            save_all(im, f"{name}-{w}", jpg=(i == len(widths) - 1))
            print(f"{name}-{w}  {w}x{h}")


def og_cover() -> None:
    """1200x630 para o compartilhamento no WhatsApp: o mil-folhas, recortado."""
    src = Image.open(SRC / "mil-folhas.png").convert("RGB")
    w = src.width
    h = round(w * 630 / 1200)
    top = round((src.height - h) * 0.45)
    im = src.crop((0, top, w, top + h)).resize((1200, 630), Image.LANCZOS)
    im.save(IMG / "og-cover.jpg", quality=84, optimize=True, progressive=True)
    print("og-cover 1200x630")


def ff(*args: str) -> None:
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)


def videos() -> None:
    VID.mkdir(parents=True, exist_ok=True)
    enc = ["-an", "-c:v", "libx264", "-crf", "25", "-preset", "slow",
           "-pix_fmt", "yuv420p", "-movflags", "+faststart"]

    # Café: câmera lenta de 1,5x e laço sem emenda — o último 0,6 s se funde
    # no começo, então o fim do arquivo é igual ao primeiro quadro.
    slow, d = 1.5, 0.6
    length = 2.5 * slow
    ff("-i", str(SRC / "clip-cafe.mp4"), "-filter_complex",
       f"[0]setpts={slow}*PTS,fps=30,scale=576:-2,split[a][b];"
       f"[a]trim={d}:{length},setpts=PTS-STARTPTS[main];"
       f"[b]trim=0:{d},setpts=PTS-STARTPTS[head];"
       f"[main][head]xfade=transition=fade:duration={d}:offset={length - 2 * d}[v]",
       "-map", "[v]", *enc, str(VID / "cafe.mp4"))

    # Fachada: o travelling vai e volta, em câmera lenta de 2,5x.
    ff("-i", str(SRC / "clip-fachada.mp4"), "-filter_complex",
       "[0]setpts=2.5*PTS,fps=30,scale=820:-2,split[a][b];[b]reverse[r];"
       "[a][r]concat=n=2:v=1[v]",
       "-map", "[v]", *enc, str(VID / "fachada.mp4"))

    # Pôsteres: o primeiro quadro, que aparece antes do vídeo carregar e
    # fica no lugar dele com movimento reduzido.
    for name in ("cafe", "fachada"):
        tmp = IMG / f"{name}-poster.png"
        ff("-i", str(VID / f"{name}.mp4"), "-frames:v", "1", str(tmp))
        im = Image.open(tmp).convert("RGB")
        im.save(IMG / f"{name}-poster.webp", quality=80, method=6)
        im.save(IMG / f"{name}-poster.jpg", quality=82, optimize=True)
        tmp.unlink()
        print(f"{name}.mp4 + pôster {im.size}")


if __name__ == "__main__":
    photos()
    og_cover()
    videos()
