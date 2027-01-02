"""Qo'shiq matnini so'z vaqtlari bilan yozib oladi: python lirika/tingla.py <bo'lak> <jami>
Har qo'shiq ikki marta eshitiladi (ajratilgan vokal va asl yozuv), ikkalasi ham lirika/xom/<nom>.json ga yoziladi.
Bu xom natija: videoga faqat tekshirilgan lirika/<nom>.json chiqadi (lirika/README.md)."""
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
XOM = BASE / "lirika" / "xom"


def raqam(p):
    return int(re.sub(r"\D", "", p.stem) or 0)


def vokal(src, tmp):
    subprocess.run([sys.executable, "-m", "demucs", "--two-stems=vocals", "-n", "htdemucs", "-d", "cpu", "-o", str(tmp), str(src)], check=True, capture_output=True)
    return next(tmp.rglob("vocals.wav"))


def eshit(model, audio, til, vad):
    import numpy as np
    xom = subprocess.run(["ffmpeg", "-v", "error", "-i", str(audio), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], check=True, capture_output=True).stdout  # PyAV versiyasiga bog'lanmaslik uchun
    segs, info = model.transcribe(np.frombuffer(xom, dtype=np.float32), language=til, word_timestamps=True, vad_filter=vad, beam_size=5, temperature=[0.0, 0.2, 0.4], condition_on_previous_text=False)
    q = [{"a": round(s.start, 2), "b": round(s.end, 2), "matn": s.text.strip(), "jim": round(s.no_speech_prob, 2), "ishonch": round(s.avg_logprob, 2),
          "soz": [[round(w.start, 2), round(w.end, 2), w.word.strip(), round(w.probability, 2)] for w in s.words or []]} for s in segs]
    til_eh = sorted((info.all_language_probs or [(info.language, 1.0)]), key=lambda x: -x[1])[:4]
    return q, info.language, [[a, round(b, 2)] for a, b in til_eh]


def main():
    i, n = int(sys.argv[1]), int(sys.argv[2])
    from faster_whisper import WhisperModel
    model = WhisperModel("large-v3", device="cpu", compute_type="int8")
    XOM.mkdir(parents=True, exist_ok=True)
    faqat = {int(x) for x in re.findall(r"\d+", os.environ.get("RAQAMLAR", ""))}
    for song in [p for p in sorted(BASE.glob("music*.mp3"), key=raqam) if not faqat or raqam(p) in faqat][i::n]:
        chiq = XOM / f"{song.stem}.json"
        if chiq.exists():
            continue
        with tempfile.TemporaryDirectory() as d:
            try:
                v = vokal(song, Path(d))
            except subprocess.CalledProcessError as e:
                print(f"{song.name}: vokal ajralmadi: {e.stderr[-300:]}", flush=True)
                v = song
            a, til, eh = eshit(model, v, None, True)
            b, _, _ = eshit(model, song, til, False)
        chiq.write_text(json.dumps({"til": til, "tillar": eh, "vokal": a, "asl": b}, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"{song.name}: {til}, {len(a)}/{len(b)} bo'lak", flush=True)


if __name__ == "__main__":
    main()
