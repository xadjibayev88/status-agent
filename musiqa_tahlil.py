#!/usr/bin/env python3
"""Qo'shiqlarning zarbi (beat) va kuchini oldindan hisoblaydi → musiqa.json.

  python musiqa_tahlil.py            -> faqat yangi qo'shiqlar
  python musiqa_tahlil.py --hammasi  -> boshidan

Kino sahnalari so'zlarni shu zarblarga moslab chiqaradi. librosa (GitHub ★8k) faqat shu yerda kerak:
kundalik ishga tushishda musiqa.json tayyor turadi.
"""
import json
import sys
import warnings
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

BASE = Path(__file__).resolve().parent
OUT = BASE / "musiqa.json"
HZ = 10  # kuch (energiya) egri chizig'i: sekundiga 10 nuqta


def tahlil(p):
    warnings.filterwarnings("ignore")
    import librosa
    import numpy as np
    y, sr = librosa.load(str(p), sr=22050, mono=True)
    dur = len(y) / sr
    on = librosa.onset.onset_strength(y=y, sr=sr, hop_length=512)
    tempo, fr = librosa.beat.beat_track(onset_envelope=on, sr=sr, hop_length=512, trim=False)
    beats = librosa.frames_to_time(fr, sr=sr, hop_length=512)
    kuch = on[np.clip(fr, 0, len(on) - 1)] if len(fr) else np.array([])
    faza = max(range(4), key=lambda k: float(kuch[k::4].mean()) if len(kuch[k::4]) else 0) if len(kuch) >= 8 else 0
    n = max(1, int(dur * HZ))
    rms = np.array([float(np.sqrt(np.mean(b ** 2))) if len(b) else 0.0 for b in np.array_split(y, n)])
    rms = rms / (np.percentile(rms, 98) + 1e-9)
    return p.name, {"uzunlik": round(dur, 2), "bpm": round(float(np.atleast_1d(tempo)[0]), 1),
                    "zarb": [round(float(b), 3) for b in beats], "takt": int(faza),
                    "kuch": [round(min(1.0, float(v)), 2) for v in rms]}


def main():
    eski = {} if "--hammasi" in sys.argv or not OUT.exists() else json.loads(OUT.read_text(encoding="utf-8"))
    fayl = [p for p in sorted(BASE.glob("*.mp3")) + sorted((BASE / "musiqalar").glob("*.mp3")) if p.name not in eski]
    with ProcessPoolExecutor(max_workers=4) as ex:
        for nom, d in ex.map(tahlil, fayl):
            eski[nom] = d
    OUT.write_text(json.dumps(dict(sorted(eski.items())), ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{len(fayl)} ta yangi qo'shiq, jami {len(eski)}")


if __name__ == "__main__":
    main()
