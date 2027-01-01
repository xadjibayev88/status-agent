"""«Lirika» usuli: matn fayllari toza, vaqtlar to'g'ri, yozuv shriftga sig'adi. python -m unittest tests_lirika"""
import json
import re
import unittest
from pathlib import Path

import lirika_yasa as L

Q = L.qoshiqlar()
DAV = {k[:-4]: v["uzunlik"] for k, v in json.loads((L.BASE / "musiqa.json").read_text(encoding="utf-8")).items()}


class Matn(unittest.TestCase):
    def test_fayllar(self):
        for nom, d in Q.items():
            oldin = -1.0
            for z in d["qatorlar"]:
                with self.subTest(nom=nom, qator=z["asl"]):
                    self.assertLess(z["a"], z["b"])
                    self.assertGreaterEqual(z["a"], oldin - 0.01)
                    self.assertLessEqual(z["b"], DAV[nom] + 0.3)
                    self.assertTrue(z["asl"].strip())
                    self.assertTrue(z["uz"].strip() or d["til"] == "uz")
                    self.assertLessEqual(len(z["asl"]), 62)
                    self.assertLessEqual(len(z["uz"]), 74)
                    self.assertGreater(z["b"] - z["a"], 0.45)
                    self.assertNotRegex(z["asl"] + z["uz"], re.compile(r"субтитр|dimatorzok|amara\.org|продолжение следует|altyazı", re.I))
                oldin = z["b"]

    def test_oyna(self):
        for nom, d in Q.items():
            for ayl in range(4):
                a, b, q = L.oyna(d, DAV[nom], ayl)
                with self.subTest(nom=nom, aylanish=ayl):
                    self.assertTrue(q)
                    self.assertGreaterEqual(a, 0)
                    self.assertLessEqual(b, DAV[nom] + 0.01)
                    self.assertLessEqual(b - a, L.ENG_KOP + 1.5)
                    self.assertLessEqual(q[-1]["b"], b + 0.01)
                    self.assertLessEqual(q[0]["a"] - a, 3.0)


class Navbat(unittest.TestCase):
    def test_takrorlanmaydi(self):
        q = {f"music{i}": {} for i in range(13)}
        self.assertEqual(len({L.tanla(r, q)[0] for r in range(13)}), 13)
        k = [L.sahna(r) for r in range(40)]
        self.assertTrue(all(x[0] != y[0] for x, y in zip(k, k[1:])))
        self.assertEqual(len(set(k)), 18)

    def test_fonlar(self):
        guruh = {i: k for k, v in L.FONLAR.items() for i, _ in v}
        g = [L.kadrlar(r, 20)[0] for r in range(80)]
        self.assertTrue(all(guruh[a] != guruh[b] for a, b in zip(g, g[1:])))
        self.assertGreater(len(set(g)), 45)
        self.assertGreaterEqual(len(L.kadrlar(3, 33)), 8)

    def test_hikmatli_soz_chiqmaydi(self):
        self.assertEqual(L.usul(), "lirika" if Q else "kino")

    def test_yozuv(self):
        self.assertEqual(L.toza("o'zim {x} yurak's"), "oʻzim (x) yurak’s")
        self.assertIn(r"\N", L.qatorla("bu juda ham uzun bir qator bo'lib ketdi", 30))
        s = L.ass([{"a": 1, "b": 3, "asl": "a", "uz": "b"}, {"a": 3.2, "b": 5, "asl": "c", "uz": "d"}], 0, 6, "@h6yotiy")
        self.assertEqual(s.count("Dialogue"), 5)


if __name__ == "__main__":
    unittest.main()
