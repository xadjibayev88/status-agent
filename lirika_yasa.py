"""«Lirika» — har videoda musiqa va uning subtitri: qo'shiq qatori + o'zbekcha tarjimasi.

Egasi 2027-01-02: «hikmatli so'zlar va status o'rniga musiqa va uning subtitri bo'lsin, xatolarsiz kerakli paytda ko'rinsin, fonlar ham noodatiy, motion».

Fon (egasi 2027-01-02: «tashlagan kanaldagidek ko'rinishlar, shaharlar, tabiat va boshqa»): bitta uzluksiz haqiqiy kadr — shahar, tabiat, yo'l, osmon —
Pexels'dan (bepul litsenziya), kinodagidek bir rangga moyil. Birovning videosi olinmaydi. Kadr topilmasa zaxira — kino/olam/klip.js sahnalari. Yozuv tepadan ~31% da, kichik va ingichka; asl qator ustida,
tarjimasi tagida; qo'shiq darrov boshlanadi, 10–32 soniya. Ekranda chaqiriq yo'q, faqat xira kanal nomi.
Matn faqat tekshirilgan lirika/musicN.json dan olinadi (lirika/README.md). Fon — Pexels (bepul litsenziya), birovning videosi olinmaydi.

  python lirika_yasa.py --usul            -> shu ishga tushishda qaysi usul: lirika | kino
  python lirika_yasa.py --bolak 2 --jami 6 -> fonning bir bo'lagi (joyla.yml → chiz)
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
SAHNALAR = {"meduza": ["binafsha", "dengiz", "gul"], "eshik": ["tun", "binafsha", "dengiz"], "shahar": ["tun", "binafsha", "kumush"],
            "gul": ["gul", "olov", "binafsha"], "plastinka": ["olov", "kumush", "gul"], "yol": ["dengiz", "tun", "gul"]}
RANGLAR = {  # (soya, yorug'): kadr shu ikki rang orasiga bo'yaladi
    "olxori": ((20, 4, 22), (232, 168, 214)), "tun": ((8, 9, 34), (176, 186, 240)), "dengiz": ((3, 18, 30), (160, 214, 226)),
    "sham": ((26, 11, 5), (246, 200, 150)), "gul": ((28, 6, 15), (244, 178, 184)), "ormon": ((5, 20, 15), (178, 220, 190)), "kumush": ((12, 12, 16), (216, 216, 224))}
FONLAR = {  # har videoda guruh almashadi: shahar → tabiat → yo'l → osmon va suv
    "shahar": ["city skyline night", "city night aerial", "istanbul evening", "tokyo street night", "rain street neon", "paris night", "new york night", "old town street night", "bridge night lights", "dubai night", "foggy street night", "rooftop city sunset"],
    "tabiat": ["misty forest", "mountain lake fog", "snow falling forest", "waterfall dark", "autumn forest rain", "mountains clouds sunset", "pine forest aerial fog", "desert dunes sunset", "river mountains evening", "field wind sunset", "winter mountains", "forest sunlight rays"],
    "yol": ["night road driving", "car window rain night", "train window landscape", "highway night lights", "mountain road aerial", "snowy road night", "city traffic night", "forest road fog"],
    "osmon": ["moon clouds night", "starry sky mountains", "ocean waves sunset", "stormy sea", "northern lights", "birds flying sunset", "sea night moon", "lightning storm clouds", "fireworks night city", "lake reflection sunset"],
}
FON = [x for v in FONLAR.values() for x in v]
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


def usul():
    if os.environ.get("KINO_OLAM", "").partition(":")[0] not in ("", *SAHNALAR):
        return "kino"  # qo'lda eski Kino dunyosi so'ralgan
    if os.environ.get("USUL") in ("lirika", "kino", "eski"):
        return os.environ["USUL"]
    return "lirika" if qoshiqlar() else "kino"


def tanla(run, q):
    """Hamma qo'shiq aralash tartibda navbat bilan; bir aylanishda hech biri takrorlanmaydi."""
    nom = sorted(q)
    aylanish, i = divmod(run, len(nom))
    tartib = nom[:]
    random.Random(77 + aylanish).shuffle(tartib)
    return tartib[i], aylanish


