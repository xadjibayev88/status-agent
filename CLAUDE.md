# status-agent — Claude uchun

Egasi o'zbekcha yozadi; javoblar o'zbekcha (lotin). Bu repo **@h6yotiy** Instagram akkauntiga hikmatli so'zlar statuslarini (fon video + musiqa, 9:16 Reels) kuniga 3–4 marta joylaydi. Ofis qoidalari va umumiy miya: `xadjibayev88/status-videos`.

- `agent.py` — video yasash va joylash; `matnlar.json` — iqtiboslar navbati (har biri muallifi tasdiqlangan bo'lishi shart, `iqtibos-muharriri` agenti to'ldiradi).
- **Video usuli — «Lirika» (egasi 2027-01-02: «hikmatli so'zlar o'rniga musiqa va uning subtitri, xatolarsiz, kerakli paytda»; ko'rinish @us77xw uslubida: shaharlar, tabiat)**: `lirika_yasa.py` — qo'shiq qatori + o'zbekcha tarjimasi, bitta uzluksiz haqiqiy tungi kadr, kichik ingichka yozuv tepadan ~30% da. Matn faqat tekshirilgan `lirika/tanlov.json` dan, kadrlar qo'lda tanlangan `lirika/fonlar.json` dan (`lirika/README.md`). Chizilgan 3D fonlarni egasi rad etgan. Iqtibos videosi endi chiqmaydi. Ko'rish: Actions → «Lirika sinovi».
- **Eski usul — «Kino», faqat zaxira (egasi 2026-12-25: qo'shiqlar tayyor, videolar boshqacha usulda)**: `kino_yasa.py` → `kino/render.mjs` (Three.js, brauzerda). 6 dunyo, 23 rang: `suv`, `nur`, `qogoz`, `deraza`, `qum`, `osmon` (`kino/olam/`; `osmon` — 2027-01-01, tongdan tungacha o'zgaradigan osmon); ketma-ket ikki video bir xil dunyoda bo'lmaydi. So'zlar qo'shiq zarbiga tushadi (`musiqa.json`; yangi qo'shiqdan keyin `pip install librosa && python musiqa_tahlil.py`). Yiqilsa eski usul (`video_yasa`) zaxirada; ataylab eski usul: `USUL=eski`.
- Yangi dunyo qo'shish: `kino/olam/<nom>.js` (`qur(ish)` → `{D, J, kadr(t)}`, hamma narsa faqat `t` dan), nomini `kino_yasa.OLAMLAR` ga yozish. Tekshirish kadrlari: `node kino/render.mjs ish.json x.mp4 --rasm 1,5,9`. Qo'lyozma shriftda ’ belgisi faqat `yozma.js` dagi `qalam()` orqali.
- Token: `python agent.py --tekshir` — o'lik bo'lsa workflow video yasamaydi va bitta issue ochadi (tiklansa o'zi yopadi). Sinov: `python -m unittest tests_kino`; Actions → «Status joylash» → `faqat_test`, `korinish`, `soniya`.
- `musicN.mp3` + `musicN.srt` — musiqa va uning subtitri juft turadi.
- Workflow'lar: `joyla.yml` (jadval bo'yicha joylash), `qolda.yml` (qo'lda), `subtitr.yml`.

Qoidalar: faqat muallifi aniq iqtiboslar; kalitlar (Instagram token, Pexels) faqat GitHub Secrets'da; pul sarflanmaydi; fayllar o'chirilmaydi. `.py` o'zgarganda hook sintaksisni o'zi tekshiradi; sinov: `python agent.py --test`.
