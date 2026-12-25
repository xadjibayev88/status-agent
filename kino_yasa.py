"""«Kino» — @h6yotiy videolarining asosiy usuli (egasi 2026-12-25: qo'shiqlar tayyor, videolar boshqacha usulda).

Har video bitta jonli 3D dunyo: suvdagi chiroqlar, yomg'irli deraza, yorug'lik zarralari, qog'oz Samarqand yoki
qumga yozuv. So'zlar qo'shiqning zarbiga tushadi (musiqa.json). Chizish: kino/render.mjs (Three.js, brauzerda).

  from kino_yasa import yasa;  video, muqova_soniya = yasa({"text": ..., "author": ...}, cfg)

Muhit: KINO_OLAM="nur:oltin" (majburiy ko'rinish), KINO_SONIYA=3 (faqat qisqa sinov uchun).
"""
import json
import os
import random
import subprocess
from datetime import datetime
from pathlib import Path

BASE = Path(__file__).resolve().parent
OLAMLAR = {
    "suv": ["tong", "shafaq", "oydin", "qutb"],
    "nur": ["oltin", "moviy", "olov", "binafsha", "yashil"],
    "qogoz": ["samarqand", "anor", "bahor", "chinor"],
    "deraza": ["kecha", "neon", "ormon", "qor"],
    "qum": ["oltin", "oqshom", "kunduz"],
}
ENG_UZUN = 34.0        # bundan uzun qo'shiqdan eng kuchli bo'lagi olinadi
RENDER_MUDDATI = 28 * 60


def run_raqami():
    n = os.environ.get("GITHUB_RUN_NUMBER", "")
    return int(n) if n.isdigit() else random.randrange(10 ** 6)


