"""«Lirika» — qo'shiq qatori + o'zbekcha tarjimasi (egasi 2027-01-02: «ularni usulidan ol, musiqalarimga xatosiz chiroyli shriftda captions»).

Format: bitta uzluksiz qorong'i kadr (kesishsiz, bir rangga bo'yalgan), yozuv tepadan ~31% da, kichik va ingichka; asl qator ustida,
tarjimasi tagida; qo'shiq darrov boshlanadi, 10–32 soniya. Ekranda chaqiriq yo'q, faqat xira kanal nomi.
Matn faqat tekshirilgan lirika/musicN.json dan olinadi (lirika/README.md). Fon — Pexels (bepul litsenziya), birovning videosi olinmaydi.

  python lirika_yasa.py --usul            -> shu ishga tushishda qaysi usul: lirika | kino
  python lirika_yasa.py --fon fon.mp4 --qoshiq music9   -> mahalliy sinov (chiqish/)
"""
import argparse
import json
import os
import random
import subprocess
from datetime import datetime
from pathlib import Path

BASE = Path(__file__).resolve().parent
W, H, FPS = 1080, 1920, 30
ENG_KAM, ENG_KOP = 9.0, 32.0
KINO_HAR = 5          # har 5-video — hikmatli so'z («Kino»), qolgani — qo'shiq
RANGLAR = {  # (soya, yorug'): kadr shu ikki rang orasiga bo'yaladi
    "olxori": ((20, 4, 22), (232, 168, 214)), "tun": ((8, 9, 34), (176, 186, 240)), "dengiz": ((3, 18, 30), (160, 214, 226)),
    "sham": ((26, 11, 5), (246, 200, 150)), "gul": ((28, 6, 15), (244, 178, 184)), "ormon": ((5, 20, 15), (178, 220, 190)), "kumush": ((12, 12, 16), (216, 216, 224))}
FON = ["night city traffic", "night road driving car", "rain window night", "snow falling night", "street lamp night", "moon clouds night", "ocean waves night", "train window night",
       "city lights bokeh", "couple silhouette sunset", "foggy street night", "lake reflection night", "fireworks night sky", "candle dark", "bridge night lights", "sea sunset waves",
       "tree branches wind night", "subway tunnel", "starry sky", "rain street neon", "window curtain wind", "ferris wheel night", "birds flying sunset", "rooftop city evening"]
ASL, UZ = "Lirika Sans", "Lirika Serif"   # lirika/shrift: lotin, kirill, turk va qozoq harflari bor


def run_raqami():
    n = os.environ.get("GITHUB_RUN_NUMBER", "")
    return int(n) if n.isdigit() else random.randrange(10 ** 6)


