# Lirika — musiqa va uning subtitri

Har video: qo'shiq + subtitr (asl qator, tagida o'zbekchasi) + bitta uzluksiz haqiqiy kadr. Hikmatli so'z chiqmaydi (egasi 2027-01-02).

| Fayl | Nima |
|---|---|
| `tanlov.json` | Tekshirilgan matn: qaysi so'zdan qaysi so'zgacha bitta qator, tuzatish va tarjima. **Shu yer tahrirlanadi** |
| `musicN.json` | Videoga chiqadigan tayyor qatorlar (`python lirika/tayyorla.py` yasaydi) |
| `xom/` | Eshitish dasturlari yozgan xom matn. Videoga hech qachon to'g'ridan-to'g'ri chiqmaydi |
| `fonlar.json` | Ko'z bilan tanlangan Pixabay kadrlari (guruh → [id, soniya]) |
| `shrift/` | Lirika Sans va Lirika Serif (Montserrat va Lora, OFL): lotin, kirill, turk, qozoq harflari |

**Yangi qo'shiq:** `musicN.mp3` ni qo'yish → Actions: «Qo'shiq matnini eshitish» (o'zbekcha bo'lsa «O'zbekcha matnni eshitish») → ikki eshitish natijasini solishtirish →
`tanlov.json` ga yozish → `python lirika/tayyorla.py` → `python musiqa_tahlil.py` → `python -m unittest tests_lirika`.
Ikki natija farq qilsa va to'g'risi aniq bo'lmasa, qo'shiq kiritilmaydi: xato matndan ko'ra matnsiz qolgani yaxshi.

**Ko'rish (joylamasdan):** Actions → «Lirika sinovi» → `[1,2,3]`. Natija `sinov-kadr` tarmog'ida. Yangi fon nomzodlari: «Fon nomzodlari» → `sinov-fon`.
