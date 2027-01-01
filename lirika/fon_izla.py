"""Fon nomzodlari: Pixabay'dan har mavzu bo'yicha kadrlar varag'i (ko'z bilan tanlash uchun). python lirika/fon_izla.py <chiqish papkasi>
Tanlangani lirika/fonlar.json ga yoziladi. Kalit: PIXABAY_API_KEY."""
import io
import json
import os
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import requests
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import lirika_yasa as L


def mavzu(soz):
    r = requests.get("https://pixabay.com/api/videos/", timeout=30, params={"key": os.environ["PIXABAY_API_KEY"], "q": soz, "per_page": 60, "safesearch": "true", "order": "popular", "video_type": "film"})
    r.raise_for_status()
    q = []
    for h in r.json().get("hits", []):
        f = L.pixabay_fayl(h)
        if not f or h.get("duration", 0) < 9:
            continue
        try:
            im = L.tik(Image.open(io.BytesIO(requests.get(f["thumbnail"], timeout=20).content)).convert("RGB"))
        except Exception:  # noqa: BLE001
            continue
        q.append((L.yozuvga_mos(im), h["id"], h["duration"], f["width"], f["height"], im.resize((180, 320))))
    return soz, sorted(q, key=lambda x: x[0])[:9]


if __name__ == "__main__":
    chiq = Path(sys.argv[1])
    chiq.mkdir(parents=True, exist_ok=True)
    print("kalit:", bool(os.environ.get("PIXABAY_API_KEY")))
    with ThreadPoolExecutor(3) as e:
        hammasi = list(e.map(mavzu, sys.argv[2:] or L.FON))
    for k in range(0, len(hammasi), 6):
        W = Image.new("RGB", (9 * 184, 6 * 340), "white")
        d = ImageDraw.Draw(W)
        for j, (soz, q) in enumerate(hammasi[k:k + 6]):
            for i, (b, n, dav, w, h, im) in enumerate(q):
                W.paste(im, (i * 184, j * 340 + 18))
                d.text((i * 184 + 2, j * 340 + 3), f"{n} {dav}s {h}p " + (soz[:12] if i == 0 else ""), fill="black")
        W.save(chiq / f"s0-varaq{k // 6}.jpg", quality=82)
    (chiq / "s0-royxat.json").write_text(json.dumps([[s, [x[1:5] for x in q]] for s, q in hammasi]))