def oyna(d, uzunlik, aylanish=0):
    """Videoga tushadigan bo'lak: (boshi, oxiri, qatorlar). Birinchi so'zgacha ko'pi bilan 1,2 s; qator o'rtasidan kesilmaydi."""
    qator, uzunlik = d["qatorlar"], min(uzunlik, d.get("gacha", uzunlik))  # dan/gacha — matni aniq bo'lgan oraliq

    def bolak(i):
        boshi = max(0.0, d.get("dan", 0.0), qator[i]["a"] - 1.2)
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


def sahna(run):
    """Ketma-ket ikki video bir xil sahnada bo'lmaydi; ranglar har aylanishda almashadi."""
    majbur, _, rang = os.environ.get("KINO_OLAM", "").partition(":")
    nom = majbur if majbur in SAHNALAR else list(SAHNALAR)[run % len(SAHNALAR)]
    r = SAHNALAR[nom]
    return nom, rang if rang in r else r[run // len(SAHNALAR) % len(r)]


def topshiriq(run):
    """Hamma mashina bir xil topshiriq chiqaradi: faqat ishga tushish raqamidan. Qaytaradi: (stem, matn, aylanish, boshi, ish)."""
    q, tahlil = qoshiqlar(), json.loads((BASE / "musiqa.json").read_text(encoding="utf-8"))
    stem, aylanish = tanla(run, q)
    m = tahlil[f"{stem}.mp3"]
    boshi, oxir, _ = oyna(q[stem], m["uzunlik"], aylanish)
    dav, (nom, rang) = round(oxir - boshi, 2), sahna(run)
    ish = {"olam": "klip", "sahna": nom, "rang": rang, "matn": "", "muallif": "", "kanal": "", "uzunlik": dav, "urug": run % 9973 + 1, "fps": FPS,
           "zarb": [round(z - boshi, 3) for z in m["zarb"] if boshi <= z < oxir], "kuch": m["kuch"][int(boshi * 10):int(oxir * 10) + 1]}
    return stem, q[stem], aylanish, boshi, ish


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


def ass(qator, boshi, dav, kanal, parda=False):
    nom = ASL
    bosh = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Q,{nom},60,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0.4,0,1,0,0,8,80,80,0,1
Style: S,{nom},60,&H64000000,&H64000000,&H64000000,&H00000000,0,0,0,0,100,100,0.4,0,1,5,0,8,80,80,0,1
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
        asl, uz = qatorla(toza(z["asl"]), 27), qatorla(toza(z.get("uz", "")), 33)
        matn = asl + (rf"{{\fs20}}\N\h\N{{\fn{UZ}\fs53\alpha&H2E&}}{uz}" if uz else "")
        xira = "" if a <= 0 else r"\blur7\t(0,260,0.6,\blur0.4)"
        fad = r"\fad(0,220)" if a <= 0 else r"\fad(200,220)"
        pos = rf"\pos({W // 2},{int(H * 0.285)})"
        if parda:  # yorqin sahnada yozuv ortiga yumshoq soya
            bal = 82 * (1 + asl.count(r"\N") + (1 + uz.count(r"\N") if uz else 0)) + 60
            e.append(f"Dialogue: 0,{_v(a)},{_v(b)},S,,0,0,0,,{{\\an8\\pos({W // 2},{int(H * 0.285) - 34}){fad}\\bord0\\blur55\\1a&H78&\\p1}}m 0 0 l 860 0 860 {bal} 0 {bal}{{\\p0}}")
        e.append(f"Dialogue: 1,{_v(a)},{_v(b)},S,,0,0,0,,{{{pos}{fad}\\blur16}}{matn.replace(chr(92) + 'alpha&H2E&', '')}")
        e.append(f"Dialogue: 2,{_v(a)},{_v(b)},Q,,0,0,0,,{{{pos}{fad}{xira}}}{matn}")
    return bosh + "\n".join(e) + "\n"


def sorov(run, k=0):
    """Ketma-ket videolar boshqa-boshqa guruhdan."""
    guruh = list(FONLAR)
    v = FONLAR[guruh[(run + k) % len(guruh)]]
    return v[(run // len(guruh) * 5 + k) % len(v)]


def yozuvga_mos(rasm):
    """Kadrda yozuv joyi (tepadan 24–44%) qanchalik sokin va to'q: kichik son — yaxshi."""
    from PIL import ImageStat
    r = rasm.convert("L").resize((90, 160))
    joy, hammasi = ImageStat.Stat(r.crop((8, 38, 82, 70))), ImageStat.Stat(r)
    return joy.stddev[0] * 1.3 + max(0, joy.mean[0] - 70) * 0.5 + max(0, 22 - hammasi.mean[0]) * 2 + max(0, hammasi.mean[0] - 120) * 0.4


def pixabay_fayl(h):
    """9:16 ga kesganda ham tiniq qoladigan eng yengil fayl (tik yoki bo'yi 1440 dan)."""
    f = [v for v in (h.get("videos") or {}).values() if v.get("url") and v.get("thumbnail") and (v.get("height") or 0) >= (1280 if v.get("height", 0) > v.get("width", 0) else 1440) and (v.get("size") or 0) < 170e6]
    return min(f, key=lambda v: v["height"]) if f else None


def tik(im):
    """Rasmning o'rtasidan 9:16 bo'lak (video ham shunday kesiladi)."""
    w, h = im.size
    k = min(w, round(h * 9 / 16))
    return im.crop(((w - k) // 2, 0, (w - k) // 2 + k, h))


def kesiksiz(yol, dav):
    """Video ichida montaj kesimi yo'qmi (bitta uzluksiz kadr kerak)."""
    import agent
    r = subprocess.run([agent.ffmpeg_exe(), "-v", "error", "-t", f"{dav:.1f}", "-i", str(yol), "-vf", "scale=180:-2,select='gt(scene,0.3)',metadata=print:file=-", "-an", "-f", "null", "-"],
                       capture_output=True, text=True, timeout=180)
    return "pts_time" not in r.stdout


def pexels(kalit, run, dav, log):
    """Bitta uzluksiz, video davomiyligiga yetadigan, yozuv joyi sokin tik kadr."""
    import io

    import requests
    from PIL import Image
    for k in range(6):
        soz = sorov(run, k)
        r = requests.get("https://api.pexels.com/videos/search", headers={"Authorization": kalit},
                         params={"query": soz, "orientation": "portrait", "size": "medium", "per_page": 40}, timeout=30)
        r.raise_for_status()
        mos = []
        for v in r.json().get("videos", []):
            f = [f for f in v.get("video_files", []) if f.get("file_type") == "video/mp4" and (f.get("height") or 0) > (f.get("width") or 0) and 1000 <= (f.get("width") or 0) <= 1500]
            if f and v.get("image") and v.get("duration", 0) * 1.6 >= dav:  # ko'pi bilan 1,6 barobar sekinlashtiriladi
                mos.append((v["id"], min(f, key=lambda x: x["width"])["link"], v["image"]))
        random.Random(run).shuffle(mos)
        ball = []
        for vid, url, rasm in mos[:14]:
            try:
                ball.append((yozuvga_mos(Image.open(io.BytesIO(requests.get(rasm, timeout=20).content))), vid, url))
            except Exception:  # noqa: BLE001 — bitta rasm ochilmasa keyingisi
                continue
        for b, vid, url in sorted(ball)[:3]:
            yol = BASE / "fon_videolar" / f"lirika_{vid}.mp4"
            yol.parent.mkdir(exist_ok=True)
            if not yol.exists():
                with requests.get(url, stream=True, timeout=180) as s:
                    s.raise_for_status()
                    with open(yol, "wb") as fh:
                        for c in s.iter_content(1 << 20):
                            fh.write(c)
            if kesiksiz(yol, dav):
                log(f"Fon: Pexels {vid} — «{soz}» (ball {b:.0f})")
                return yol
    raise RuntimeError("Pexels'dan mos kadr topilmadi")


def chiz(stem, d, fon, chiqish, rang, kanal, aylanish=0, log=print):
    """Tayyor MP4. Qaytaradi: (davomiylik, muqova soniyasi, qatorlar)."""
    import agent
    ff, mp3 = agent.ffmpeg_exe(), BASE / f"{stem}.mp3"
    boshi, oxir, qator = oyna(d, agent.media_duration(mp3), aylanish)
    dav = round(oxir - boshi, 2)
    af = Path(str(chiqish) + ".ass")
    af.write_text(ass(qator, boshi, dav, kanal, parda=True), encoding="utf-8")
    yor, uz = agent.parlaqlik(fon), agent.media_duration(fon)
    gam = min(2.3, max(0.75, 0.75 + (yor - 45) / 75))  # yorug' kadr qattiqroq to'qlashtiriladi, qorong'isi o'z holida
    sek = max(1.0, (dav + 0.4) / uz) if uz else 1.0
    (s0, s1) = RANGLAR[rang]
    lut = ":".join(f"{c}='{a}+({b}-{a})*pow(val/255,{gam:.2f})*0.95'" for c, a, b in zip("rgb", s0, s1))
    esc = lambda p: str(p).replace("\\", "/").replace(":", r"\:").replace("'", r"\'")  # noqa: E731
    vf = (f"[0:v]setpts={sek:.4f}*(PTS-STARTPTS),scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H},fps={FPS},"
          f"format=gbrp,split[x][y];[x]eq=contrast=1.06:saturation=0.85:gamma={min(1.0, 1.25 / gam):.2f},format=gbrp[x1];[y]hue=s=0,format=gbrp,lutrgb={lut}[y1];[x1][y1]blend=all_mode=normal:all_opacity=0.38,format=gbrp,vignette=PI/4.6,noise=alls=4:allf=t,"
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


def ulash(kirish, stem, qator, boshi, dav, kanal, chiqish):
    """Chizilgan sahna + subtitr + qo'shiq."""
    import agent
    af = Path(str(chiqish) + ".ass")
    af.write_text(ass(qator, boshi, dav, kanal, parda=True), encoding="utf-8")
    esc = lambda p: str(p).replace("\\", "/").replace(":", r"\:").replace("'", r"\'")  # noqa: E731
    vf = f"[0:v]fade=t=out:st={dav - 0.9:.2f}:d=0.9,ass='{esc(af)}':fontsdir='{esc(BASE / 'lirika' / 'shrift')}',format=yuv420p[v]"
    au = f"afade=t=in:d={0.05 if boshi == 0 else 0.35},loudnorm=I=-14:TP=-1.5:LRA=11,afade=t=out:st={max(0, dav - 0.9):.2f}:d=0.9"
    r = subprocess.run([agent.ffmpeg_exe(), "-y", "-v", "error", *kirish, "-ss", f"{boshi:.3f}", "-t", f"{dav:.3f}", "-i", str(BASE / f"{stem}.mp3"),
                        "-filter_complex", vf, "-map", "[v]", "-map", "1:a", "-af", au, "-r", str(FPS), "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-maxrate", "9M", "-bufsize", "18M",
                        "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
                        "-t", f"{dav:.3f}", "-movflags", "+faststart", str(chiqish)], capture_output=True, text=True, timeout=900)
    af.unlink(missing_ok=True)
    if r.returncode:
        raise RuntimeError("lirika yig'ish: " + r.stderr.strip()[-400:])


def bolak_chiz(i, n, log=print):
    import kino_yasa as K
    ish, papka = topshiriq(run_raqami())[4], BASE / "chiqish" / "bolaklar"
    papka.mkdir(parents=True, exist_ok=True)
    dav = K._davomiylik(ish)
    dan, gacha = K.oraliq(dav, i, n)
    log(f"Bo'lak {i + 1}/{n}: {ish['sahna']} / {ish['rang']}, {dan:.2f}–{gacha:.2f} s")
    K.chiz(ish, papka / f"bolak_{i:02d}.mp4", dan, gacha, log)
    (papka / "ish.json").write_text(json.dumps({"ish": ish, "dav": dav, "jami": n}, ensure_ascii=False), encoding="utf-8")


def yasa(cfg, run=None, log=print):
    """Haqiqiy kadr; u topilmasa chizilgan sahna — musiqa va subtitr baribir bo'ladi. Qaytaradi: (video, muqova soniyasi, post matni)."""
    run = run_raqami() if run is None else run
    if os.environ.get("KINO_OLAM", "").partition(":")[0] not in SAHNALAR:
        try:
            return yasa_kadr(cfg, run, log)
        except Exception as e:  # noqa: BLE001 — kalit yoki tarmoq yiqilsa ham kun bo'sh o'tmasin
            log(f"⚠️ Haqiqiy kadr chiqmadi ({type(e).__name__}: {e}) — zaxira sahna chiziladi")
    return yasa_sahna(cfg, run, log)


def yasa_sahna(cfg, run, log=print):
    import kino_yasa as K
    papka = BASE / "chiqish"
    papka.mkdir(exist_ok=True)
    xom, royxat = papka / "_lirika_xom.mp4", papka / "_lirika.txt"
    try:
        stem, d, aylanish, boshi, ish = topshiriq(run)
        dav = K._davomiylik(ish)
        qator = [z for z in d["qatorlar"] if boshi <= z["a"] < boshi + dav - 0.3]
        bolaklar = K.tayyor_bolaklar(ish, dav, papka / "bolaklar")
        if bolaklar:
            royxat.write_text("".join(f"file '{p}'\n" for p in bolaklar), encoding="utf-8")
            kirish = ["-f", "concat", "-safe", "0", "-i", str(royxat)]
        else:
            K.chiz(ish, xom, 0, dav, log)
            kirish = ["-i", str(xom)]
        chiqish = papka / f"status_{datetime.now():%Y%m%d_%H%M%S}.mp4"
        ulash(kirish, stem, qator, boshi, dav, cfg.get("kanal_nomi", ""), chiqish)
        z = max(qator[:3], key=lambda x: x["b"] - x["a"])
        log(f"Lirika: {stem} · {ish['sahna']} / {ish['rang']} · {len(qator)} qator · {dav:.1f} s")
        return chiqish, round(max(0.3, min(dav - 1.2, (z["a"] + z["b"]) / 2 - boshi)), 2), tavsif(d, qator, cfg, run)
    finally:
        for p in (xom, royxat, Path(str(xom) + ".json")):
            p.unlink(missing_ok=True)


def yasa_kadr(cfg, run, log=print):
    """Qaytaradi: (video, muqova soniyasi, post matni)."""
    import agent
    q = qoshiqlar()
    stem, aylanish = tanla(run, q)
    rang = list(RANGLAR)[(run * 3 + aylanish) % len(RANGLAR)]
    boshi, oxir, _ = oyna(q[stem], agent.media_duration(BASE / f"{stem}.mp3"), aylanish)
    fon = pexels(cfg["pexels_api_key"], run, oxir - boshi, log)
    (BASE / "chiqish").mkdir(exist_ok=True)
    chiqish = BASE / "chiqish" / f"status_{datetime.now():%Y%m%d_%H%M%S}.mp4"
    _, muqova, qator = chiz(stem, q[stem], fon, chiqish, rang, cfg.get("kanal_nomi", ""), aylanish, log)
    return chiqish, muqova, tavsif(q[stem], qator, cfg, run)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--usul", action="store_true")
    ap.add_argument("--fon")
    ap.add_argument("--bolak", type=int)
    ap.add_argument("--jami", type=int, default=6)
    ap.add_argument("--qoshiq")
    ap.add_argument("--rang", default="tun")
    a = ap.parse_args()
    if a.usul:
        print(usul())
    elif a.bolak is not None:
        bolak_chiz(a.bolak, a.jami)
    else:
        chiz(a.qoshiq, qoshiqlar()[a.qoshiq], Path(a.fon), BASE / "chiqish" / f"sinov_{a.qoshiq}_{a.rang}.mp4", a.rang, "@h6yotiy")