def korinish(run):
    """Ketma-ket ikki video hech qachon bir xil dunyoda bo'lmaydi; ranglar ham navbat bilan almashadi."""
    majbur = os.environ.get("KINO_OLAM", "")
    if majbur:
        olam, _, rang = majbur.partition(":")
        if olam not in OLAMLAR or (rang and rang not in OLAMLAR[olam]):
            raise ValueError(f"KINO_OLAM={majbur!r} noma'lum")
        return olam, rang or OLAMLAR[olam][0]
    nomlar = list(OLAMLAR)
    olam = nomlar[run % len(nomlar)]
    ranglar = OLAMLAR[olam]
    return olam, ranglar[run // len(nomlar) % len(ranglar)]


def kerakli_soniya(matn):
    """Matn chiqib bo'lib, bemalol o'qilishi uchun eng kam davomiylik."""
    return min(9.0, max(4.0, len(matn) / 14 + 2.2)) + 0.3 * len(matn.split()) + 1.0


def qoshiq_tanla(run, matn, tahlil, papkalar=None):
    """Hamma qo'shiq navbat bilan chiqadi; matnni o'qib ulgurilmaydigan qisqa qo'shiq o'tkazib yuboriladi."""
    papkalar = papkalar or [BASE, BASE / "musiqalar"]
    fayl = {p.name: p for d in papkalar for p in sorted(d.glob("*.mp3"))}
    nomlar = sorted(n for n in fayl if n in tahlil)
    if not nomlar:
        raise RuntimeError("musiqa.json da birorta qo'shiq yo'q (python musiqa_tahlil.py)")
    random.Random(74).shuffle(nomlar)
    kerak = kerakli_soniya(matn)
    navbat = [nomlar[(run + i) % len(nomlar)] for i in range(len(nomlar))]
    mos = next((n for n in navbat if tahlil[n]["uzunlik"] >= kerak), None)
    return fayl[mos or max(navbat, key=lambda n: tahlil[n]["uzunlik"])]


def bolak(m, eng_uzun=ENG_UZUN):
    """Qisqa qo'shiq — butunicha. Uzunidan taktdan taktgacha eng kuchli bo'lak. Qaytadi: (boshi, davomiylik, butunmi)."""
    jami = m["uzunlik"]
    if jami <= eng_uzun:
        return 0.0, round(jami, 2), True
    takt = m["zarb"][m.get("takt", 0)::4]
    juft = [(a, b) for i, a in enumerate(takt) for b in takt[i + 1:] if 22.0 <= b - a <= eng_uzun]
    if not juft:
        return 0.0, eng_uzun, False
    kuch = m["kuch"]

    def ball(j):
        q = kuch[int(j[0] * 10):int(j[1] * 10)]
        return sum(q) / max(1, len(q)) + 0.004 * (j[1] - j[0])
    a, b = max(juft, key=ball)
    return round(a, 3), round(b - a, 2), False


def topshiriq(q, cfg, run, tahlil):
    """Render uchun ish.json mazmuni va qo'shiq bo'lagi."""
    matn = " ".join(q["text"].split())
    qoshiq = qoshiq_tanla(run, matn, tahlil)
    m = tahlil[qoshiq.name]
    boshi, dav, butun = bolak(m)
    olam, rang = korinish(run)
    ish = {"olam": olam, "rang": rang, "matn": matn, "muallif": q.get("author") or "", "kanal": cfg.get("kanal_nomi", ""),
           "uzunlik": dav, "urug": run % 9973 + 1, "fps": 30,
           "zarb": [round(z - boshi, 3) for z in m["zarb"] if boshi <= z < boshi + dav],
           "kuch": m["kuch"][int(boshi * 10):int((boshi + dav) * 10) + 1]}
    return ish, qoshiq, boshi, butun


def _ffmpeg():
    from imageio_ffmpeg import get_ffmpeg_exe
    return get_ffmpeg_exe()


def yasa(q, cfg, run=None, log=print):
    """Qaytaradi: (video yo'li, muqova uchun soniya)."""
    run = run_raqami() if run is None else run
    tahlil = json.loads((BASE / "musiqa.json").read_text(encoding="utf-8"))
    ish, qoshiq, boshi, butun = topshiriq(q, cfg, run, tahlil)
    dav, ff = ish["uzunlik"], _ffmpeg()
    log(f"Kino: {ish['olam']} / {ish['rang']} · qo'shiq {qoshiq.name} ({dav:.1f} s{', butun' if butun else f', {boshi:.0f}-soniyadan'})")
    papka = BASE / "chiqish"
    papka.mkdir(exist_ok=True)
    nom = f"status_{datetime.now():%Y%m%d_%H%M%S}"
    fayl, xom, out = papka / f"_{nom}.json", papka / f"_{nom}_xom.mp4", papka / f"{nom}.mp4"
    fayl.write_text(json.dumps(ish, ensure_ascii=False), encoding="utf-8")
    cmd = ["node", str(BASE / "kino" / "render.mjs"), str(fayl), str(xom)]
    sinov = os.environ.get("KINO_SONIYA", "")
    if sinov:
        dav = min(dav, float(sinov))
        cmd += ["--gacha", str(dav)]
    reja_fayli = Path(str(xom) + ".json")
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=RENDER_MUDDATI, env={**os.environ, "FFMPEG": ff})
        if r.returncode or not xom.exists():
            raise RuntimeError("kino render: " + " | ".join((r.stderr or r.stdout).strip().splitlines()[-4:]))
        log(r.stdout.strip().splitlines()[-1])
        reja = json.loads(reja_fayli.read_text(encoding="utf-8")) if reja_fayli.exists() else {}
        sonish = 0.5 if butun else 1.6
        af = f"afade=t=in:d=0.06,loudnorm=I=-14:TP=-1.5:LRA=11,afade=t=out:st={max(0.0, dav - sonish):.2f}:d={sonish}"
        r = subprocess.run([ff, "-y", "-v", "error", "-i", str(xom), "-ss", f"{boshi:.3f}", "-t", f"{dav:.3f}", "-i", str(qoshiq),
                            "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-maxrate", "9M", "-bufsize", "18M",
                            "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                            "-af", af, "-ar", "48000", "-ac", "2", "-c:a", "aac", "-b:a", "192k", "-t", f"{dav:.3f}",
                            "-movflags", "+faststart", str(out)], capture_output=True, text=True, timeout=600)
        if r.returncode:
            raise RuntimeError("kino ovoz: " + r.stderr.strip()[-300:])
    finally:
        for p in (fayl, xom, reja_fayli):  # vaqtincha fayllar
            p.unlink(missing_ok=True)
    muqova = min(reja.get("muallif", dav * 0.6) + 1.0, dav - 1.4)   # matn to'liq ko'ringan kadr
    log(f"Video tayyor: {out.name} ({dav:.1f} soniya, {out.stat().st_size / 1e6:.1f} MB)")
    return out, round(max(0.5, muqova), 2)
