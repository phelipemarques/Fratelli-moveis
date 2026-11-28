#!/usr/bin/env python3
"""Super-resolução 4x das fotos de origem (Real-ESRGAN em ncnn, só CPU).

As fotos reais do site vêm de recortes de tela (~866 px) e o vídeo da
fachada tem 822x489. Este script amplia cada um 4x com o modelo
"high-fidelity-4x" (arquitetura Real-ESRGAN, distribuído pelo projeto
Upscayl) e grava em tools/source/hd/, que o prepare-assets.py usa no lugar
do original. A IA reconstrói bordas e textura; não recupera detalhe que a
foto não tinha. Com as fotos originais da padaria, este passo não é preciso.

Preparar (uma vez):
    python3 -m pip install ncnn numpy pillow
    curl -LO https://raw.githubusercontent.com/upscayl/upscayl/main/resources/models/high-fidelity-4x.param
    curl -LO https://raw.githubusercontent.com/upscayl/upscayl/main/resources/models/high-fidelity-4x.bin

Usar (uma foto, ~2,5 min para 866x866 em 4 núcleos):
    python3 tools/superres.py CAMINHO/high-fidelity-4x entrada.png saida.png

Para o vídeo: extrair os quadros únicos (ffmpeg -vf mpdecimate), ampliar
cada um, remontar a 25 q/s em 1920x1080 e salvar como
tools/source/hd/clip-fachada-hd.mp4.
"""
import sys
import time

import ncnn
import numpy as np
from PIL import Image

model, src, dst = sys.argv[1], sys.argv[2], sys.argv[3]
TILE = int(sys.argv[sys.argv.index('--tile') + 1]) if '--tile' in sys.argv else 192
PAD = int(sys.argv[sys.argv.index('--pad') + 1]) if '--pad' in sys.argv else 12
S = 4

net = ncnn.Net()
net.opt.use_vulkan_compute = False
net.opt.num_threads = 4
net.load_param(f'{model}.param')
net.load_model(f'{model}.bin')

img = np.asarray(Image.open(src).convert('RGB'), dtype=np.float32) / 255.0
H, W, _ = img.shape
out = np.zeros((H * S, W * S, 3), dtype=np.float32)
t0 = time.time()
for y in range(0, H, TILE):
    for x in range(0, W, TILE):
        # bloco com margem, para não aparecer emenda entre blocos
        y0, x0 = max(y - PAD, 0), max(x - PAD, 0)
        y1, x1 = min(y + TILE + PAD, H), min(x + TILE + PAD, W)
        tile = np.ascontiguousarray(img[y0:y1, x0:x1].transpose(2, 0, 1))
        ex = net.create_extractor()
        ex.input('data', ncnn.Mat(tile))
        _, o = ex.extract('output')
        o = np.array(o).transpose(1, 2, 0)
        # recorta a margem
        oy, ox = (y - y0) * S, (x - x0) * S
        th, tw = min(TILE, H - y) * S, min(TILE, W - x) * S
        out[y * S:y * S + th, x * S:x * S + tw] = o[oy:oy + th, ox:ox + tw]
out = (np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)
Image.fromarray(out).save(dst)
print(f'{src} {W}x{H} -> {W*S}x{H*S} em {time.time()-t0:.0f}s')
