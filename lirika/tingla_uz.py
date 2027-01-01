"""O'zbekcha gap va qo'shiqlar: o'zbek tiliga o'rgatilgan ochiq modellar bilan eshitish. python lirika/tingla_uz.py <model> <n,n,...>
Natija: lirika/xom/uz/<nom>.<model>.json (xom, tekshiriladi)."""
import json
import sys
import tempfile
from pathlib import Path

from tingla import BASE, eshit, vokal

MODEL = {"kotib": "yuldashev222/uzbek_stt_v1-ct2", "rubai": "AlexAnoshka/fast-whisper-uz-rubaistt-v2-medium-ct2", "turbo": "hostmepanda/whisper-large-v3-turbo-uzbek-ct2"}

if __name__ == "__main__":
    from faster_whisper import WhisperModel
    nom, chiq = sys.argv[1], BASE / "lirika" / "xom" / "uz"
    chiq.mkdir(parents=True, exist_ok=True)
    model = WhisperModel(MODEL[nom], device="cpu", compute_type="int8")
    for n in sys.argv[2].split(","):
        song = BASE / f"music{n}.mp3"
        with tempfile.TemporaryDirectory() as d:
            a, _, _ = eshit(model, vokal(song, Path(d)), "uz", False)
            b, _, _ = eshit(model, song, "uz", False)
        (chiq / f"{song.stem}.{nom}.json").write_text(json.dumps({"vokal": a, "asl": b}, ensure_ascii=False, indent=1), encoding="utf-8")
        print(song.stem, "|", " ".join(x["matn"] for x in a), "|", " ".join(x["matn"] for x in b), flush=True)
