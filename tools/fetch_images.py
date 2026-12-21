"""Descarga las ilustraciones originales del juego y las optimiza en WebP.

Se usa una sola vez desde GitHub Actions para incorporar las imagenes al
repositorio. Tambien se puede ejecutar en local:  python3 tools/fetch_images.py
"""
import io
import os
import urllib.request

from PIL import Image

BASE = 'https://www.codebuff.com/api/v1/generate-image/'

# nombre -> (id de la imagen generada, ancho final, calidad WebP)
ITEMS = {
    'cover': ('3ea86d74-b988-49b6-9b47-4fe79c8ee842', 1024, 55),
    'bg-salon': ('0d8a0e48-b7de-4e05-8790-3b12cdb841c7', 960, 48),
    'bg-cocina': ('2593c4d6-60ab-4737-8bc5-e51a7f043f2a', 960, 48),
    'bg-parque': ('4cee4f49-3af9-4387-9e33-d784c991aa4a', 960, 48),
    'bg-escenario': ('3b8a36b5-2e0e-485c-9a05-deba2ea9a209', 960, 48),
    'bg-atardecer': ('fbe910da-4122-4cb9-8d4e-443efc546f6d', 960, 48),
    'chuleta-feliz': ('2c0a70e8-657c-4c26-bcfb-7e1bd2ea4b1f', 340, 62),
    'chuleta-valiente': ('fdb9b4a0-7e5d-475d-9ff6-b44660eb22f9', 340, 62),
    'chuleta-astuta': ('3380830f-0a4d-4f1c-bef6-afd97918a097', 340, 62),
    'chuleta-sorprendida': ('288d49c6-a98e-47b6-a4f6-d20d9d5b7fea', 340, 62),
    'chuleta-tierna': ('4db98d18-b9ab-4d15-8ead-c9c24ff4bd1a', 340, 62),
    'croqueta': ('b0751cd7-d0c3-4201-bf03-fc5487cf76b2', 340, 62),
    'bigotes': ('ea8f1589-70d2-434f-848b-f01fd5cec82e', 340, 62),
}

OUT = 'assets/images'


def main():
    os.makedirs(OUT, exist_ok=True)
    total = 0
    for name, (uid, width, quality) in ITEMS.items():
        req = urllib.request.Request(BASE + uid + '.jpg', headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=90) as resp:
            data = resp.read()
        im = Image.open(io.BytesIO(data)).convert('RGB')
        if im.width != width:
            im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
        dest = os.path.join(OUT, name + '.webp')
        im.save(dest, 'WEBP', quality=quality, method=6)
        size = os.path.getsize(dest)
        total += size
        print(f'{name}.webp {im.width}x{im.height} {size // 1024} KB', flush=True)
    print(f'Total: {total // 1024} KB')


if __name__ == '__main__':
    main()
