#!/usr/bin/env python3
"""
Extrai, da gravação de tela do Instagram @armazem.valeverde enviada pelo
cliente, os recortes de foto e os trechos de vídeo que o site usa.

Uso:
    python3 tools/extract-from-recording.py CAMINHO/DA/GRAVACAO.mp4

A gravação tem 1920x1080. Os posts aparecem no modal do Instagram, na área
x 296..1162, y 142..1007 (866 px). Cada recorte abaixo foi medido nessa área.
Os arquivos vão para tools/source/ e são o ponto de partida de
tools/prepare-assets.py. A gravação em si não fica no repositório (26 MB).

São recortes de tela, não os originais: a resolução máxima é a do modal
(cerca de 866 px). Os originais em alta resolução estão em PENDENCIAS.md.
"""
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageFilter, ImageStat

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "source"

# nome: (primeiro quadro, último quadro) a 4 quadros/s, caixa em coordenadas
# absolutas da tela. O script escolhe o quadro mais nítido do intervalo.
STILLS = {
    # pão francês do post "Pão quentinho todos os dias" — só o miolo do círculo
    "pao": ((44, 50), (806, 652, 1162, 1007)),
    # tortinha de pistache com frutas vermelhas — post de foto limpa
    "tortinha": ((57, 60), (296, 142, 1162, 1007)),
    # pão de mel cortado
    "pao-de-mel": ((76, 78), (296, 142, 1162, 1007)),
    # mil-folhas de brigadeiro com frutas vermelhas
    "mil-folhas": ((79, 82), (296, 142, 1162, 1007)),
    # Morangoff: só a fatia, à direita da faixa verde do post
    "morangoff": ((38, 40), (680, 540, 1044, 1000)),
    # fachada (quadro sem o cursor do mouse)
    "fachada": ((73, 75), (296, 330, 1118, 819)),
    # mercearia: acima da tarja de horário e à esquerda do selo do post
    "mercearia": ((22, 24), (296, 402, 976, 742)),
    # frios pendurados
    "frios": ((27, 28), (296, 330, 976, 742)),
}

# nome: (início s, duração s, caixa w:h:x:y)
CLIPS = {
    "cafe": (15.15, 2.5, "582:323:430:592"),
    "fachada": (17.85, 0.9, "822:489:296:330"),
}


def main(video: str) -> None:
    SRC.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(
            ["ffmpeg", "-v", "error", "-i", video, "-vf", "fps=4", "-q:v", "1",
             f"{tmp}/f_%03d.png"],
            check=True,
        )
        for name, ((a, b), box) in STILLS.items():
            best = None
            for i in range(a, b + 1):
                im = Image.open(f"{tmp}/f_{i:03d}.png").convert("RGB").crop(box)
                edges = im.convert("L").filter(ImageFilter.FIND_EDGES)
                score = ImageStat.Stat(edges).var[0]
                if best is None or score > best[0]:
                    best = (score, im)
            best[1].save(SRC / f"{name}.png")
            print("foto", name, best[1].size)

    for name, (start, dur, crop) in CLIPS.items():
        out = SRC / f"clip-{name}.mp4"
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-ss", str(start), "-t", str(dur),
             "-i", video, "-vf", f"crop={crop}", "-an",
             "-c:v", "libx264", "-crf", "12", "-preset", "slow", str(out)],
            check=True,
        )
        print("clipe", out.name)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
