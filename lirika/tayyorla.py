"""Tekshirilgan matnlar: lirika/tanlov.json (qaysi so'zdan qaysi so'zgacha bitta qator, tuzatishlar, tarjima) + lirika/xom/ → lirika/musicN.json.
python lirika/tayyorla.py"""
import json
from pathlib import Path

L = Path(__file__).resolve().parent


def yasa(nom, t):
    xom = json.loads((L / "xom" / t.get("fayl", f"{nom}.json")).read_text(encoding="utf-8"))
    soz = [w for s in xom[t.get("manba", "vokal")] for w in s["soz"]]
    q = []
    for dan, gacha, uz, *boshqa in t["qatorlar"]:
        matn = boshqa[0] if boshqa and boshqa[0] else " ".join(w[2] for w in soz[dan:gacha + 1]).replace(" -", "-")
        for a, b in t.get("tuzat", {}).items():
            matn = matn.replace(a, b)
        matn = matn.strip().rstrip(",;")
        matn = matn if matn.endswith("..") else matn.rstrip(".")
        a, b = soz[dan][0], soz[gacha][1]
        if len(boshqa) > 1:
            a, b = boshqa[1]
        elif gacha > dan and soz[dan][1] - a > 1.6:   # birinchi so'z oldidagi jimlik qatorga kirmasin
            a = round(soz[dan][1] - 0.6, 2)
        q.append({"a": a, "b": b, "asl": matn[0].upper() + matn[1:], "uz": uz})
    return {"til": t["til"], **({"dan": t["dan"]} if "dan" in t else {}), **({"gacha": t["gacha"]} if "gacha" in t else {}), "qatorlar": q}


if __name__ == "__main__":
    for nom, t in json.loads((L / "tanlov.json").read_text(encoding="utf-8")).items():
        (L / f"{nom}.json").write_text(json.dumps(yasa(nom, t), ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