def qoshiqlar(papka=BASE / "lirika"):
    """Tekshirilgan matni bor qo'shiqlar."""
    q = {}
    for f in sorted(papka.glob("music*.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        if d.get("qatorlar") and (BASE / f"{f.stem}.mp3").exists():
            q[f.stem] = d
    return q


def usul(run=None):
    if os.environ.get("KINO_OLAM"):
        return "kino"
    if os.environ.get("USUL") in ("lirika", "kino", "eski"):
        return os.environ["USUL"]
    run = run_raqami() if run is None else run
    return "kino" if run % KINO_HAR == KINO_HAR - 1 or not qoshiqlar() else "lirika"


def tanla(run, q):
    """Hamma qo'shiq aralash tartibda navbat bilan; bir aylanishda hech biri takrorlanmaydi."""
    nom = sorted(q)
    aylanish, i = divmod(run - run // KINO_HAR, len(nom))
    tartib = nom[:]
    random.Random(77 + aylanish).shuffle(tartib)
    return tartib[i], aylanish


def oyna(qator, uzunlik, aylanish=0):
    """Videoga tushadigan bo'lak: (boshi, oxiri, qatorlar). Birinchi so'zgacha ko'pi bilan 1,2 s; qator o'rtasidan kesilmaydi."""
    def bolak(i):
        boshi = max(0.0, qator[i]["a"] - 1.2)
        if i and boshi < qator[i - 1]["b"]:
            boshi = (qator[i - 1]["b"] + qator[i]["a"]) / 2
        j = i
        while j + 1 < len(qator) and qator[j + 1]["b"] + 0.8 - boshi <= ENG_KOP:
            j += 1
        oxir = min(uzunlik, qator[j + 1]["a"] - 0.1 if j + 1 < len(qator) else uzunlik, max(qator[j]["b"] + 1.6, boshi + ENG_KAM))
        return boshi, max(oxir, min(uzunlik, qator[j]["b"] + 0.35)), qator[i:j + 1]
    mos = [b for b in (bolak(i) for i in range(len(qator))) if b[1] - b[0] >= min(ENG_KAM, uzunlik - 0.5) and len(b[2]) >= min(2, len(qator))]
    if not mos:
        return bolak(0)
    butun = [b for b in mos if b[2][0] is qator[0]]
    return (butun or mos)[0] if aylanish == 0 or len(mos) < 3 else mos[(aylanish * 2) % len(mos)]


def _v(t):
    t = max(0.0, t)
    return f"{int(t // 3600)}:{int(t // 60) % 60:02d}:{t % 60:05.2f}"


def toza(s):
    return s.replace("\\", "").replace("{", "(").replace("}", ")").replace("o'", "oʻ").replace("g'", "gʻ").replace("O'", "Oʻ").replace("G'", "Gʻ").replace("'", "’").strip()


def qatorla(s, eng_kop):
    """Uzun yozuvni ikki teng qatorga bo'ladi (bitta so'z yolg'iz qolmaydi)."""
    w = s.split()
    if len(s) <= eng_kop or len(w) < 2:
        return s
    k = min(range(1, len(w)), key=lambda i: abs(len(" ".join(w[:i])) - len(" ".join(w[i:]))))
    return " ".join(w[:k]) + r"\N" + " ".join(w[k:])


def ass(qator, boshi, dav, kanal):
    nom = ASL
    bosh = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Q,{nom},53,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0.4,0,1,0,0,8,80,80,0,1
Style: S,{nom},53,&H64000000,&H64000000,&H64000000,&H00000000,0,0,0,0,100,100,0.4,0,1,5,0,8,80,80,0,1
Style: K,{nom},27,&H78FFFFFF,&H78FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,1.5,0,1,0,0,5,80,80,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    e = [f"Dialogue: 0,{_v(0)},{_v(dav)},K,,0,0,0,,{{\\pos({W // 2},{int(H * 0.765)})\\fad(600,500)}}{kanal}"] if kanal else []
    for i, z in enumerate(qator):
        a, b = z["a"] - boshi - 0.12, min(dav, z["b"] - boshi + 0.45)
        if i + 1 < len(qator):
            b = min(b, qator[i + 1]["a"] - boshi - 0.14)
        b = max(b, a + 0.5)
        asl, uz = qatorla(toza(z["asl"]), 30), qatorla(toza(z.get("uz", "")), 36)
        matn = asl + (rf"{{\fn{UZ}\fs45\alpha&H2E&}}\N{uz}" if uz else "")
        xira = "" if a <= 0 else r"\blur7\t(0,260,0.6,\blur0.4)"
        fad = r"\fad(0,220)" if a <= 0 else r"\fad(200,220)"
        pos = rf"\pos({W // 2},{int(H * 0.285)})"
        e.append(f"Dialogue: 1,{_v(a)},{_v(b)},S,,0,0,0,,{{{pos}{fad}\\blur16}}{matn.replace(chr(92) + 'alpha&H2E&', '')}")
        e.append(f"Dialogue: 2,{_v(a)},{_v(b)},Q,,0,0,0,,{{{pos}{fad}{xira}}}{matn}")
    return bosh + "\n".join(e) + "\n"


def pexels(kalit, run, dav, log):
    """Bitta uzluksiz, video davomiyligiga yetadigan tik kadr."""
    import requests
    for k in range(6):
        sorov = FON[(run * 7 + k * 5) % len(FON)]
        r = requests.get("https://api.pexels.com/videos/search", headers={"Authorization": kalit},
                         params={"query": sorov, "orientation": "portrait", "size": "medium", "per_page": 40}, timeout=30)
        r.raise_for_status()
        mos = []
        for v in r.json().get("videos", []):
            f = [f for f in v.get("video_files", []) if f.get("file_type") == "video/mp4" and (f.get("height") or 0) > (f.get("width") or 0) and 700 <= (f.get("width") or 0) <= 1100]
            if f and v.get("duration", 0) * 1.6 >= dav:  # ko'pi bilan 1,6 barobar sekinlashtiriladi
                mos.append((v["id"], max(f, key=lambda x: x["width"])["link"]))
        if not mos:
            continue
        vid, url = mos[random.Random(run).randrange(len(mos))]
        yol = BASE / "fon_videolar" / f"lirika_{vid}.mp4"
        yol.parent.mkdir(exist_ok=True)
        if not yol.exists():
            with requests.get(url, stream=True, timeout=180) as s:
                s.raise_for_status()
                with open(yol, "wb") as fh:
                    for c in s.iter_content(1 << 20):
                        fh.write(c)
        log(f"Fon: Pexels {vid} — «{sorov}»")
        return yol
    raise RuntimeError("Pexels'dan mos kadr topilmadi")


def chiz(stem, d, fon, chiqish, rang, kanal, aylanish=0, log=print):
    """Tayyor MP4. Qaytaradi: (davomiylik, muqova soniyasi, qatorlar)."""
    import agent
    ff, mp3 = agent.ffmpeg_exe(), BASE / f"{stem}.mp3"
    boshi, oxir, qator = oyna(d["qatorlar"], agent.media_duration(mp3), aylanish)
    dav = round(oxir - boshi, 2)
    af = Path(str(chiqish) + ".ass")
    af.write_text(ass(qator, boshi, dav, kanal), encoding="utf-8")
    yor, uz = agent.parlaqlik(fon), agent.media_duration(fon)
    gam = min(2.3, max(0.75, 0.75 + (yor - 45) / 75))  # yorug' kadr qattiqroq to'qlashtiriladi, qorong'isi o'z holida
    sek = max(1.0, (dav + 0.4) / uz) if uz else 1.0
    (s0, s1) = RANGLAR[rang]
    lut = ":".join(f"{c}='{a}+({b}-{a})*pow(val/255,{gam:.2f})*0.95'" for c, a, b in zip("rgb", s0, s1))
    esc = lambda p: str(p).replace("\\", "/").replace(":", r"\:").replace("'", r"\'")  # noqa: E731
    vf = (f"[0:v]setpts={sek:.4f}*(PTS-STARTPTS),scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H},fps={FPS},"
          f"hue=s=0,format=gbrp,lutrgb={lut},vignette=PI/4.6,noise=alls=5:allf=t,"
          f"fade=t=out:st={dav - 0.9:.2f}:d=0.9,ass='{esc(af)}':fontsdir='{esc(BASE / 'lirika' / 'shrift')}',format=yuv420p[v]")
    au = f"afade=t=in:d={0.05 if boshi == 0 else 0.35},loudnorm=I=-14:TP=-1.5:LRA=11,afade=t=out:st={max(0, dav - 0.9):.2f}:d=0.9"
    kir = ["-stream_loop", "-1", "-i", str(fon)] if fon.suffix.lower() in (".mp4", ".mov", ".webm") else ["-loop", "1", "-framerate", str(FPS), "-i", str(fon)]
    r = subprocess.run([ff, "-y", "-v", "error", *kir, "-ss", f"{boshi:.3f}", "-t", f"{dav:.3f}", "-i", str(mp3), "-filter_complex", vf, "-map", "[v]", "-map", "1:a", "-af", au,
                        "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-maxrate", "9M", "-bufsize", "18M", "-pix_fmt", "yuv420p", "-r", str(FPS),
                        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", "-t", f"{dav:.3f}", "-movflags", "+faststart", str(chiqish)],
                       capture_output=True, text=True, timeout=1200)
    af.unlink(missing_ok=True)
    if r.returncode:
        raise RuntimeError("lirika: " + r.stderr.strip()[-400:])
    z = max(qator[:3], key=lambda x: x["b"] - x["a"])
    log(f"Lirika: {stem} · {rang} · {len(qator)} qator · {dav:.1f} s (qo'shiqning {boshi:.1f}-soniyasidan)")
    return dav, round(min(dav - 1.2, (z["a"] + z["b"]) / 2 - boshi), 2), qator


def tavsif(d, qator, cfg, run):
    """Post matni: eng ma'noli tarjima qatori, bitta savol, heshteglar."""
    r, uz = random.Random(run), [z["uz"] for z in qator if z.get("uz")]
    asosiy = d.get("tavsif") or (max(uz, key=len) if uz else qator[0]["asl"])
    savol = r.choice(["Kimni eslatdi? 🤍", "Buni kimga yuborasiz? 💌", "Qaysi qatori sizniki? 💬", "Saqlab qo'ying, kechqurun eshitasiz 🌙", "Do'stingizga yuboring 🎧"])
    teg = ["#qoshiq", "#tarjima", "#lirika", "#uzbek", "#statuslar", "#musiqa"] + {"ru": ["#русскиепесни"], "tr": ["#türkçeşarkılar"], "en": ["#lyrics"]}.get(d.get("til"), [])
    return f"{asosiy}\n\n{savol}\n{cfg.get('kanal_nomi', '')}\n\n" + " ".join(r.sample(teg, min(5, len(teg))))


def yasa(cfg, run=None, log=print):
    """Qaytaradi: (video, muqova soniyasi, post matni)."""
    import agent
    run = run_raqami() if run is None else run
    q = qoshiqlar()
    stem, aylanish = tanla(run, q)
    rang = list(RANGLAR)[(run * 3 + aylanish) % len(RANGLAR)]
    boshi, oxir, _ = oyna(q[stem]["qatorlar"], agent.media_duration(BASE / f"{stem}.mp3"), aylanish)
    try:
        fon = pexels(cfg["pexels_api_key"], run, oxir - boshi, log)
    except Exception as e:  # noqa: BLE001 — kalit yoki tarmoq yiqilsa eski fon tanlagich
        log(f"Pexels: {type(e).__name__}: {e} — zaxira fon")
        fon = agent.fon_tanla({**cfg, "fon_mavzu": FON, "min_yorqinlik": 0})
    (BASE / "chiqish").mkdir(exist_ok=True)
    chiqish = BASE / "chiqish" / f"status_{datetime.now():%Y%m%d_%H%M%S}.mp4"
    _, muqova, qator = chiz(stem, q[stem], fon, chiqish, rang, cfg.get("kanal_nomi", ""), aylanish, log)
    return chiqish, muqova, tavsif(q[stem], qator, cfg, run)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--usul", action="store_true")
    ap.add_argument("--fon")
    ap.add_argument("--qoshiq")
    ap.add_argument("--rang", default="tun")
    a = ap.parse_args()
    if a.usul:
        print(usul())
    else:
        chiz(a.qoshiq, qoshiqlar()[a.qoshiq], Path(a.fon), BASE / "chiqish" / f"sinov_{a.qoshiq}_{a.rang}.mp4", a.rang, "@h6yotiy")
