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

Fotos novas (originais da padaria ou imagens geradas) entram pelos "espaços"
(SLOTS, abaixo): basta salvar o arquivo em tools/source/ com o nome da lista.

Versões ampliadas por super-resolução ficam em tools/source/hd/<nome>.jpg e
têm preferência sobre o original do mesmo nome (ver README, "Imagens HD").
O vídeo da fachada usa tools/source/hd/clip-fachada-hd.mp4 quando existe.
"""
import subprocess
from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "tools" / "source"
IMG = ROOT / "assets" / "images"
VID = ROOT / "assets" / "video"
HD = SRC / "hd"


def source(fname: str) -> Path:
    """O arquivo a usar: a versão HD (super-resolução), se existir."""
    hd = HD / (Path(fname).stem + ".jpg")
    return hd if hd.exists() else SRC / fname

# nome: larguras. "up" = o recorte é pequeno e ganha uma ampliação de 2x
# com nitidez leve. Isso só existe porque não há original; com a foto em
# alta, apague o "up".
PHOTOS = {
    "tortinha": {"widths": [866, 1600]},
    "pao-de-mel": {"widths": [560, 866, 1600]},
    "fachada": {"widths": [520, 822, 1600]},
}


# ---------------------------------------------------------------- espaços
# Cada espaço (slot) do site tem proporção e larguras fixas e uma lista de
# fontes em ordem de preferência. Vale a primeira que existir em
# tools/source/. Assim, ao colocar ali a foto nova (original da padaria ou
# imagem gerada), o site inteiro troca sem mexer no HTML.
#
# fonte: (arquivo, caixa de recorte em frações (x0, y0, x1, y1) ou None,
#         ponto de foco (fx, fy) dentro da caixa)
# Saída: assets/images/s-<espaço>-sm e -lg (.avif, .webp, .jpg)
SLOTS = {
    # ref-*.jpg: fotos de referência enviadas pelo cliente e autorizadas por
    # ele como provisórias (27/11/2026). Ilustrativas, não são da loja.
    # hero: protagonista em arco
    "hero": {"ratio": 4 / 5, "widths": (560, 1200), "sources": [
        ("ia-pao-cesta.jpg", None, (0.5, 0.5)),
        ("ref-cesta-paes.jpg", None, (0.4, 0.5)),
        ("pao.png", None, (0.5, 0.5)),
    ]},
    # o círculo do hero: detalhe da mesma foto (crosta, pestana)
    "hero-detalhe": {"ratio": 1, "widths": (320, 520), "sources": [
        ("ia-pao-cesta.jpg", (0.0, 0.6, 0.55, 1.0), (0.4, 0.55)),
        ("ref-cesta-paes.jpg", (0.31, 0.33, 0.6, 0.6), (0.5, 0.5)),
        ("pao.png", (0.04, 0.33, 0.68, 0.96), (0.5, 0.5)),
    ]},
    # cena "Quentinho": crosta dourada em close, abre até a tela cheia
    "fornada": {"ratio": 3 / 2, "widths": (960, 1920), "sources": [
        ("ia-pao-partido.jpg", None, (0.5, 0.5)),
        ("ref-cesta-paes.jpg", (0.05, 0.18, 0.84, 0.66), (0.5, 0.5)),
        ("pao.png", None, (0.5, 0.45)),
    ]},
    # camadas da seção Detalhes
    "detalhes": {"ratio": 1, "widths": (700, 1200), "sources": [
        ("ia-mil-folhas.jpg", None, (0.5, 0.5)),
        ("mil-folhas.png", None, (0.5, 0.5)),
    ]},
    # cartão Pães e diferencial Frescor
    "paes": {"ratio": 4 / 5, "widths": (480, 900), "sources": [
        ("ia-paes.jpg", None, (0.5, 0.5)),
        ("ref-cesta-paes.jpg", (0.0, 0.12, 0.84, 0.86), (0.5, 0.5)),
        ("pao.png", None, (0.3, 0.6)),
    ]},
    # cartão Bolos e doces: fatias da vitrine
    "bolos": {"ratio": 4 / 5, "widths": (480, 900), "sources": [
        ("ref-vitrine.jpg", (0.14, 0.32, 0.7, 0.8), (0.5, 0.5)),
        ("morangoff.png", None, (0.5, 0.5)),
    ], "enhance": {"warm": 1.04, "contrast": 1.03}},
    # diferencial Variedade: uma foto só, com vários produtos (a vitrine inteira)
    "variedade": {"ratio": 4 / 5.3, "widths": (440, 900), "sources": [
        ("ref-vitrine.jpg", (0.0, 0.02, 1.0, 1.0), (0.5, 0.52)),
    ], "enhance": {"warm": 1.04, "contrast": 1.03}},
    # diferencial Aconchego: o café com o croissant, mais aberto que o cartão
    "aconchego": {"ratio": 4 / 5.3, "widths": (440, 900), "sources": [
        ("ia-cafe.jpg", None, (0.5, 0.5)),
        ("ref-cafe.jpg", (0.0, 0.0, 0.72, 1.0), (0.42, 0.5)),
    ], "enhance": {"brightness": 1.06}},
    # cartão Salgados e esfihas
    "esfihas": {"ratio": 4 / 5, "widths": (480, 900), "sources": [
        ("ia-esfihas.jpg", None, (0.5, 0.5)),
        ("ref-esfihas.jpg", None, (0.42, 0.5)),
    ]},
    # "Cada pedaço conta": primeiro close em tela cheia
    "pedaco-esfiha": {"ratio": 3 / 2, "widths": (1200, 1920), "sources": [
        ("ref-esfihas.jpg", None, (0.5, 0.5)),
    ]},
    # cartão Café e bebidas
    "cafe": {"ratio": 4 / 5, "widths": (480, 900), "sources": [
        ("ia-cafe.jpg", None, (0.5, 0.5)),
        ("ref-cafe.jpg", (0.4, 0.12, 0.82, 0.96), (0.5, 0.5)),
    ], "enhance": {"brightness": 1.07, "contrast": 1.02}},
    # cartão Tortas: os dois morangos inteiros, textura do pistache
    "tortas": {"ratio": 4 / 5, "widths": (480, 900), "sources": [
        ("tortinha.png", None, (0.56, 0.5)),
    ]},
    # diferencial Frescor: enquadramento próprio da cesta (pães da direita,
    # pano e trama), diferente do hero
    "frescor": {"ratio": 4 / 5.3, "widths": (440, 900), "sources": [
        ("ref-cesta-paes.jpg", (0.44, 0.18, 0.92, 0.86), (0.5, 0.5)),
        ("pao.png", None, (0.5, 0.5)),
    ]},
    # cartão Armazém e diferencial Perto de você: prateleiras reais
    "armazem": {"ratio": 4 / 5, "widths": (440, 800), "sources": [
        ("mercearia.png", (0.58, 0.0, 1.0, 1.0), (0.5, 0.5)),
    ], "enhance": {"contrast": 1.1, "color": 1.06, "brightness": 1.04, "sharpness": 1.3}},
}


def crop_to(im: Image.Image, box, focus, ratio: float) -> Image.Image:
    W, H = im.size
    if box:
        im = im.crop((round(box[0] * W), round(box[1] * H), round(box[2] * W), round(box[3] * H)))
        W, H = im.size
    if W / H > ratio:
        w, h = round(H * ratio), H
    else:
        w, h = W, round(W / ratio)
    x = min(max(round(focus[0] * W - w / 2), 0), W - w)
    y = min(max(round(focus[1] * H - h / 2), 0), H - h)
    return im.crop((x, y, x + w, y + h))


def slots() -> None:
    for name, cfg in SLOTS.items():
        found = next((s for s in cfg["sources"] if (SRC / s[0]).exists()), None)
        if not found:
            print(f"s-{name}: sem fonte em tools/source/ — espaço sem foto")
            continue
        fname, box, focus = found
        im = crop_to(Image.open(source(fname)).convert("RGB"), box, focus, cfg["ratio"])
        for key, cls in (("brightness", ImageEnhance.Brightness), ("contrast", ImageEnhance.Contrast),
                         ("color", ImageEnhance.Color), ("sharpness", ImageEnhance.Sharpness)):
            amount = cfg.get("enhance", {}).get(key)
            if amount:
                im = cls(im).enhance(amount)
        warm = cfg.get("enhance", {}).get("warm")
        if warm:
            r, g, b = im.split()
            r = r.point(lambda v: min(255, round(v * warm)))
            b = b.point(lambda v: round(v * (2 - warm)))
            im = Image.merge("RGB", (r, g, b))
        sm, lg = cfg["widths"]
        # só recorte muito pequeno (< 500 px) ganha ampliação, no máximo 2x,
        # com nitidez leve; o resto nunca passa do tamanho de origem
        lg = min(lg, im.width * (2 if im.width < 500 else 1))
        sm = min(sm, lg)
        if im.width < lg:
            im = im.resize((lg, round(lg / cfg["ratio"])), Image.LANCZOS)
            im = im.filter(ImageFilter.UnsharpMask(radius=1.4, percent=55, threshold=2))
        for tag, w in (("sm", sm), ("lg", lg)):
            out = im.resize((w, round(w / cfg["ratio"])), Image.LANCZOS) if w != im.width else im
            save_all(out, f"s-{name}-{tag}", jpg=(tag == "lg"))
        print(f"s-{name}: {fname} -> {sm}/{lg}px")


def save_all(im: Image.Image, stem: str, jpg: bool) -> None:
    im.save(IMG / f"{stem}.avif", quality=58, speed=4)
    im.save(IMG / f"{stem}.webp", quality=80, method=6)
    if jpg:
        im.save(IMG / f"{stem}.jpg", quality=82, optimize=True, progressive=True)


def photos() -> None:
    IMG.mkdir(parents=True, exist_ok=True)
    for name, cfg in PHOTOS.items():
        path = source(f"{name}.png")
        src = Image.open(path).convert("RGB")
        if "up" in cfg and path.parent != HD:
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
    src = Image.open(source("mil-folhas.png")).convert("RGB")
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

    # Fachada: o travelling vai e volta, em câmera lenta de 2,5x. A versão HD
    # (quadros ampliados por super-resolução) sai em 1920x1080.
    hd = HD / "clip-fachada-hd.mp4"
    if hd.exists():
        ff("-i", str(hd), "-filter_complex",
           # minterpolate cria os quadros intermediários da câmera lenta
           # (o original tem ~25 quadros por segundo de conteúdo)
           "[0]setpts=2.5*PTS,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,"
           "split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1[v]",
           "-map", "[v]", "-an", "-c:v", "libx264", "-crf", "23", "-preset", "slow",
           "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(VID / "fachada.mp4"))
    else:
        ff("-i", str(SRC / "clip-fachada.mp4"), "-filter_complex",
           "[0]setpts=2.5*PTS,fps=30,scale=820:-2,split[a][b];[b]reverse[r];"
           "[a][r]concat=n=2:v=1[v]",
           "-map", "[v]", *enc, str(VID / "fachada.mp4"))

    # Pôster: o primeiro quadro, que aparece antes do vídeo carregar e fica
    # no lugar dele com movimento reduzido.
    for name in ("fachada",):
        tmp = IMG / f"{name}-poster.png"
        ff("-i", str(VID / f"{name}.mp4"), "-frames:v", "1", str(tmp))
        im = Image.open(tmp).convert("RGB")
        im.save(IMG / f"{name}-poster.webp", quality=80, method=6)
        im.save(IMG / f"{name}-poster.jpg", quality=82, optimize=True)
        tmp.unlink()
        print(f"{name}.mp4 + pôster {im.size}")


if __name__ == "__main__":
    photos()
    slots()
    og_cover()
    videos()
