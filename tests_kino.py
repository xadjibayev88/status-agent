"""Kino tanlovi va token tekshiruvi sinovi:  python -m unittest tests_kino  (internet va brauzer kerak emas)."""
import json
import unittest
from unittest import mock

import agent
import kino_yasa as k

TAHLIL = json.loads((k.BASE / "musiqa.json").read_text(encoding="utf-8"))
MATNLAR = json.loads((k.BASE / "matnlar.json").read_text(encoding="utf-8"))


class Tanlov(unittest.TestCase):
    def test_ketma_ket_videolar_bir_xil_emas(self):
        k1 = [k.korinish(n) for n in range(500, 700)]
        self.assertTrue(all(a[0] != b[0] for a, b in zip(k1, k1[1:])))
        self.assertEqual(len(set(k1)), sum(len(v) for v in k.OLAMLAR.values()))

    def test_har_matnga_oqishga_yetadigan_qoshiq(self):
        for n, q in enumerate(MATNLAR):
            ish, _, _, _ = k.topshiriq(q, {"kanal_nomi": "@h6yotiy"}, 900 + n, TAHLIL)
            self.assertGreaterEqual(ish["uzunlik"], k.kerakli_soniya(ish["matn"]) - 0.01, ish["matn"])
            self.assertLessEqual(ish["uzunlik"], k.ENG_UZUN)
            self.assertTrue(all(0 <= z <= ish["uzunlik"] for z in ish["zarb"]))

    def test_hamma_qoshiq_tahlil_qilingan(self):
        self.assertEqual({p.name for p in k.BASE.glob("*.mp3")} - set(TAHLIL), set())

    def test_notogri_korinish(self):
        with mock.patch.dict("os.environ", {"KINO_OLAM": "yoq:rang"}), self.assertRaises(ValueError):
            k.korinish(1)


class Token(unittest.TestCase):
    def javob(self, ok, j):
        return mock.Mock(ok=ok, status_code=200 if ok else 400, json=lambda: j)

    def test_holatlar(self):
        for r, kut in ((self.javob(True, {"username": "h6yotiy"}), "ok"),
                       (self.javob(False, {"error": {"code": 190, "message": "x"}}), "olik"),
                       (self.javob(False, {"error": {"code": 2}}), "nomalum")):
            with mock.patch("requests.get", return_value=r):
                self.assertEqual(agent.token_holati({"access_token": "t"})[0], kut)
        with mock.patch("requests.get", side_effect=OSError):
            self.assertEqual(agent.token_holati({"access_token": "t"})[0], "nomalum")
        self.assertEqual(agent.token_holati({})[0], "olik")


if __name__ == "__main__":
    unittest.main()
